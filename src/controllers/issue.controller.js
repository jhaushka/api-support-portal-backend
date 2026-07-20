// contains the business logic for handling issue reports, including creating, retrieving, and updating issue reports.

const mongoose = require("mongoose");
const IssueReport = require("../models/IssueReport");

const VALID_STATUSES = ["open", "under-review", "resolved"];

// @desc    Create an issue report
// @route   POST /api/issues
// @access  Private
const createIssue = async (req, res) => {
  try {
    const {
      title,
      description,
      apiType,
      category,
      severity,
      environment,
      errorCode,
      errorMessage,
    } = req.body;

    if (!title || !description || !apiType || !category) {
      return res.status(400).json({
        success: false,
        message:
          "Title, description, apiType, and category are required",
      });
    }

    const issue = await IssueReport.create({
      userId: req.user._id,
      title,
      description,
      apiType,
      category,
      severity,
      environment,
      errorCode,
      errorMessage,
    });

    return res.status(201).json({
      success: true,
      message: "Issue reported successfully",
      data: issue,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map(
        (item) => item.message
      );

      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create issue report",
      error: error.message,
    });
  }
};

// @desc    Get issues created by logged-in user
// @route   GET /api/issues/my
// @access  Private
const getMyIssues = async (req, res) => {
  try {
    const { status, apiType, severity } = req.query;

    const query = {
      userId: req.user._id,
    };

    if (status) query.status = status;
    if (apiType) query.apiType = apiType;
    if (severity) query.severity = severity;

    const issues = await IssueReport.find(query).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: issues.length,
      data: issues,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your issues",
      error: error.message,
    });
  }
};

// @desc    Get one issue if requester is owner or admin
// @route   GET /api/issues/:id
// @access  Private
const getIssueById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID",
      });
    }

    const issue = await IssueReport.findById(id).populate(
      "userId",
      "name email companyName"
    );

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue report not found",
      });
    }

    const ownerId = issue.userId._id.toString();
    const requesterId = req.user._id.toString();
    const isOwner = ownerId === requesterId;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this issue",
      });
    }

    return res.status(200).json({
      success: true,
      data: issue,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch issue report",
      error: error.message,
    });
  }
};

// @desc    Get all issue reports
// @route   GET /api/admin/issues
// @access  Private/Admin
const getAllIssues = async (req, res) => {
  try {
    const {
      status,
      apiType,
      category,
      severity,
      environment,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (apiType) query.apiType = apiType;
    if (category) query.category = category;
    if (severity) query.severity = severity;
    if (environment) query.environment = environment;

    if (search) {
      query.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
        {
          errorCode: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const pageNumber = Math.max(Number(page) || 1, 1);
    const limitNumber = Math.min(
      Math.max(Number(limit) || 10, 1),
      100
    );
    const skip = (pageNumber - 1) * limitNumber;

    const [issues, totalIssues] = await Promise.all([
      IssueReport.find(query)
        .populate("userId", "name email companyName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      IssueReport.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: issues.length,
      pagination: {
        currentPage: pageNumber,
        totalPages: Math.ceil(totalIssues / limitNumber),
        totalItems: totalIssues,
        limit: limitNumber,
      },
      data: issues,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch issue reports",
      error: error.message,
    });
  }
};

// @desc    Update issue status
// @route   PATCH /api/admin/issues/:id/status
// @access  Private/Admin
const updateIssueStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID",
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Status must be open, under-review, or resolved",
      });
    }

    const issue = await IssueReport.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    ).populate("userId", "name email companyName");

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue report not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Issue status updated successfully",
      data: issue,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update issue status",
      error: error.message,
    });
  }
};

module.exports = {
  createIssue,
  getMyIssues,
  getIssueById,
  getAllIssues,
  updateIssueStatus,
};