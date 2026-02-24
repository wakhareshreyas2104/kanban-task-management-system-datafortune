import { Droppable } from 'react-beautiful-dnd';
import TaskCard from './TaskCard';
import './KanbanColumn.css';

const COLUMN_COLORS = {
    'To Do': '#a78bfa',
    'In Progress': '#60a5fa',
    'In Review': '#f59e0b',
    'Done': '#22c55e',
};

export default function KanbanColumn({ column, tasks, users, dragHandleProps, onAddTask, onEditTask, onDeleteTask, onDeleteColumn }) {
    const color = COLUMN_COLORS[column.title] || '#a78bfa';

    return (
        <div className="kanban-column">
            <div className="column-header" {...dragHandleProps}>
                <div className="column-title-row">
                    <span className="column-dot" style={{ background: color }} />
                    <h3 className="column-title">{column.title}</h3>
                    <span className="column-count">{tasks.length}</span>
                </div>
                <div className="column-header-actions">
                    <button className="col-add-btn" onClick={() => onAddTask(column.id)} title="Add task">+</button>
                    {!['To Do', 'In Progress', 'In Review', 'Done'].includes(column.title) && (
                        <button className="col-del-btn" onClick={() => onDeleteColumn(column.id)} title="Delete column">🗑️</button>
                    )}
                </div>
            </div>

            <Droppable droppableId={String(column.id)}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`column-tasks ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
                    >
                        {tasks.map((task, index) => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                index={index}
                                onEdit={onEditTask}
                                onDelete={onDeleteTask}
                            />
                        ))}
                        {provided.placeholder}
                        {tasks.length === 0 && !snapshot.isDraggingOver && (
                            <div className="column-empty">Drop tasks here</div>
                        )}
                    </div>
                )}
            </Droppable>
        </div>
    );
}
