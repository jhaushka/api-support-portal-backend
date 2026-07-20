const express = require("express");
const {
  createArticle,
  getAllArticles,
  getArticleBySlug,
} = require("../controllers/article.controller");

const { protect } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const router = express.Router();

// Public routes
router.get("/articles", getAllArticles);
router.get("/articles/:slug", getArticleBySlug);

// Admin route
router.post("/admin/articles", protect, authorizeRoles("admin"), createArticle);

module.exports = router;