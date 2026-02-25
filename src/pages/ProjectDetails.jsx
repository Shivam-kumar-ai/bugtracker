import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../utils/axios';
import Board from '../components/Kanban/Board';
import { Plus, Settings } from 'lucide-react';
import CreateIssueModal from '../components/Issue/CreateIssueModal';
import IssueDetailModal from '../components/Issue/IssueDetailModal';
import ProjectSettingsModal from '../components/Project/ProjectSettingsModal';

const ProjectDetails = () => {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedIssue, setSelectedIssue] = useState(null);

    // Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [assigneeFilter, setAssigneeFilter] = useState('All');

    useEffect(() => {
        fetchProjectData();
    }, [id]);

    const fetchProjectData = async () => {
        try {
            const [projectRes, issuesRes] = await Promise.all([
                axios.get(`/projects/${id}`),
                axios.get(`/issues/project/${id}`)
            ]);
            setProject(projectRes.data);
            setIssues(issuesRes.data);
        } catch (error) {
            console.error('Error fetching project data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleIssueCreated = (newIssue) => {
        setIssues([...issues, newIssue]);
    };

    const handleProjectUpdated = (updatedProject) => {
        setProject(updatedProject);
    };

    const handleIssueClick = (issue) => {
        setSelectedIssue(issue);
        setIsDetailModalOpen(true);
    };

    const handleIssueUpdated = (updatedIssue) => {
        setIssues(issues.map(i => i._id === updatedIssue._id ? updatedIssue : i));
        setSelectedIssue(updatedIssue);
    };

    const filteredIssues = issues.filter(issue => {
        const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            issue.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesPriority = priorityFilter === 'All' || issue.priority === priorityFilter;
        const matchesAssignee = assigneeFilter === 'All' ||
            (assigneeFilter === 'Unassigned' && !issue.assignee) ||
            (issue.assignee?._id === assigneeFilter);

        return matchesSearch && matchesPriority && matchesAssignee;
    });

    if (loading) return <div>Loading...</div>;
    if (!project) return <div>Project not found</div>;

    return (
        <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                    <p className="text-gray-600 text-sm">{project.description}</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={() => setIsSettingsModalOpen(true)}
                        className="flex items-center space-x-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition"
                    >
                        <Settings className="h-5 w-5" />
                        <span>Settings</span>
                    </button>
                    <button
                        onClick={() => setIsIssueModalOpen(true)}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                    >
                        <Plus className="h-5 w-5" />
                        <span>New Issue</span>
                    </button>
                </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[200px]">
                    <input
                        type="text"
                        placeholder="Search issues..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-gray-700">Priority:</label>
                    <select
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                        <option value="All">All</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>
                </div>
                <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-gray-700">Assignee:</label>
                    <select
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                        value={assigneeFilter}
                        onChange={(e) => setAssigneeFilter(e.target.value)}
                    >
                        <option value="All">All</option>
                        <option value="Unassigned">Unassigned</option>
                        {project.members && [project.owner, ...project.members].map(m => (
                            <option key={m._id} value={m._id}>{m.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="flex-1 overflow-hidden">
                <Board issues={filteredIssues} setIssues={setIssues} onIssueClick={handleIssueClick} />
            </div>

            <CreateIssueModal
                isOpen={isIssueModalOpen}
                onClose={() => setIsIssueModalOpen(false)}
                projectId={id}
                onIssueCreated={handleIssueCreated}
            />

            <IssueDetailModal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                issue={selectedIssue}
                projectMembers={project ? [project.owner, ...project.members] : []}
                onIssueUpdated={handleIssueUpdated}
            />

            <ProjectSettingsModal
                isOpen={isSettingsModalOpen}
                onClose={() => setIsSettingsModalOpen(false)}
                project={project}
                onProjectUpdated={handleProjectUpdated}
            />
        </div>
    );
};

export default ProjectDetails;
