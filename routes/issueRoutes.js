const express = require('express');
const router = express.Router();
const { getProjectIssues, createIssue, updateIssueStatus, updateIssue, deleteIssue } = require('../controllers/issueController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, createIssue);

router.get('/project/:projectId', protect, getProjectIssues);

router.route('/:id')
    .put(protect, updateIssue)
    .delete(protect, deleteIssue);

router.put('/:id/status', protect, updateIssueStatus);

module.exports = router;
