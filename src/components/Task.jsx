
const Task = ({ task, onOpen, onStatusChange, onDelete }) => {
  const { title, description, status, updatedAt, createdAt } = task;

  return (
    <article className="task-card">
      <button
        type="button"
        className="task-card__main"
        onClick={onOpen}
        aria-label={`Open task ${title}`}
      >
        <div className="task-card__header">
          <span className={`status-pill status-pill--${status.toLowerCase().replace(/\s+/g, '-')}`}>
            {status}
          </span>
          <span className="task-card__date">
            {new Date(updatedAt || createdAt).toLocaleDateString('en-IN')}
          </span>
        </div>

        <h3>{title}</h3>
        <p>{description || 'No description added yet.'}</p>
      </button>

      <div className="task-card__footer">
        <label className="sr-only" htmlFor={`status-${task.id}`}>
          Change status for {title}
        </label>
        <select
          id={`status-${task.id}`}
          className="task-card__select"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          onClick={(event) => event.stopPropagation()}
        >
          <option>Pending</option>
          <option>In Progress</option>
          <option>Complete</option>
        </select>

        <button
          type="button"
          className="task-card__delete"
          onClick={(event) => {
            event.stopPropagation();
            onDelete();
          }}
        >
          Delete
        </button>
      </div>
    </article>
  );
};

export default Task;
