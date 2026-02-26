const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });

// Improve content
const improveContent = async (req, res) => {
  const { content, title } = req.body;
  try {
    const message = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `Improve this article content. Make it clearer, fix grammar, make it more concise. Return only the improved content in HTML format.\n\nTitle: ${title}\n\nContent: ${content}`,
        },
      ],
    });
    res.json({ improvedContent: message.content[0].text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "AI error" });
  }
};

// Generate summary
const generateSummary = async (req, res) => {
  const { content } = req.body;
  try {
    const message = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 256,
      messages: [
        {
          role: "user",
          content: `Generate a short 2-3 sentence summary for this article. Return only the summary text.\n\nContent: ${content}`,
        },
      ],
    });
    res.json({ summary: message.content[0].text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "AI error" });
  }
};

// Suggest tags
const suggestTags = async (req, res) => {
  const { content } = req.body;
  try {
    const message = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 128,
      messages: [
        {
          role: "user",
          content: `Suggest 5 relevant tags for this article. Return only comma-separated tags, nothing else.\n\nContent: ${content}`,
        },
      ],
    });
    res.json({ tags: message.content[0].text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "AI error" });
  }
};

module.exports = { improveContent, generateSummary, suggestTags };
