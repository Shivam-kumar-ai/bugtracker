const Project = require('../models/Project');
const User = require('../models/User');

// @desc    Get all projects for logged in user (owned or member)
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [{ owner: req.user._id }, { members: req.user._id }],
        })
            .sort({ order: 1, createdAt: -1 }) // Sort by order
            .populate('owner', 'name email')
            .populate('members', 'name email');

        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
    const { name, description } = req.body;

    if (!name) {
        return res.status(400).json({ message: 'Project name is required' });
    }

    try {
        const project = new Project({
            name,
            description,
            owner: req.user._id,
            members: [],
        });

        const createdProject = await project.save();
        res.status(201).json(createdProject);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('owner', 'name email')
            .populate('members', 'name email');

        if (project) {
            // Check access
            if (project.owner.toString() === req.user._id.toString() ||
                project.members.some(member => member._id.toString() === req.user._id.toString())) {
                res.json(project);
            } else {
                res.status(401).json({ message: 'Not authorized to view this project' });
            }
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
    const { name, description } = req.body;

    try {
        const project = await Project.findById(req.params.id);

        if (project) {
            if (project.owner.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            project.name = name || project.name;
            project.description = description || project.description;

            const updatedProject = await project.save();
            res.json(updatedProject);
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (project) {
            if (project.owner.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            await project.deleteOne();
            res.json({ message: 'Project removed' });
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
const addMember = async (req, res) => {
    const { email } = req.body;

    try {
        const project = await Project.findById(req.params.id);
        const userToAdd = await User.findOne({ email });

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (!userToAdd) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (project.members.includes(userToAdd._id)) {
            return res.status(400).json({ message: 'User already a member' });
        }

        project.members.push(userToAdd._id);
        await project.save();

        const updatedProject = await Project.findById(req.params.id)
            .populate('owner', 'name email')
            .populate('members', 'name email');

        res.json(updatedProject);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reorder projects
// @route   PUT /api/projects/reorder
// @access  Private
const reorderProjects = async (req, res) => {
    const { projects } = req.body; // Array of { _id, order }

    try {
        const bulkOps = projects.map((p, index) => ({
            updateOne: {
                filter: { _id: p._id },
                update: { order: index },
            }
        }));

        await Project.bulkWrite(bulkOps);
        res.json({ message: 'Projects reordered' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProjects, createProject, getProjectById, updateProject, deleteProject, addMember, reorderProjects };
