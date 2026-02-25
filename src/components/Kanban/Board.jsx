import { DragDropContext } from '@hello-pangea/dnd';
import Column from './Column';
import axios from '../../utils/axios';

const Board = ({ issues, setIssues, onIssueClick }) => {
    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        const movedIssue = issues.find(i => i._id === draggableId);
        const newStatus = destination.droppableId; // 'To Do', 'In Progress', 'Done'

        // Optimistic Update
        const updatedIssues = issues.map(issue => {
            if (issue._id === draggableId) {
                return { ...issue, status: newStatus };
            }
            return issue;
        });
        setIssues(updatedIssues);

        try {
            await axios.put(`/issues/${draggableId}/status`, { status: newStatus });
        } catch (error) {
            console.error('Failed to update status', error);
            // Revert on failure (could implement nicer revert logic)
        }
    };

    const columns = ['To Do', 'In Progress', 'Done'];

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex space-x-4 overflow-x-auto pb-4 h-[calc(100vh-200px)]">
                {columns.map(status => (
                    <Column
                        key={status}
                        id={status}
                        title={status}
                        issues={issues.filter(i => i.status === status)}
                        onIssueClick={onIssueClick}
                    />
                ))}
            </div>
        </DragDropContext>
    );
};

export default Board;
