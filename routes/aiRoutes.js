const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  improveContent,
  generateSummary,
  suggestTags,
} = require("../controllers/aiController");

router.post("/improve", protect, improveContent);
router.post("/summary", protect, generateSummary);
router.post("/tags", protect, suggestTags);

module.exports = router;
