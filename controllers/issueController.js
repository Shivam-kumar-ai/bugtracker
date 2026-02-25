const Issue = require('../models/Issue');
const Project = require('../models/Project');

// @desc    Get issues for a project
// @route   GET /api/issues/project/:projectId
// @access  Private
const getProjectIssues = async (req, res) => {
    try {
        const issues = await Issue.find({ project: req.params.projectId })
            .populate('assignee', 'name email')
            .populate('reporter', 'name email');

        res.json(issues);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new issue
// @route   POST /api/issues
// @access  Private
const createIssue = async (req, res) => {
    const { title, description, projectId, priority, assigneeId, dueDate } = req.body;

    if (!title || !projectId) {
        return res.status(400).json({ message: 'Title and Project ID are required' });
    }

    try {
        // Verify project membership (optional but recommended)
        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        // Check if user is member/owner... skip for speed now

        const issue = new Issue({
            title,
            description,
            project: projectId,
            priority: priority || 'Medium',
            assignee: assigneeId || null,
            reporter: req.user._id,
            dueDate: dueDate || null,
        });

        const createdIssue = await issue.save();
        const populatedIssue = await Issue.findById(createdIssue._id)
            .populate('assignee', 'name email')
            .populate('reporter', 'name email');

        res.status(201).json(populatedIssue);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update issue status (drag and drop)
// @route   PUT /api/issues/:id/status
// @access  Private
const updateIssueStatus = async (req, res) => {
    const { status } = req.body;

    try {
        const issue = await Issue.findById(req.params.id);

        if (issue) {
            issue.status = status;
            const updatedIssue = await issue.save();
            res.json(updatedIssue);
        } else {
            res.status(404).json({ message: 'Issue not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update issue details
// @route   PUT /api/issues/:id
// @access  Private
const updateIssue = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);

        if (issue) {
            // Update fields
            Object.assign(issue, req.body);
            const updatedIssue = await issue.save();

            const populatedIssue = await Issue.findById(updatedIssue._id)
                .populate('assignee', 'name email')
                .populate('reporter', 'name email');

            res.json(populatedIssue);
        } else {
            res.status(404).json({ message: 'Issue not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete issue
// @route   DELETE /api/issues/:id
// @access  Private
const deleteIssue = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);

        if (issue) {
            await issue.deleteOne();
            res.json({ message: 'Issue removed' });
        } else {
            res.status(404).json({ message: 'Issue not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProjectIssues, createIssue, updateIssueStatus, updateIssue, deleteIssue };
