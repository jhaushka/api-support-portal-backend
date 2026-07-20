// contains all article business logic.

const slugify = require("slugify");
const Article = require("../models/Article");

// @desc    Create a new article
// @route   POST /api/admin/articles
// @access  Private (Admin)
const createArticle = async (req, res) => {
  try {
    const { title, content, category, apiType, tags, status } = req.body;

    if (!title || !content || !category || !apiType) {
      return res.status(400).json({
        success: false,
        message: "Title, content, category, and apiType are required",
      });
    }

    const slug = slugify(title, { lower: true, strict: true });

    const existingArticle = await Article.findOne({ slug });

    if (existingArticle) {
      return res.status(409).json({
        success: false,
        message: "An article with a similar title/slug already exists",
      });
    }

    const article = await Article.create({
      title,
      slug,
      content,
      category,
      apiType,
      tags: Array.isArray(tags) ? tags : [],
      status: status || "draft",
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Article created successfully",
      data: article,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create article",
      error: error.message,
    });
  }
};

// @desc    Get all published articles with optional filters
// @route   GET /api/articles
// @access  Public
const getAllArticles = async (req, res) => {
  try {
    const { apiType, category, search } = req.query;

    const query = {
      status: "published",
    };

    if (apiType) {
      query.apiType = apiType;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    const articles = await Article.find(query)
      .sort({ createdAt: -1 })
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      count: articles.length,
      data: articles,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch articles",
      error: error.message,
    });
  }
};

// @desc    Get single published article by slug
// @route   GET /api/articles/:slug
// @access  Public
const getArticleBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const article = await Article.findOne({
      slug,
      status: "published",
    }).populate("createdBy", "name email");

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: article,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch article",
      error: error.message,
    });
  }
};

module.exports = {
  createArticle,
  getAllArticles,
  getArticleBySlug,
};