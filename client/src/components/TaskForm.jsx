
import { useState } from "react";

function TaskForm({ initialTask, onSubmit, onCancel, saving }) {
  const [formData, setFormData] = useState({
    title: initialTask?.title || "",
    description: initialTask?.description || "",
    status: initialTask?.status || "Pending",
    priority: initialTask?.priority || "Medium",
    dueDate: initialTask?.dueDate
      ? new Date(initialTask.dueDate).toISOString().slice(0, 10)
      : "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      ...formData,
      dueDate: formData.dueDate || null,
    });
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>{initialTask ? "Edit Task" : "Create New Task"}</h2>

      <label>Title</label>
      <input
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="Enter task title"
        minLength={3}
        maxLength={100}
        required
      />

      <label>Description</label>
      <textarea
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Describe your task"
        maxLength={500}
        rows={4}
      />

      <label>Status</label>
      <select name="status" value={formData.status} onChange={handleChange}>
        <option>Pending</option>
        <option>In Progress</option>
        <option>Completed</option>
      </select>

      <label>Priority</label>
      <select
        name="priority"
        value={formData.priority}
        onChange={handleChange}
      >
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>

      <label>Due Date</label>
      <input
        type="date"
        name="dueDate"
        value={formData.dueDate}
        onChange={handleChange}
      />

      <div className="form-actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : initialTask ? "Update Task" : "Create Task"}
        </button>

        <button type="button" className="cancel-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
