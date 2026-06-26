import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const [user, setUser] = useState(null);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState(2);
  const [tasks, setTasks] = useState([]);

  const [documentTitle, setDocumentTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const [analytics, setAnalytics] = useState(null);

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const authHeaders = () => {
    return {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    };
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("name", response.data.name);

      setUser(response.data);
      setMessage("Login successful");
    } catch (error) {
      setMessage("Invalid email or password");
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setEmail("");
    setPassword("");
    setMessage("");
    setTasks([]);
    setSearchResults([]);
    setAnalytics(null);
  };

  const createTask = async () => {
    try {
      await axios.post(
        `${API_URL}/tasks/`,
        {
          title: taskTitle,
          description: taskDescription,
          assigned_to: Number(assignedTo),
        },
        authHeaders()
      );

      setMessage("Task created successfully");
      setTaskTitle("");
      setTaskDescription("");
      loadTasks();
    } catch (error) {
      setMessage("Failed to create task");
    }
  };

  const loadTasks = async () => {
    try {
      const response = await axios.get(`${API_URL}/tasks/`, authHeaders());
      setTasks(response.data.tasks);
      setMessage("Tasks loaded successfully");
    } catch (error) {
      setMessage("Failed to load tasks");
    }
  };

  const completeTask = async (taskId) => {
    try {
      await axios.put(
        `${API_URL}/tasks/${taskId}/complete`,
        {},
        authHeaders()
      );

      setMessage("Task completed successfully");
      loadTasks();
    } catch (error) {
      setMessage("Failed to complete task");
    }
  };

  const uploadDocument = async () => {
    try {
      const formData = new FormData();
      formData.append("title", documentTitle);
      formData.append("file", selectedFile);

      await axios.post(`${API_URL}/documents/upload`, formData, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage("Document uploaded successfully");
      setDocumentTitle("");
      setSelectedFile(null);
    } catch (error) {
      setMessage("Failed to upload document");
    }
  };

  const searchKnowledge = async () => {
    try {
      const response = await axios.get(`${API_URL}/search/`, {
        params: {
          query: searchQuery,
        },
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      setSearchResults(response.data.results);
      setMessage("Search completed");
    } catch (error) {
      setMessage("Search failed");
    }
  };

  const loadAnalytics = async () => {
    try {
      const response = await axios.get(`${API_URL}/analytics/`, authHeaders());
      setAnalytics(response.data);
      setMessage("Analytics loaded successfully");
    } catch (error) {
      setMessage("Failed to load analytics");
    }
  };

  if (!user) {
    return (
      <div className="page">
        <div className="login-card">
          <h1>TaskWise AI</h1>

          <p className="subtitle">
            AI-powered task and knowledge management system
          </p>

          <form onSubmit={handleLogin}>
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit">Login</button>
          </form>

          {message && <p className="message">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="topbar">
        <div>
          <h1>TaskWise AI</h1>
          <p>
            Welcome, {user.name} | Role: {user.role}
          </p>
        </div>

        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </header>

      {message && <p className="dashboard-message">{message}</p>}

      {user.role === "Admin" ? (
        <div className="grid">
          <section className="card">
            <h2>Create New Task</h2>

            <input
              placeholder="Example: Review HR policy document"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
            />

            <textarea
              placeholder="Add a short description of what the user needs to do"
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
            />

            <input
              type="number"
              placeholder="Assign to user ID"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            />

            <button onClick={createTask}>Create Task</button>
          </section>

          <section className="card">
            <h2>Upload Knowledge Document</h2>

            <input
              placeholder="Example: HR Policy Document"
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
            />

            <input
              type="file"
              accept=".txt"
              onChange={(e) => setSelectedFile(e.target.files[0])}
            />

            <button onClick={uploadDocument}>Upload Document</button>
          </section>

          <section className="card">
            <h2>Project Insights</h2>

            <button onClick={loadAnalytics}>Load Analytics</button>

            {analytics && (
              <div className="analytics-box">
                <p>Total Tasks: {analytics.total_tasks}</p>
                <p>Completed Tasks: {analytics.completed_tasks}</p>
                <p>Pending Tasks: {analytics.pending_tasks}</p>

                <h4>Most Searched Queries</h4>
                {analytics.most_searched_queries.map((item, index) => (
                  <p key={index}>
                    {item.query} - {item.count}
                  </p>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2>Team Tasks</h2>

            <button onClick={loadTasks}>Load Tasks</button>

            <div className="task-list">
              {tasks.map((task) => (
                <div className="task-item" key={task.id}>
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>
                  <p>Status: {task.status}</p>
                  <p>Assigned To: {task.assigned_to}</p>

                  {task.status !== "completed" && (
                    <button onClick={() => completeTask(task.id)}>
                      Mark Complete
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="card wide">
            <h2>AI Knowledge Search</h2>

            <input
              placeholder="Example: What is the refund policy?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <button onClick={searchKnowledge}>Search</button>

            <div className="search-results">
              {searchResults.map((result, index) => (
                <div className="result-item" key={index}>
                  {result}
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="user-layout">
          <section className="card user-tasks-card">
            <div className="user-card-header">
              <div className="user-icon">✓</div>
              <div>
                <h2>My Assigned Tasks</h2>
                <p>View your assigned work and complete pending tasks.</p>
              </div>
            </div>

            <button className="primary-action" onClick={loadTasks}>
              Load Tasks
            </button>

            <div className="task-list">
              {tasks.length === 0 && (
                <p className="empty-text">
                  No tasks loaded yet. Click on Load Tasks to view your work.
                </p>
              )}

              {tasks.map((task) => (
                <div className="task-item" key={task.id}>
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>

                  <span
                    className={
                      task.status === "completed"
                        ? "status-pill completed"
                        : "status-pill pending"
                    }
                  >
                    {task.status}
                  </span>

                  {task.status !== "completed" && (
                    <button
                      className="complete-btn"
                      onClick={() => completeTask(task.id)}
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="card user-search-card">
            <div className="user-card-header">
              <div className="user-icon search-user-icon">⌕</div>
              <div>
                <h2>AI Knowledge Search</h2>
                <p>
                  Ask questions from uploaded documents and get relevant
                  answers.
                </p>
              </div>
            </div>

            <div className="search-input-box">
              <input
                placeholder="Example: What is the refund policy?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              className="primary-action search-action"
              onClick={searchKnowledge}
            >
              Search
            </button>

            <div className="search-results">
              {searchResults.map((result, index) => (
                <div className="result-item" key={index}>
                  {result}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;