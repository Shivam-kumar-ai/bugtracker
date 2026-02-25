const Comment = require('../models/Comment');

// @desc    Get comments for an issue
// @route   GET /api/comments/issue/:issueId
// @access  Private
const getIssueComments = async (req, res) => {
    try {
        const comments = await Comment.find({ issue: req.params.issueId })
            .populate('author', 'name email')
            .sort({ createdAt: 1 });

        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a comment to an issue
// @route   POST /api/comments
// @access  Private
const addComment = async (req, res) => {
    const { content, issueId } = req.body;

    if (!content || !issueId) {
        return res.status(400).json({ message: 'Content and Issue ID are required' });
    }

    try {
        const comment = new Comment({
            content,
            issue: issueId,
            author: req.user._id,
        });

        const savedComment = await comment.save();
        const populatedComment = await Comment.findById(savedComment._id)
            .populate('author', 'name email');

        res.status(201).json(populatedComment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getIssueComments, addComment };
