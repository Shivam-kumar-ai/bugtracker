const express = require('express');
const router = express.Router();
const { getIssueComments, addComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, addComment);

router.get('/issue/:issueId', protect, getIssueComments);

module.exports = router;
