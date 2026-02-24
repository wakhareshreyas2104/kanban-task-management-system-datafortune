import { Draggable } from 'react-beautiful-dnd';
import './TaskCard.css';

const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' };
const PRIORITY_BG = { high: 'rgba(239,68,68,0.1)', medium: 'rgba(245,158,11,0.1)', low: 'rgba(34,197,94,0.1)' };

export default function TaskCard({ task, index, onEdit, onDelete }) {
    return (
        <Draggable draggableId={String(task.id)} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
                >
                    <div className="task-priority-bar" style={{ background: PRIORITY_COLORS[task.priority] }} />
                    <div className="task-body">
                        <p className="task-title">{task.title}</p>
                        {task.description && <p className="task-desc">{task.description}</p>}
                        <div className="task-meta">
                            <span className="task-priority-badge" style={{
                                color: PRIORITY_COLORS[task.priority],
                                background: PRIORITY_BG[task.priority]
                            }}>
                                {task.priority}
                            </span>
                            {task.assignee && (
                                <span className="task-assignee">
                                    <span className="avatar">{task.assignee.name[0]}</span>
                                    {task.assignee.name.split(' ')[0]}
                                </span>
                            )}
                        </div>
                        <div className="task-actions">
                            <button className="task-btn edit" onClick={() => onEdit(task)}>✏️</button>
                            <button className="task-btn delete" onClick={() => onDelete(task.id)}>🗑️</button>
                        </div>
                    </div>
                </div>
            )}
        </Draggable>
    );
}
