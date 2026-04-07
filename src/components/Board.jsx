import { useEffect, useMemo, useState } from 'react';
import Task from './Task';

const STORAGE_KEY = 'storewise.tasks.v1';
const API_BASE = 'https://10000--main--fastapi--admin.dev.storewise.in/';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Complete'];

const createEmptyTask = (title = '') => ({
  id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  title,
  description: '',
  status: 'Pending',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const readStoredTasks = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((task) => task && typeof task === 'object')
      .map((task) => ({
        id: task.id ?? createEmptyTask().id,
        title: task.title ?? 'Untitled task',
        description: task.description ?? '',
        status: STATUS_OPTIONS.includes(task.status) ? task.status : 'Pending',
        createdAt: task.createdAt ?? new Date().toISOString(),
        updatedAt: task.updatedAt ?? task.createdAt ?? new Date().toISOString(),
      }));
  } catch {
    return [];
  }
};

const Board = () => {
  const [tasks, setTasks] = useState(() => readStoredTasks());
  const [draftTitle, setDraftTitle] = useState('');
  const [headerDate, setHeaderDate] = useState('Loading date...');
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [showCloneMenu, setShowCloneMenu] = useState(false);
  const [cloneTaskId, setCloneTaskId] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const activeTask = useMemo(
    () => tasks.find((task) => task.id === activeTaskId) ?? null,
    [tasks, activeTaskId],
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const fetchHeaderDate = async () => {
      const fallback = new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'full',
      }).format(new Date());

      try {
        const response = await fetch(API_BASE, { cache: 'no-store' });
        const contentType = response.headers.get('content-type') || '';
        let remoteDate = null;

        if (contentType.includes('application/json')) {
          const data = await response.json();
          remoteDate =
            data?.date ??
            data?.currentDate ??
            data?.current_date ??
            data?.today ??
            data?.message ??
            null;
        } else {
          const text = await response.text();
          try {
            const data = JSON.parse(text);
            remoteDate =
              data?.date ??
              data?.currentDate ??
              data?.current_date ??
              data?.today ??
              data?.message ??
              text;
          } catch {
            remoteDate = text;
          }
        }

        setHeaderDate(
          remoteDate && String(remoteDate).trim().length > 0 ? String(remoteDate).trim() : fallback,
        );
      } catch {
        setHeaderDate(fallback);
      }
    };

    void fetchHeaderDate();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setSaveMessage(''), 1500);
    return () => window.clearTimeout(timer);
  }, [saveMessage]);

  const openTask = (taskId) => {
    setActiveTaskId(taskId);
  };

  const closeTask = () => {
    setActiveTaskId(null);
  };

  const updateTask = (taskId, updates) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    );
    setSaveMessage('Task updated');
  };

  const deleteTask = (taskId) => {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
    if (activeTaskId === taskId) {
      closeTask();
    }
    setSaveMessage('Task deleted');
  };

  const createTask = () => {
    const typedTitle = draftTitle.trim();

    window.setTimeout(() => {
      setTasks((currentTasks) => {
        const title = typedTitle || `Task ${currentTasks.length + 1}`;
        return [...currentTasks, createEmptyTask(title)];
      });
    }, 250);

    setDraftTitle('');
    setSaveMessage('Task created');
  };

  const cloneTask = (taskId) => {
    const sourceTask = tasks.find((task) => task.id === taskId);
    if (!sourceTask) {
      return;
    }

    const clonedTask = {
      ...sourceTask,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: `${sourceTask.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setTasks((currentTasks) => [...currentTasks, clonedTask]);
    setCloneTaskId('');
    setShowCloneMenu(false);
    setSaveMessage('Task cloned');
  };

  return (
    <div className="page-shell">
      <header className="topbar">
        <div>
          <h1>Personal Task Management App</h1>
        </div>
        <div className="topbar__meta">
          <span>Today</span>
          <strong>{headerDate}</strong>
        </div>
      </header>

      <main className="board-shell">
        <section className="board-controls">
          <div className="compose-bar">
            <input
              type="text"
              value={draftTitle}
              placeholder="Write a task name"
              onChange={(event) => setDraftTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  createTask();
                }
              }}
            />
            <button type="button" className="primary-btn" onClick={createTask}>
              Create Task
            </button>
            <div className="clone-wrapper">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowCloneMenu((open) => !open)}
                disabled={tasks.length === 0}
              >
                Clone Task
              </button>
              {showCloneMenu && (
                <div className="clone-menu">
                  <label htmlFor="clone-task-select">Choose a task</label>
                  <select
                    id="clone-task-select"
                    value={cloneTaskId}
                    onChange={(event) => {
                      const selectedId = event.target.value;
                      setCloneTaskId(selectedId);
                      if (selectedId) {
                        cloneTask(selectedId);
                      }
                    }}
                  >
                    <option value="">Select a task</option>
                    {tasks.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="board-controls__summary">
            <span>{tasks.length} task{tasks.length === 1 ? '' : 's'}</span>
            <span>{saveMessage}</span>
          </div>
        </section>

        <section className="task-grid" aria-live="polite">
          {tasks.length === 0 ? (
            <div className="empty-state">
              <h2>No tasks yet</h2>
              <p>Add a task above to start building your board.</p>
            </div>
          ) : (
            tasks.map((task) => (
              <Task
                key={task.id}
                task={task}
                onOpen={() => openTask(task.id)}
                onStatusChange={(status) => updateTask(task.id, { status })}
                onDelete={() => deleteTask(task.id)}
              />
            ))
          )}
        </section>
      </main>

      {activeTask && (
        <div className="modal-backdrop" onClick={closeTask}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-card__header">
              <div>
                <p className="topbar__eyebrow">Task details</p>
                <h2>Edit task</h2>
              </div>
              <button type="button" className="icon-btn" onClick={closeTask} aria-label="Close modal">
                ×
              </button>
            </div>

            <div className="modal-form">
              <label>
                Task name
                <input
                  type="text"
                  value={activeTask.title}
                  onChange={(event) => updateTask(activeTask.id, { title: event.target.value })}
                />
              </label>

              <label>
                Status
                <select
                  value={activeTask.status}
                  onChange={(event) => updateTask(activeTask.id, { status: event.target.value })}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Complete</option>
                </select>
              </label>

              <label>
                Description
                <textarea
                  rows="5"
                  value={activeTask.description}
                  onChange={(event) => updateTask(activeTask.id, { description: event.target.value })}
                  placeholder="Add notes or task details"
                />
              </label>
            </div>

            <div className="modal-card__footer">
              <button type="button" className="danger-btn" onClick={() => deleteTask(activeTask.id)}>
                Delete task
              </button>
              <button type="button" className="secondary-btn" onClick={closeTask}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Board;
