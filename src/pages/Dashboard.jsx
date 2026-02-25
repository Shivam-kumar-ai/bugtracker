import { useState, useEffect } from 'react';
import axios from '../utils/axios';
import { Zap, Plus } from 'lucide-react';
import ProjectCard from '../components/Project/ProjectCard';
import CreateProjectModal from '../components/Project/CreateProjectModal';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const Dashboard = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await axios.get('/projects');
            setProjects(data);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProjectCreated = (newProject) => {
        setProjects([newProject, ...projects]);
    };

    const handleDeleteProject = (projectId) => {
        setProjects(projects.filter(p => p._id !== projectId));
    };

    const onDragEnd = async (result) => {
        if (!result.destination) return;

        const items = Array.from(projects);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        setProjects(items);

        try {
            await axios.put('/projects/reorder', { projects: items });
        } catch (error) {
            console.error('Failed to reorder projects', error);
        }
    };

    const createDemoProject = async () => {
        try {
            const { data: project } = await axios.post('/projects', {
                name: 'Demo Project',
                description: 'A sample project to demonstrate Drag and Drop features.'
            });

            setProjects([project, ...projects]);

            // Create sample issues
            const issues = [
                { title: 'Learn React', status: 'In Progress', priority: 'High', dueDate: new Date() },
                { title: 'Build Issue Tracker', status: 'Done', priority: 'Medium' },
                { title: 'Test Drag and Drop', status: 'To Do', priority: 'Low' }
            ];

            // We can't batch create easily with current API, so loop (fine for demo)
            for (const issue of issues) {
                await axios.post('/issues', { ...issue, projectId: project._id });
            }

            // alert('Demo Project with issues created! Click on it to see the board.');
        } catch (error) {
            console.error('Failed to create demo project', error);
        }
    };

    if (loading) {
        return <div className="text-center py-10">Loading projects...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Your Projects</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                >
                    <Plus className="h-5 w-5" />
                    <span>New Project</span>
                </button>
            </div>

            {projects.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors">
                    <div className="mx-auto h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                        <Zap className="h-10 w-10 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Start with a Demo</h3>
                    <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                        You haven't created any projects yet. Create a demo project to instantly see the <strong>Drag & Drop Kanban Board</strong> in action.
                    </p>
                    <div className="flex justify-center space-x-4">
                        <button
                            onClick={createDemoProject}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition shadow-sm font-medium"
                        >
                            Create Demo Project
                        </button>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-white border border-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-50 transition font-medium"
                        >
                            Create Empty Project
                        </button>
                    </div>
                </div>
            ) : (
                <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="projects" direction="vertical">
                        {(provided) => (
                            <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                            >
                                {projects.map((project, index) => (
                                    <Draggable key={project._id} draggableId={project._id} index={index}>
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                style={{ ...provided.draggableProps.style }}
                                                className={`${snapshot.isDragging ? 'opacity-50' : ''}`}
                                            >
                                                <ProjectCard project={project} onDelete={handleDeleteProject} />
                                            </div>
                                        )}
                                    </Draggable>
                                ))}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </DragDropContext>
            )}

            <CreateProjectModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onProjectCreated={handleProjectCreated}
            />
        </div>
    );
};

export default Dashboard;
