import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

// Initial sample data for recruiters
const SAMPLE_TASKS = [
  {
    id: 1,
    title: "Review HR Policy",
    description: "Read the employee handbook.",
    assigned_to: 2,
    status: "pending",
  },
  {
    id: 2,
    title: "Prepare Project Report",
    description: "Summarize weekly project progress.",
    assigned_to: 2,
    status: "completed",
  },
  {
    id: 3,
    title: "Test REST APIs",
    description: "Verify backend API functionality.",
    assigned_to: 3,
    status: "pending",
  },
];

// Suggested AI search questions
const SUGGESTED_QUESTIONS = [
  "What is FastAPI?",
  "How many paid leaves do employees receive?",
  "What is Docker used for?",
  "What is JWT authentication?",
  "Can employees work remotely?",
  "What is machine learning?",
];

function DemoDashboard({ onExit }) {
  const [role, setRole] = useState("Admin");
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState(2);
  const [message, setMessage] = useState("");

  // AI search states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchPerformed, setSearchPerformed] = useState(false);

  // Create a demo task
  const createTask = () => {
    if (!title.trim()) {
      setMessage("Please enter a task title.");
      return;
    }

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      assigned_to: Number(assignedTo),
      status: "pending",
    };

    setTasks((previousTasks) => [
      ...previousTasks,
      newTask,
    ]);

    setTitle("");
    setDescription("");
    setMessage("Demo task created successfully!");
  };

  // Complete a demo task
  const completeTask = (taskId) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === taskId
          ? { ...task, status: "completed" }
          : task
      )
    );

    setMessage("Task completed successfully!");
  };

  // Reset the demo
  const resetDemo = () => {
    setTasks(SAMPLE_TASKS);
    setTitle("");
    setDescription("");
    setAssignedTo(2);

    // Reset AI search
    setSearchQuery("");
    setSearchResults([]);
    setSearchError("");
    setSearchPerformed(false);

    setMessage("Demo reset successfully!");
  };

  // Real AI semantic search
  const searchKnowledge = async (
    question = searchQuery
  ) => {
    const cleanQuery = question.trim();

    if (searchLoading) {
      return;
    }

    if (
      cleanQuery.length < 2 ||
      cleanQuery.length > 200
    ) {
      setSearchError(
        "Please enter a question between 2 and 200 characters."
      );
      return;
    }

    setSearchQuery(cleanQuery);
    setSearchLoading(true);
    setSearchError("");
    setSearchResults([]);
    setSearchPerformed(false);

    try {
      const response = await axios.get(
        `${API_URL}/demo/search`,
        {
          params: {
            query: cleanQuery,
          },
          timeout: 90000,
        }
      );

      setSearchResults(
        Array.isArray(response.data.results)
          ? response.data.results
          : []
      );

      setSearchPerformed(true);

    } catch (error) {
      const detail = error.response?.data?.detail;

      setSearchError(
        typeof detail === "string"
          ? detail
          : "Unable to search. Please try again."
      );

    } finally {
      setSearchLoading(false);
    }
  };

  // Calculate analytics
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const completionRate = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // Show tasks according to selected role
  const visibleTasks =
    role === "Admin"
      ? tasks
      : tasks.filter(
          (task) => task.assigned_to === 2
        );

  return (
    <div className="dashboard demo-dashboard">

      {/* Dashboard header */}

      <header className="topbar">
        <div>
          <h1>TaskWise AI</h1>

          <p>
            Interactive Demo | Role: {role}
          </p>
        </div>

        <button
          className="logout-btn"
          onClick={onExit}
        >
          Exit Demo
        </button>
      </header>

      {/* Welcome and role switching */}

      <section className="card">
        <h2>Welcome to TaskWise AI</h2>

        <p>
          Explore the application without creating an
          account or entering credentials.
        </p>

        <p>
          Demo tasks use sample data. Changes do not
          affect the actual database. AI knowledge
          search uses our live semantic search backend.
        </p>

        <button
          onClick={() => {
            setRole("Admin");
            setMessage("");
          }}
          disabled={role === "Admin"}
        >
          Explore as Admin
        </button>

        <button
          onClick={() => {
            setRole("User");
            setMessage("");
          }}
          disabled={role === "User"}
        >
          Explore as User
        </button>

        <button
          onClick={resetDemo}
          disabled={searchLoading}
        >
          Reset Demo
        </button>
      </section>

      {message && (
        <p
          className="dashboard-message"
          role="status"
        >
          {message}
        </p>
      )}

      <div className="grid">

        {/* Admin-only demo features */}

        {role === "Admin" && (
          <>
            <section className="card">

              <h2>Create New Task</h2>

              <label htmlFor="demo-task-title">
                Task Title
              </label>

              <input
                id="demo-task-title"
                placeholder="Enter task title"
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                maxLength={200}
              />

              <label htmlFor="demo-task-description">
                Description
              </label>

              <textarea
                id="demo-task-description"
                placeholder="Enter task description"
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                maxLength={1000}
              />

              <label htmlFor="demo-assigned-user">
                Assign to user
              </label>

              <select
                id="demo-assigned-user"
                value={assignedTo}
                onChange={(e) =>
                  setAssignedTo(e.target.value)
                }
              >
                <option value={2}>
                  Demo User — ID 2
                </option>

                <option value={3}>
                  Demo User — ID 3
                </option>
              </select>

              <button
                onClick={createTask}
                disabled={!title.trim()}
              >
                Create Task
              </button>

            </section>

            {/* Real-time demo analytics */}

            <section className="card">
              <h2>Project Insights</h2>

              <div className="analytics-box">

                <p>
                  Total Tasks: {totalTasks}
                </p>

                <p>
                  Completed Tasks: {completedTasks}
                </p>

                <p>
                  Pending Tasks: {pendingTasks}
                </p>

                <p>
                  Completion Rate: {completionRate}%
                </p>

              </div>
            </section>
          </>
        )}

        {/* Task management */}

        <section className="card wide">

          <h2>
            {role === "Admin"
              ? "Team Tasks"
              : "My Assigned Tasks"}
          </h2>

          <div className="task-list">

            {visibleTasks.length === 0 && (
              <p>No tasks available.</p>
            )}

            {visibleTasks.map((task) => (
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

        {/* Real AI Knowledge Search */}

        <section className="card wide demo-search">

          <h2>AI Knowledge Search</h2>

          <p>
            Experience real AI-powered semantic search
            using our sample knowledge base.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              searchKnowledge();
            }}
          >

            <input
              type="text"
              aria-label="Search the knowledge base"
              placeholder="Ask a question about the knowledge base..."
              value={searchQuery}
              maxLength={200}
              disabled={searchLoading}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
            />

            <button
              type="submit"
              disabled={
                searchLoading ||
                searchQuery.trim().length < 2
              }
            >
              {searchLoading
                ? "Searching..."
                : "Search Knowledge Base"}
            </button>

          </form>

          {/* Suggested questions */}

          <h4>Try a suggested question</h4>

          <div className="suggested-questions">

            {SUGGESTED_QUESTIONS.map((question) => (
              <button
                type="button"
                key={question}
                disabled={searchLoading}
                onClick={() =>
                  searchKnowledge(question)
                }
              >
                {question}
              </button>
            ))}

          </div>

          {/* Loading indicator */}

          {searchLoading && (
            <div
              className="demo-search-loading"
              role="status"
            >
              <span
                className="demo-spinner"
                aria-hidden="true"
              ></span>

              Searching the knowledge base...
            </div>
          )}

          {/* Search errors */}

          {searchError && (
            <p
              className="demo-search-error"
              role="alert"
            >
              {searchError}
            </p>
          )}

          {/* AI search results */}

          <div
            className="search-results"
            aria-live="polite"
            aria-busy={searchLoading}
          >

            {searchResults.length > 0 && (
              <h4>
                Search Results ({searchResults.length})
              </h4>
            )}

            {searchResults.map((result, index) => (
              <div
                className="result-item"
                key={index}
              >

                <strong>
                  {index === 0
                    ? "Most Relevant Result"
                    : `Related Result ${index + 1}`}
                </strong>

                <p>{result}</p>

              </div>
            ))}

            {searchPerformed &&
              searchResults.length === 0 && (
                <p>
                  No matching results were returned.
                  Try another question.
                </p>
              )}

          </div>

          <small>
            Powered by MiniLM, Qdrant Cloud and FastAPI.
            Results are retrieved from sample documents
            using vector similarity search.
          </small>

        </section>

        {/* Project information */}

        <section className="card wide">

          <h2>About TaskWise AI</h2>

          <p>
            TaskWise AI is an AI-powered task and knowledge
            management system designed to help teams
            manage tasks, documents and organizational
            knowledge efficiently.
          </p>

          <p>
            Built using React, FastAPI, Python,
            SQLAlchemy, TiDB Cloud, Qdrant Cloud,
            Sentence Transformers and JWT authentication.
          </p>

          <p>
            This interactive demo combines simulated
            task management with real AI semantic search.
          </p>

          <p>
            <strong>
              Developed by Swapnil Panchal.
            </strong>
          </p>

          <a
            href="https://github.com/swwwapnil/TaskWise-AI"
            target="_blank"
            rel="noopener noreferrer"
          >
            View Source Code on GitHub
          </a>

        </section>

      </div>
    </div>
  );
}

export default DemoDashboard;