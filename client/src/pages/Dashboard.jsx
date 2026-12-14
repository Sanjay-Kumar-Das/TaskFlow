
import { useCallback, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../api/taskApi";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [totalTasks, setTotalTasks] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getTasks({
        page: currentPage,
        limit: 6,
        search,
        status,
        priority,
        sortBy: "createdAt",
        order: "desc",
      });

      setTasks(response.tasks);
      setTotalTasks(response.totalTasks);
      setTotalPages(Math.max(response.totalPages, 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load tasks."
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, status, priority]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleSaveTask = async (taskData) => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (editingTask) {
        await updateTask(editingTask._id, taskData);
        setMessage("Task updated successfully.");
      } else {
        await createTask(taskData);
        setMessage("Task created successfully.");
        setCurrentPage(1);
      }

      setShowForm(false);
      setEditingTask(null);

      if (currentPage === 1 || editingTask) {
        await fetchTasks();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save task."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await deleteTask(id);
      setMessage("Task deleted successfully.");

      if (tasks.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        await fetchTasks();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete task."
      );
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setError("");
    setMessage("");

    try {
      await updateTask(id, { status: newStatus });
      setMessage("Task status updated.");
      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update task status."
      );
    }
  };

  const openCreateForm = () => {
    setEditingTask(null);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  return (
    <>
      <Navbar />

      <main className="dashboard-container">
        <div className="dashboard-heading">
          <div>
            <h1>My Tasks</h1>
            <p>Organize your work and stay productive.</p>
          </div>

          <button onClick={openCreateForm}>+ Create Task</button>
        </div>

        <section className="stats-grid">
          <div className="stat-card">
            <h3>{totalTasks}</h3>
            <p>Total Tasks (filtered)</p>
          </div>

          <div className="stat-card">
            <h3>{pendingTasks}</h3>
            <p>Pending on this page</p>
          </div>

          <div className="stat-card">
            <h3>{inProgressTasks}</h3>
            <p>In Progress on this page</p>
          </div>

          <div className="stat-card">
            <h3>{completedTasks}</h3>
            <p>Completed on this page</p>
          </div>
        </section>

        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        {showForm && (
          <TaskForm
            key={editingTask?._id || "new-task"}
            initialTask={editingTask}
            onSubmit={handleSaveTask}
            onCancel={closeForm}
            saving={saving}
          />
        )}

        <section className="filters">
          <input
            type="search"
            placeholder="Search tasks by title..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </section>

        {loading ? (
          <p className="loading-text">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <h2>No tasks found</h2>
            <p>Create a task or change your filters.</p>
          </div>
        ) : (
          <section className="task-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </section>
        )}

        <div className="pagination">
          <button
            disabled={currentPage <= 1 || loading}
            onClick={() => setCurrentPage((page) => page - 1)}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            disabled={currentPage >= totalPages || loading}
            onClick={() => setCurrentPage((page) => page + 1)}
          >
            Next
          </button>
        </div>
      </main>
    </>
  );
}

export default Dashboard;
