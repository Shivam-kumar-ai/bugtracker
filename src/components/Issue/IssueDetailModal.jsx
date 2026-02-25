import { useState, useEffect } from 'react';
import { X, Send, Calendar, User, Flag, Pencil, Save } from 'lucide-react';
import axios from '../../utils/axios';

const IssueDetailModal = ({ isOpen, onClose, issue, projectMembers = [], onIssueUpdated }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);

    // Edit Mode State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        title: '',
        description: ''
    });

    useEffect(() => {
        if (isOpen && issue) {
            fetchComments();
            setEditForm({
                title: issue.title,
                description: issue.description || ''
            });
            setIsEditing(false);
        }
    }, [isOpen, issue]);

    const fetchComments = async () => {
        setLoadingComments(true);
        try {
            const res = await axios.get(`/comments/issue/${issue._id}`);
            setComments(res.data);
        } catch (error) {
            console.error('Error fetching comments', error);
        } finally {
            setLoadingComments(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        try {
            const res = await axios.post('/comments', {
                content: newComment,
                issueId: issue._id
            });
            setComments([...comments, res.data]);
            setNewComment('');
        } catch (error) {
            console.error('Error adding comment', error);
        }
    };

    const handleStatusChange = async (newStatus) => {
        try {
            const res = await axios.put(`/issues/${issue._id}/status`, { status: newStatus });
            onIssueUpdated(res.data);
        } catch (error) {
            console.error('Error updating status', error);
        }
    };

    const handlePriorityChange = async (newPriority) => {
        try {
            const res = await axios.put(`/issues/${issue._id}`, { priority: newPriority });
            onIssueUpdated(res.data);
        } catch (error) {
            console.error('Error updating priority', error);
        }
    };

    const handleAssigneeChange = async (assigneeId) => {
        try {
            const res = await axios.put(`/issues/${issue._id}`, { assignee: assigneeId || null });
            onIssueUpdated(res.data);
        } catch (error) {
            console.error('Error updating assignee', error);
        }
    };

    const handleDueDateChange = async (date) => {
        try {
            const res = await axios.put(`/issues/${issue._id}`, { dueDate: date });
            onIssueUpdated(res.data);
        } catch (error) {
            console.error('Error updating due date', error);
        }
    };

    const handleSaveDetails = async () => {
        try {
            const res = await axios.put(`/issues/${issue._id}`, {
                title: editForm.title,
                description: editForm.description
            });
            onIssueUpdated(res.data);
            setIsEditing(false);
        } catch (error) {
            console.error('Error updating details', error);
        }
    };

    if (!isOpen || !issue) return null;

    const priorityColors = {
        Low: 'bg-green-100 text-green-800',
        Medium: 'bg-yellow-100 text-yellow-800',
        High: 'bg-red-100 text-red-800',
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex justify-between items-center p-6 border-b">
                    <div className="flex items-center space-x-2 flex-1 mr-4">
                        <span className="text-gray-400 font-mono text-sm">#{issue._id.slice(-4)}</span>
                        {isEditing ? (
                            <input
                                type="text"
                                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xl font-semibold text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                value={editForm.title}
                                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                            />
                        ) : (
                            <h3 className="text-xl font-semibold text-gray-900 truncate">{issue.title}</h3>
                        )}
                    </div>
                    <div className="flex items-center space-x-2">
                        {isEditing ? (
                            <button
                                onClick={handleSaveDetails}
                                className="text-green-600 hover:bg-green-50 p-1 rounded"
                                title="Save"
                            >
                                <Save className="h-5 w-5" />
                            </button>
                        ) : (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="text-gray-500 hover:bg-gray-100 p-1 rounded"
                                title="Edit Title/Description"
                            >
                                <Pencil className="h-5 w-5" />
                            </button>
                        )}
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-8">
                    {/* Left Side: Details */}
                    <div className="flex-1 space-y-6">
                        <div>
                            <h4 className="text-sm font-bold text-gray-700 uppercase mb-2">Description</h4>
                            {isEditing ? (
                                <textarea
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[150px]"
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                />
                            ) : (
                                <p className="text-gray-600 whitespace-pre-wrap min-h-[60px]">
                                    {issue.description || 'No description provided.'}
                                </p>
                            )}
                        </div>

                        <div className="border-t pt-6">
                            <h4 className="text-sm font-bold text-gray-700 uppercase mb-4">Comments</h4>
                            <div className="space-y-4 mb-6">
                                {loadingComments ? (
                                    <p className="text-sm text-gray-500">Loading comments...</p>
                                ) : comments.length === 0 ? (
                                    <p className="text-sm text-gray-500 italic">No comments yet. Start the conversation!</p>
                                ) : (
                                    comments.map(comment => (
                                        <div key={comment._id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-sm font-medium text-gray-900">{comment.author.name}</span>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(comment.createdAt).toLocaleString()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-700">{comment.content}</p>
                                        </div>
                                    ))
                                )}
                            </div>

                            <form onSubmit={handleAddComment} className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Add a comment..."
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                />
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition"
                                >
                                    <Send className="h-4 w-4" />
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right Side: Metadata */}
                    <div className="w-full md:w-64 space-y-6">
                        <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                                <select
                                    className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    value={issue.status}
                                    onChange={(e) => handleStatusChange(e.target.value)}
                                >
                                    <option value="To Do">To Do</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Done">Done</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Priority</label>
                                <select
                                    className={`w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 ${priorityColors[issue.priority]}`}
                                    value={issue.priority}
                                    onChange={(e) => handlePriorityChange(e.target.value)}
                                >
                                    <option value="Low" className="bg-white text-gray-900">Low</option>
                                    <option value="Medium" className="bg-white text-gray-900">Medium</option>
                                    <option value="High" className="bg-white text-gray-900">High</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Assignee</label>
                                <div className="flex items-center space-x-2 mb-2">
                                    {issue.assignee ? (
                                        <>
                                            <div className="h-6 w-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-[10px]">
                                                {issue.assignee.name.charAt(0)}
                                            </div>
                                            <span className="text-sm text-gray-700 truncate">{issue.assignee.name}</span>
                                        </>
                                    ) : (
                                        <span className="text-sm text-gray-400 italic">Unassigned</span>
                                    )}
                                </div>
                                <select
                                    className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    value={issue.assignee ? issue.assignee._id : ''}
                                    onChange={(e) => handleAssigneeChange(e.target.value)}
                                >
                                    <option value="">Unassigned</option>
                                    {projectMembers.map(member => (
                                        <option key={member._id} value={member._id}>{member.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Due Date</label>
                                <div className="flex items-center mb-1">
                                    <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                                    <input
                                        type="date"
                                        className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        value={issue.dueDate ? issue.dueDate.split('T')[0] : ''}
                                        onChange={(e) => handleDueDateChange(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reporter</label>
                                <div className="flex items-center space-x-2">
                                    <div className="h-6 w-6 rounded-full bg-gray-400 flex items-center justify-center text-white text-[10px]">
                                        {issue.reporter.name.charAt(0)}
                                    </div>
                                    <span className="text-sm text-gray-700">{issue.reporter.name}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IssueDetailModal;
