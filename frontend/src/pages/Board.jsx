import { useState, useEffect, useRef, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import KanbanColumn from '../components/KanbanColumn';
import TaskModal from '../components/TaskModal';
import {
    getColumns, createColumn, updateColumn, deleteColumn,
    getTasks, createTask, updateTask, deleteTask,
    getUsers
} from '../services/api';
import './Board.css';

export default function Board() {
    const { user, logoutUser } = useAuth();
    const navigate = useNavigate();

    const [columns, setColumns] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(null);
    const [newColName, setNewColName] = useState('');
    const [showAddCol, setShowAddCol] = useState(false);
    const [wsStatus, setWsStatus] = useState('connecting'); // 'connected' | 'disconnected'
    const wsRef = useRef(null);

    // ── WebSocket setup ──────────────────────────────────────────────
    const connectWS = useCallback(() => {
        const ws = new WebSocket('ws://localhost:8000/ws');
        wsRef.current = ws;

        ws.onopen = () => setWsStatus('connected');
        ws.onclose = () => {
            setWsStatus('disconnected');
            // Auto-reconnect after 3 seconds
            setTimeout(connectWS, 3000);
        };
        ws.onerror = () => ws.close();

        ws.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            // On any change event from another tab/device → reload data
            if (msg.type === 'REFRESH') {
                loadData(false); // silent reload (no WS broadcast)
            }
        };
    }, []);

    const broadcast = useCallback((type = 'REFRESH') => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type }));
        }
    }, []);

    // ── Data loading ─────────────────────────────────────────────────
    const loadData = async (shouldBroadcast = false) => {
        const [colRes, taskRes, userRes] = await Promise.all([
            getColumns(), getTasks(), getUsers()
        ]);
        setColumns(colRes.data);
        setTasks(taskRes.data);
        setUsers(userRes.data);
        if (shouldBroadcast) broadcast();
    };

    useEffect(() => {
        if (!user) { navigate('/'); return; }
        loadData();
        connectWS();
        return () => wsRef.current?.close();
    }, []);

    // ── Drag End (tasks AND columns) ─────────────────────────────────
    const onDragEnd = async (result) => {
        const { source, destination, draggableId, type } = result;
        if (!destination) return;
        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        // ── COLUMN reorder ──
        if (type === 'COLUMN') {
            const reordered = Array.from(columns);
            const [moved] = reordered.splice(source.index, 1);
            reordered.splice(destination.index, 0, moved);
            // Update order field for each column
            const updated = reordered.map((col, idx) => ({ ...col, order: idx }));
            setColumns(updated); // optimistic

            try {
                await Promise.all(updated.map(col => updateColumn(col.id, { order: col.order })));
                broadcast();
            } catch {
                loadData();
            }
            return;
        }

        // ── TASK move ──
        const taskId = Number(draggableId);
        const newColumnId = Number(destination.droppableId);
        setTasks(prev => prev.map(t =>
            t.id === taskId ? { ...t, column_id: newColumnId, order: destination.index } : t
        ));
        try {
            await updateTask(taskId, { column_id: newColumnId, order: destination.index });
            broadcast();
        } catch {
            loadData();
        }
    };

    // ── Task CRUD ────────────────────────────────────────────────────
    const handleSaveTask = async (data) => {
        if (modal.task) {
            await updateTask(modal.task.id, data);
        } else {
            await createTask({ ...data, column_id: modal.columnId });
        }
        await loadData(true);
        setModal(null);
    };

    const handleDeleteTask = async (id) => {
        if (!window.confirm('Delete this task?')) return;
        await deleteTask(id);
        setTasks(prev => prev.filter(t => t.id !== id));
        broadcast();
    };

    // ── Column CRUD ──────────────────────────────────────────────────
    const handleAddColumn = async (e) => {
        e.preventDefault();
        if (!newColName.trim()) return;
        const res = await createColumn({ title: newColName.trim(), order: columns.length });
        setColumns(prev => [...prev, res.data]);
        setNewColName('');
        setShowAddCol(false);
        broadcast();
    };

    const handleDeleteColumn = async (id) => {
        if (!window.confirm('Delete this column and all its tasks?')) return;
        await deleteColumn(id);
        setColumns(prev => prev.filter(c => c.id !== id));
        setTasks(prev => prev.filter(t => t.column_id !== id));
        broadcast();
    };

    // ── Filtering ────────────────────────────────────────────────────
    const filteredTasks = tasks.filter(t =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.description || '').toLowerCase().includes(search.toLowerCase())
    );

    const getColumnTasks = (colId) =>
        filteredTasks.filter(t => t.column_id === colId).sort((a, b) => a.order - b.order);

    return (
        <div className="board-page">
            {/* Header */}
            <header className="board-header">
                <div className="board-brand">
                    <span className="board-logo">📋</span>
                    <span className="board-name">KanbanFlow</span>
                </div>

                <div className="search-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                        className="search-input"
                        placeholder="Search tasks..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
                </div>

                <div className="board-user">
                    <span className={`ws-dot ${wsStatus}`} title={`WebSocket: ${wsStatus}`} />
                    <span className="user-avatar">{user?.name?.[0] || 'U'}</span>
                    <span className="user-name">{user?.name}</span>
                    <button className="logout-btn" onClick={() => { logoutUser(); navigate('/'); }}>Sign out</button>
                </div>
            </header>

            {/* Board title row */}
            <div className="board-title-row">
                <h1>My Board</h1>
                <div className="board-actions">
                    {search && <span className="search-badge">{filteredTasks.length} results</span>}
                    <button className="add-col-btn" onClick={() => setShowAddCol(v => !v)}>+ Add Column</button>
                </div>
            </div>

            {/* Add column form */}
            {showAddCol && (
                <form className="add-col-form" onSubmit={handleAddColumn}>
                    <input
                        value={newColName}
                        onChange={(e) => setNewColName(e.target.value)}
                        placeholder="Column name..."
                        className="add-col-input"
                        autoFocus
                    />
                    <button type="submit" className="add-col-submit">Add</button>
                    <button type="button" className="add-col-cancel" onClick={() => setShowAddCol(false)}>Cancel</button>
                </form>
            )}

            {/* ── Kanban board: COLUMN + TASK drag-drop ── */}
            <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="board" type="COLUMN" direction="horizontal">
                    {(provided) => (
                        <div className="board-columns" ref={provided.innerRef} {...provided.droppableProps}>
                            {columns.map((col, index) => (
                                <Draggable key={col.id} draggableId={`col-${col.id}`} index={index}>
                                    {(provided, snapshot) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            className={`column-wrapper ${snapshot.isDragging ? 'col-dragging' : ''}`}
                                        >
                                            <KanbanColumn
                                                column={col}
                                                tasks={getColumnTasks(col.id)}
                                                users={users}
                                                dragHandleProps={provided.dragHandleProps}
                                                onAddTask={(colId) => setModal({ task: null, columnId: colId })}
                                                onEditTask={(task) => setModal({ task, columnId: task.column_id })}
                                                onDeleteTask={handleDeleteTask}
                                                onDeleteColumn={handleDeleteColumn}
                                            />
                                        </div>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>

            {/* Task Modal */}
            {modal && (
                <TaskModal
                    task={modal.task}
                    columns={columns}
                    users={users}
                    onSave={handleSaveTask}
                    onClose={() => setModal(null)}
                />
            )}
        </div>
    );
}
