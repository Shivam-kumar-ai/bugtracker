import { Droppable } from '@hello-pangea/dnd';
import Ticket from './Ticket';

const Column = ({ title, issues, id, onIssueClick }) => {
    return (
        <div className="bg-gray-100 p-4 rounded-lg w-80 flex-shrink-0 flex flex-col max-h-full">
            <h3 className="font-semibold text-gray-700 mb-4 flex items-center justify-between">
                {title}
                <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">
                    {issues.length}
                </span>
            </h3>

            <Droppable droppableId={id}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 overflow-y-auto min-h-[100px] transition-colors rounded-md ${snapshot.isDraggingOver ? 'bg-gray-200' : ''
                            }`}
                    >
                        {issues.map((issue, index) => (
                            <Ticket key={issue._id} issue={issue} index={index} onIssueClick={onIssueClick} />
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </div>
    );
};

export default Column;
