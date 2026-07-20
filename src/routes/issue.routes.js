// Maps request urls to controller functions 
//also controls which middleware runs before  each controller

const express = require("express");

const {
  createIssue,
  getMyIssues,
  getIssueById,
  getAllIssues,
  updateIssueStatus,
} = require("../controllers/issue.controller");

const { protect } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const router = express.Router();

// User routes
router.post("/issues", protect, createIssue);
router.get("/issues/my", protect, getMyIssues);
router.get("/issues/:id", protect, getIssueById);

// Admin routes
router.get(
  "/admin/issues",
  protect,
  authorizeRoles("admin"),
  getAllIssues
);

router.patch(
  "/admin/issues/:id/status",
  protect,
  authorizeRoles("admin"),
  updateIssueStatus
);

module.exports = router;