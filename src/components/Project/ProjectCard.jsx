import { Link } from 'react-router-dom';
import { Calendar, Users, Trash2 } from 'lucide-react';
import axios from '../../utils/axios';

const ProjectCard = ({ project, onDelete }) => {
    const handleDelete = async (e) => {
        e.preventDefault(); // Prevent navigation
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await axios.delete(`/projects/${project._id}`);
                onDelete(project._id);
            } catch (error) {
                console.error('Failed to delete project', error);
                alert('Failed to delete project');
            }
        }
    };

    return (
        <div className="relative group">
            <Link
                to={`/project/${project._id}`}
                className="block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200 p-6"
            >
                <div className="flex justify-between items-start">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate pr-6">{project.name}</h3>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {project.description || 'No description provided.'}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-500 mt-auto">
                    <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{project.members.length + 1} members</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </Link>

            <button
                onClick={handleDelete}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-600 hover:bg-gray-100 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                title="Delete Project"
            >
                <Trash2 className="h-4 w-4" />
            </button>
        </div>
    );
};

export default ProjectCard;
