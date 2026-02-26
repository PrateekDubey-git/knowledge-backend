const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const articleController = require("../controllers/articleController");

// Public routes
router.get("/", articleController.getAllArticles);
router.get("/user/my", protect, articleController.getMyArticles);
router.get("/:id", articleController.getArticleById);

// Protected routes
router.post("/", protect, articleController.createArticle);
router.put("/:id", protect, articleController.updateArticle);
router.delete("/:id", protect, articleController.deleteArticle);

module.exports = router;
