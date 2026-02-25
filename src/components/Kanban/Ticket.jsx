import { Draggable } from '@hello-pangea/dnd';
import { Calendar } from 'lucide-react';

const priorityColors = {
    Low: 'bg-green-100 text-green-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    High: 'bg-red-100 text-red-800',
};

const Ticket = ({ issue, index, onIssueClick }) => {
    return (
        <Draggable draggableId={issue._id} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    onClick={() => onIssueClick(issue)}
                    style={{ ...provided.draggableProps.style }}
                    className={`bg-white p-3 rounded-md shadow-sm border border-gray-200 mb-3 hover:shadow-md transition-shadow cursor-pointer active:cursor-grabbing ${snapshot.isDragging ? 'shadow-lg ring-2 ring-blue-500 opacity-90' : ''
                        }`}
                >
                    <div className="flex justify-between items-start mb-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[issue.priority]}`}>
                            {issue.priority}
                        </span>
                    </div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">{issue.title}</h4>

                    <div className="flex justify-between items-center text-xs text-gray-500 mt-3">
                        <div className="flex items-center space-x-1">
                            <span className="font-mono text-gray-400">#{issue._id.slice(-4)}</span>
                        </div>
                        {issue.assignee && (
                            <div className="flex items-center space-x-1" title={issue.assignee.name}>
                                <div className="h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs">
                                    {issue.assignee.name.charAt(0)}
                                </div>
                            </div>
                        )}
                        {issue.dueDate && (
                            <div className="flex items-center space-x-1 text-red-500" title="Due Date">
                                <Calendar className="h-3 w-3" />
                                <span>{new Date(issue.dueDate).toLocaleDateString()}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Draggable>
    );
};

export default Ticket;
