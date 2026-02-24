import { useState } from 'react';
import './TaskModal.css';

const PRIORITIES = ['high', 'medium', 'low'];

export default function TaskModal({ task, columns, users, onSave, onClose }) {
    const [title, setTitle] = useState(task?.title || '');
    const [description, setDescription] = useState(task?.description || '');
    const [priority, setPriority] = useState(task?.priority || 'medium');
    const [assigneeId, setAssigneeId] = useState(task?.assignee?.id || '');
    const [columnId, setColumnId] = useState(task?.column_id || columns[0]?.id || '');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ title, description, priority, assignee_id: assigneeId || null, column_id: Number(columnId) });
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{task ? 'Edit Task' : 'Create Task'}</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-field">
                        <label>Title *</label>
                        <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Task title..." />
                    </div>
                    <div className="modal-field">
                        <label>Description</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add details..." rows={3} />
                    </div>
                    <div className="modal-row">
                        <div className="modal-field">
                            <label>Priority</label>
                            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                            </select>
                        </div>
                        <div className="modal-field">
                            <label>Column</label>
                            <select value={columnId} onChange={(e) => setColumnId(e.target.value)}>
                                {columns.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="modal-field">
                        <label>Assignee</label>
                        <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
                            <option value="">Unassigned</option>
                            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-save">{task ? 'Save Changes' : 'Create Task'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
