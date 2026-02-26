const db = require("../config/db");

// GET all articles (public)
const getAllArticles = async (req, res) => {
  try {
    const { search, category } = req.query;

    let query = `
      SELECT a.id, a.title, a.summary, a.category, a.tags, a.created_at,
             u.username as author
      FROM articles a
      JOIN users u ON a.author_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (a.title LIKE ? OR a.content LIKE ? OR a.tags LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category) {
      query += ` AND a.category = ?`;
      params.push(category);
    }

    query += ` ORDER BY a.created_at DESC`;

    const [articles] = await db.query(query, params);
    res.json(articles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET single article
const getArticleById = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.*, u.username as author
       FROM articles a
       JOIN users u ON a.author_id = u.id
       WHERE a.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "Article not found" });

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET my articles (dashboard)
const getMyArticles = async (req, res) => {
  try {
    const [articles] = await db.query(
      `SELECT a.id, a.title, a.summary, a.category, a.tags, a.created_at, a.updated_at
       FROM articles a
       WHERE a.author_id = ?
       ORDER BY a.created_at DESC`,
      [req.user.id]
    );
    res.json(articles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// POST create article
const createArticle = async (req, res) => {
  const { title, content, category, tags, summary } = req.body;

  if (!title || !content)
    return res.status(400).json({ message: "Title and content required" });

  try {
    const [result] = await db.query(
      `INSERT INTO articles (title, content, summary, category, tags, author_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, content, summary || "", category || "", tags || "", req.user.id]
    );

    res.status(201).json({
      message: "Article created successfully",
      articleId: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// PUT edit article
const updateArticle = async (req, res) => {
  const { title, content, category, tags, summary } = req.body;

  try {
    // Check if article exists and belongs to this user
    const [rows] = await db.query("SELECT * FROM articles WHERE id = ?", [
      req.params.id,
    ]);

    if (rows.length === 0)
      return res.status(404).json({ message: "Article not found" });

    if (rows[0].author_id !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    await db.query(
      `UPDATE articles SET title=?, content=?, summary=?, category=?, tags=?
       WHERE id=?`,
      [title, content, summary || "", category || "", tags || "", req.params.id]
    );

    res.json({ message: "Article updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE article
const deleteArticle = async (req, res) => {
  try {
    // Check if article exists and belongs to this user
    const [rows] = await db.query("SELECT * FROM articles WHERE id = ?", [
      req.params.id,
    ]);

    if (rows.length === 0)
      return res.status(404).json({ message: "Article not found" });

    if (rows[0].author_id !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    await db.query("DELETE FROM articles WHERE id = ?", [req.params.id]);

    res.json({ message: "Article deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getAllArticles,
  getArticleById,
  getMyArticles,
  createArticle,
  updateArticle,
  deleteArticle,
};
