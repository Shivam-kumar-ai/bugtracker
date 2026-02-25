import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, UserPlus, Trash2 } from 'lucide-react';
import axios from '../../utils/axios';

const ProjectSettingsModal = ({ isOpen, onClose, project, onProjectUpdated }) => {
    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            name: project?.name,
            description: project?.description
        }
    });

    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteError, setInviteError] = useState('');
    const [activeTab, setActiveTab] = useState('details'); // details, members

    if (!isOpen) return null;

    const onUpdateSubmit = async (data) => {
        try {
            const res = await axios.put(`/projects/${project._id}`, data);
            onProjectUpdated(res.data);
            alert('Project updated successfully');
        } catch (error) {
            console.error(error);
            alert('Failed to update project');
        }
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        setInviteError('');
        try {
            const res = await axios.post(`/projects/${project._id}/members`, { email: inviteEmail });
            onProjectUpdated(res.data);
            setInviteEmail('');
            alert('Member added successfully');
        } catch (error) {
            setInviteError(error.response?.data?.message || 'Failed to add member');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
                <div className="flex justify-between items-center p-6 border-b">
                    <h3 className="text-xl font-semibold text-gray-900">Project Settings</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="flex border-b px-6">
                    <button
                        className={`py-3 mr-6 font-medium text-sm ${activeTab === 'details' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('details')}
                    >
                        Details
                    </button>
                    <button
                        className={`py-3 font-medium text-sm ${activeTab === 'members' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('members')}
                    >
                        Members
                    </button>
                </div>

                <div className="p-6">
                    {activeTab === 'details' ? (
                        <form onSubmit={handleSubmit(onUpdateSubmit)} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                                <input
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    {...register('name', { required: 'Name is required' })}
                                />
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    rows="3"
                                    {...register('description')}
                                ></textarea>
                            </div>
                            <div className="flex justify-end">
                                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-2">Invite Member</h4>
                                <form onSubmit={handleInvite} className="flex gap-2">
                                    <input
                                        type="email"
                                        placeholder="user@example.com"
                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        value={inviteEmail}
                                        onChange={(e) => setInviteEmail(e.target.value)}
                                        required
                                    />
                                    <button type="submit" className="bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 flex items-center">
                                        <UserPlus className="h-4 w-4 mr-1" /> Add
                                    </button>
                                </form>
                                {inviteError && <p className="text-red-500 text-xs mt-1">{inviteError}</p>}
                            </div>

                            <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-2">Current Members</h4>
                                <div className="bg-gray-50 rounded-md border border-gray-200">
                                    <div className="p-3 border-b border-gray-200 flex justify-between items-center">
                                        <span className="font-medium text-sm">{project.owner?.name} (Owner)</span>
                                        <span className="text-xs text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Owner</span>
                                    </div>
                                    {project.members && project.members.length > 0 ? (
                                        project.members.map(member => (
                                            <div key={member._id} className="p-3 border-b last:border-0 border-gray-200 flex justify-between items-center">
                                                <span className="text-sm">{member.name} ({member.email})</span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-3 text-sm text-gray-500 italic">No other members yet.</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectSettingsModal;
