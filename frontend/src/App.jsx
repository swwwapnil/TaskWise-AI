import { useState } from "react";
import axios from "axios";
import DemoDashboard from "./DemoDashboard";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {

  // Authentication states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Interactive demo state
  const [demoMode, setDemoMode] = useState(false);

  // Task management states
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState(2);
  const [tasks, setTasks] = useState([]);

  // Document management states
  const [documentTitle, setDocumentTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  // AI search states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Analytics state
  const [analytics, setAnalytics] = useState(null);

  // Retrieve JWT token
  const getToken = () => {
    return localStorage.getItem("token");
  };

  // Authentication headers
  const authHeaders = () => {
    return {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    };
  };

  // User login
  const handleLogin = async (e) => {
    e.preventDefault();

    if (loginLoading) {
      return;
    }

    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    setLoginLoading(true);
    setMessage("");

    try {
      const response = await axios.post(
        `${API_URL}/auth/login`,
        {
          email: email.trim(),
          password,
        }
      );

      localStorage.setItem(
        "token",
        response.data.access_token
      );

      localStorage.setItem(
        "role",
        response.data.role
      );

      localStorage.setItem(
        "name",
        response.data.name
      );

      setUser(response.data);
      setPassword("");
      setDemoMode(false);
      setMessage("Login successful!");

    } catch (error) {
      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        setMessage("Invalid email or password.");
      } else {
        const detail = error.response?.data?.detail;

        setMessage(
          typeof detail === "string"
            ? detail
            : "Unable to log in. Please try again."
        );
      }

    } finally {
      setLoginLoading(false);
    }
  };

  // Enter interactive demo
  const enterDemo = () => {
    setMessage("");
    setPassword("");
    setDemoMode(true);
  };

  // Exit interactive demo
  const exitDemo = () => {
    setDemoMode(false);
    setMessage("");
    setEmail("");
    setPassword("");
  };

  // Logout authenticated user
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("name");

    setUser(null);
    setDemoMode(false);
    setEmail("");
    setPassword("");
    setMessage("");

    setTaskTitle("");
    setTaskDescription("");
    setAssignedTo(2);
    setTasks([]);

    setDocumentTitle("");
    setSelectedFile(null);
    setFileInputKey((key) => key + 1);

    setSearchQuery("");
    setSearchResults([]);
    setAnalytics(null);
  };

  // Create actual task
  const createTask = async () => {
    if (!taskTitle.trim()) {
      setMessage("Please enter a task title.");
      return;
    }

    if (
      !Number.isInteger(Number(assignedTo)) ||
      Number(assignedTo) < 1
    ) {
      setMessage("Please enter a valid user ID.");
      return;
    }

    try {
      await axios.post(
        `${API_URL}/tasks/`,
        {
          title: taskTitle.trim(),
          description: taskDescription.trim(),
          assigned_to: Number(assignedTo),
        },
        authHeaders()
      );

      setTaskTitle("");
      setTaskDescription("");

      await loadTasks(false);

      setMessage("Task created successfully!");

    } catch (error) {
      setMessage("Failed to create task.");
    }
  };

  // Retrieve actual tasks
  const loadTasks = async (showMessage = true) => {
    try {
      const response = await axios.get(
        `${API_URL}/tasks/`,
        authHeaders()
      );

      setTasks(
        Array.isArray(response.data.tasks)
          ? response.data.tasks
          : []
      );

      if (showMessage) {
        setMessage("Tasks loaded successfully.");
      }

    } catch (error) {
      setMessage("Failed to load tasks.");
    }
  };

  // Complete actual task
  const completeTask = async (taskId) => {
    try {
      await axios.put(
        `${API_URL}/tasks/${taskId}/complete`,
        {},
        authHeaders()
      );

      await loadTasks(false);

      setMessage("Task completed successfully!");

    } catch (error) {
      setMessage("Failed to complete task.");
    }
  };

  // Upload actual knowledge document
  const uploadDocument = async () => {

    if (!documentTitle.trim()) {
      setMessage("Please enter a document title.");
      return;
    }

    if (!selectedFile) {
      setMessage("Please select a document.");
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".txt")) {
      setMessage("Only TXT files are supported.");
      return;
    }

    if (selectedFile.size > 16 * 1024) {
      setMessage("File size must not exceed 16 KB.");
      return;
    }

    try {
      const formData = new FormData();

      formData.append(
        "title",
        documentTitle.trim()
      );

      formData.append(
        "file",
        selectedFile
      );

      await axios.post(
        `${API_URL}/documents/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      setDocumentTitle("");
      setSelectedFile(null);
      setFileInputKey((key) => key + 1);

      setMessage("Document uploaded successfully!");

    } catch (error) {
      const detail = error.response?.data?.detail;

      setMessage(
        typeof detail === "string"
          ? detail
          : "Failed to upload document."
      );
    }
  };

  // Actual AI knowledge search
  const searchKnowledge = async () => {

    if (searchLoading) {
      return;
    }

    if (!searchQuery.trim()) {
      setMessage("Please enter a search query.");
      return;
    }

    setSearchLoading(true);
    setSearchResults([]);

    try {
      const response = await axios.get(
        `${API_URL}/search/`,
        {
          params: {
            query: searchQuery.trim(),
          },
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
          timeout: 90000,
        }
      );

      setSearchResults(
        Array.isArray(response.data.results)
          ? response.data.results
          : []
      );

      setMessage("Search completed successfully.");

    } catch (error) {
      setMessage("Search failed. Please try again.");

    } finally {
      setSearchLoading(false);
    }
  };

  // Load actual project analytics
  const loadAnalytics = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/analytics/`,
        authHeaders()
      );

      setAnalytics(response.data);
      setMessage("Analytics loaded successfully.");

    } catch (error) {
      setMessage("Failed to load analytics.");
    }
  };


  /* =====================================
     INTERACTIVE DEMO
  ===================================== */

  if (demoMode) {
    return (
      <DemoDashboard onExit={exitDemo} />
    );
  }


  /* =====================================
     LOGIN PAGE
  ===================================== */

  if (!user) {
    return (
      <div className="page">

        <div className="login-card">

          <h1>TaskWise AI</h1>

          <p className="subtitle">
            AI-powered task and knowledge
            management system
          </p>

          <form onSubmit={handleLogin}>

            <label htmlFor="login-email">
              Email
            </label>

            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              autoComplete="username"
              required
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />

            <label htmlFor="login-password">
              Password
            </label>

            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              autoComplete="current-password"
              required
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />

            <button
              type="submit"
              disabled={loginLoading}
              style={{ width: "100%" }}
            >
              {loginLoading
                ? "Logging in..."
                : "Login"}
            </button>

          </form>

          {message && (
            <p className="message" role="status">
              {message}
            </p>
          )}

          {/* Interactive demo entry */}

          <div
            style={{
              marginTop: "26px",
              paddingTop: "24px",
              borderTop: "1px solid #e2e8f0",
              textAlign: "center",
            }}
          >

            <p
              style={{
                color: "#64748b",
                lineHeight: "1.6",
                fontSize: "14px",
                marginBottom: "16px",
              }}
            >
              Want to explore the project without
              creating an account?
            </p>

            <button
              type="button"
              onClick={enterDemo}
              disabled={loginLoading}
              style={{
                width: "100%",
                background: "#ffffff",
                color: "#2563eb",
                border: "1px solid #2563eb",
                boxShadow: "none",
              }}
            >
              Explore Interactive Demo
            </button>

            <p
              style={{
                color: "#64748b",
                fontSize: "12px",
                marginTop: "14px",
                lineHeight: "1.6",
              }}
            >
              No login required. Explore Admin
              and User functionality.
            </p>

          </div>

        </div>

      </div>
    );
  }


  /* =====================================
     AUTHENTICATED DASHBOARD
  ===================================== */

  return (
    <div className="dashboard">

      <header className="topbar">

        <div>

          <h1>TaskWise AI</h1>

          <p>
            Welcome, {user.name} | Role: {user.role}
          </p>

        </div>

        <button
          type="button"
          className="logout-btn"
          onClick={logout}
        >
          Logout
        </button>

      </header>

      {message && (

        <p
          className="dashboard-message"
          role="status"
        >
          {message}
        </p>

      )}


      {/* Admin dashboard */}

      {user.role === "Admin" ? (

        <div className="grid">

          {/* Create task */}

          <section className="card">

            <h2>Create New Task</h2>

            <label htmlFor="task-title">
              Task Title
            </label>

            <input
              id="task-title"
              placeholder="Example: Review HR policy"
              value={taskTitle}
              onChange={(e) =>
                setTaskTitle(e.target.value)
              }
            />

            <label htmlFor="task-description">
              Task Description
            </label>

            <textarea
              id="task-description"
              placeholder="Enter a short task description"
              value={taskDescription}
              onChange={(e) =>
                setTaskDescription(e.target.value)
              }
            />

            <label htmlFor="assigned-user">
              Assign to User ID
            </label>

            <input
              id="assigned-user"
              type="number"
              min={1}
              placeholder="User ID"
              value={assignedTo}
              onChange={(e) =>
                setAssignedTo(e.target.value)
              }
            />

            <button
              type="button"
              onClick={createTask}
            >
              Create Task
            </button>

          </section>


          {/* Upload document */}

          <section className="card">

            <h2>Upload Knowledge Document</h2>

            <label htmlFor="document-title">
              Document Title
            </label>

            <input
              id="document-title"
              placeholder="Example: HR Policy Document"
              value={documentTitle}
              onChange={(e) =>
                setDocumentTitle(e.target.value)
              }
            />

            <label htmlFor="document-file">
              Select Document
            </label>

            <input
              key={fileInputKey}
              id="document-file"
              type="file"
              accept=".txt,text/plain"
              onChange={(e) =>
                setSelectedFile(
                  e.target.files[0] || null
                )
              }
            />

            <p className="empty-text">
              Supported format: TXT.
              Maximum file size: 16 KB.
            </p>

            <button
              type="button"
              onClick={uploadDocument}
            >
              Upload Document
            </button>

          </section>


          {/* Project analytics */}

          <section className="card">

            <h2>Project Insights</h2>

            <button
              type="button"
              onClick={() => loadAnalytics()}
            >
              Load Analytics
            </button>

            {analytics && (

              <div className="analytics-box">

                <p>
                  Total Tasks: {analytics.total_tasks}
                </p>

                <p>
                  Completed Tasks:{" "}
                  {analytics.completed_tasks}
                </p>

                <p>
                  Pending Tasks:{" "}
                  {analytics.pending_tasks}
                </p>

                <p>
                  Completion Rate:{" "}
                  {analytics.total_tasks
                    ? Math.round(
                        (
                          analytics.completed_tasks /
                          analytics.total_tasks
                        ) * 100
                      )
                    : 0}
                  %
                </p>

                <h4>Most Searched Queries</h4>

                {(
                  analytics.most_searched_queries || []
                ).map((item, index) => (

                  <p key={index}>
                    {item.query} - {item.count}
                  </p>

                ))}

              </div>

            )}

          </section>


          {/* Admin team tasks */}

          <section className="card">

            <h2>Team Tasks</h2>

            <button
              type="button"
              onClick={() => loadTasks()}
            >
              Load Tasks
            </button>

            <div className="task-list">

              {tasks.length === 0 && (

                <p className="empty-text">
                  No tasks displayed.
                  Click Load Tasks to view them.
                </p>

              )}

              {tasks.map((task) => (

                <div
                  className="task-item"
                  key={task.id}
                >

                  <h3>{task.title}</h3>

                  <p>{task.description}</p>

                  <p>
                    Assigned To: {task.assigned_to}
                  </p>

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
                      type="button"
                      onClick={() =>
                        completeTask(task.id)
                      }
                    >
                      Mark Complete
                    </button>

                  )}

                </div>

              ))}

            </div>

          </section>


          {/* Admin knowledge search */}

          <section className="card wide">

            <h2>AI Knowledge Search</h2>

            <input
              aria-label="Search knowledge documents"
              placeholder="Ask a question about your documents"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
            />

            <button
              type="button"
              onClick={searchKnowledge}
              disabled={searchLoading}
            >
              {searchLoading
                ? "Searching..."
                : "Search"}
            </button>

            <div
              className="search-results"
              aria-live="polite"
            >

              {searchResults.map((result, index) => (

                <div
                  className="result-item"
                  key={index}
                >
                  {result}
                </div>

              ))}

            </div>

          </section>

        </div>

      ) : (


        /* =====================================
           NORMAL USER DASHBOARD
        ===================================== */

        <div className="user-layout">

          {/* User tasks */}

          <section className="card user-tasks-card">

            <div className="user-card-header">

              <div className="user-icon">
                ✓
              </div>

              <div>

                <h2>My Assigned Tasks</h2>

                <p>
                  View your assigned work and
                  complete pending tasks.
                </p>

              </div>

            </div>

            <button
              type="button"
              className="primary-action"
              onClick={() => loadTasks()}
            >
              Load Tasks
            </button>

            <div className="task-list">

              {tasks.length === 0 && (

                <p className="empty-text">
                  No tasks displayed.
                  Click Load Tasks to view your work.
                </p>

              )}

              {tasks.map((task) => (

                <div
                  className="task-item"
                  key={task.id}
                >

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
                      type="button"
                      className="complete-btn"
                      onClick={() =>
                        completeTask(task.id)
                      }
                    >
                      Mark Complete
                    </button>

                  )}

                </div>

              ))}

            </div>

          </section>


          {/* User AI search */}

          <section className="card user-search-card">

            <div className="user-card-header">

              <div className="user-icon search-user-icon">
                ⌕
              </div>

              <div>

                <h2>AI Knowledge Search</h2>

                <p>
                  Ask questions from uploaded
                  documents and get relevant answers.
                </p>

              </div>

            </div>

            <div className="search-input-box">

              <input
                aria-label="Search knowledge documents"
                placeholder="Example: What is the refund policy?"
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
              />

            </div>

            <button
              type="button"
              className="primary-action search-action"
              onClick={searchKnowledge}
              disabled={searchLoading}
            >
              {searchLoading
                ? "Searching..."
                : "Search"}
            </button>

            <div
              className="search-results"
              aria-live="polite"
            >

              {searchResults.map((result, index) => (

                <div
                  className="result-item"
                  key={index}
                >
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