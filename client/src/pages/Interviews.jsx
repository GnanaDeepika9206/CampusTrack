
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  CalendarDays,
  Trash2,
  Pencil,
  Search,
  X,
  BriefcaseBusiness,
  GraduationCap,
  LogOut,
  Building2,
  UserCircle,
} from "lucide-react";
import API from "../api";

const initialForm = {
  application: "",
  round: "",
  interviewDate: "",
  mode: "Online",
  meetingLink: "",
  status: "Scheduled",
  feedback: "",
  notes: "",
};

const interviewStatuses = [
  "Scheduled",
  "Completed",
  "Passed",
  "Failed",
];

function Interviews() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      setError("");

      const [interviewResponse, applicationResponse] =
        await Promise.all([
          API.get("/interviews"),
          API.get("/applications"),
        ]);

      setInterviews(interviewResponse.data.interviews || []);
      setApplications(applicationResponse.data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load interview data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      ...formData,
      round: formData.round.trim(),
    };

    try {
      if (editingId) {
        const response = await API.put(
          `/interviews/${editingId}`,
          payload
        );

        setInterviews((previous) =>
          previous.map((item) =>
            item._id === editingId
              ? response.data.interview
              : item
          )
        );
      } else {
        const response = await API.post("/interviews", payload);

        setInterviews((previous) => [
          response.data.interview,
          ...previous,
        ]);
      }

      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${editingId ? "update" : "schedule"} interview.`
      );
    }
  };

  const handleEdit = (interview) => {
    const date = new Date(interview.interviewDate);

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16);

    setFormData({
      application:
        interview.application?._id || interview.application || "",
      round: interview.round || "",
      interviewDate: localDate,
      mode: interview.mode || "Online",
      meetingLink: interview.meetingLink || "",
      status: interview.status || "Scheduled",
      feedback: interview.feedback || "",
      notes: interview.notes || "",
    });

    setEditingId(interview._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this interview?")) {
      return;
    }

    try {
      await API.delete(`/interviews/${id}`);

      setInterviews((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete interview."
      );
    }
  };

  const filteredInterviews = interviews.filter((interview) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (interview.companyName || "").toLowerCase().includes(searchText) ||
      (interview.jobRole || "").toLowerCase().includes(searchText) ||
      (interview.round || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || interview.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <GraduationCap size={30} />
          <h2>CampusTrack</h2>
        </div>

        <p className="sidebar-heading">MENU</p>

        <Link to="/dashboard" className="sidebar-link">
          <BriefcaseBusiness size={19} />
          Dashboard
        </Link>

        <Link to="/applications" className="sidebar-link">
          <Building2 size={19} />
          Applications
        </Link>

        <Link to="/interviews" className="sidebar-link active">
          <CalendarDays size={19} />
          Interviews
        </Link>

        <Link to="/profile" className="sidebar-link">
          <UserCircle size={19} />
          My Profile
        </Link>

        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>My Interviews</h1>
            <p>Schedule and track your placement interviews.</p>
          </div>

          <button
            className="add-application-button"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setFormData(initialForm);
                setEditingId(null);
                setShowForm(true);
              }
            }}
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close Form" : "Schedule Interview"}
          </button>
        </header>

        {error && <p className="error-message">{error}</p>}

        <div className="application-filters">
          <div className="application-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search company, role or round..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter interviews by status"
          >
            <option value="All">All Statuses</option>
            {interviewStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {showForm && (
          <form className="application-form" onSubmit={handleSubmit}>
            <h2>{editingId ? "Edit Interview" : "Schedule New Interview"}</h2>

            <label>Select Application</label>
            <select
              name="application"
              value={formData.application}
              onChange={handleChange}
              required
            >
              <option value="">Choose a company application</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>
                  {app.companyName} - {app.jobRole}
                </option>
              ))}
            </select>

            <label>Interview Round</label>
            <input
              name="round"
              placeholder="Example: Technical Round 1"
              value={formData.round}
              onChange={handleChange}
              required
            />

            <label>Interview Date & Time</label>
            <input
              type="datetime-local"
              name="interviewDate"
              value={formData.interviewDate}
              onChange={handleChange}
              required
            />

            <label>Interview Mode</label>
            <select
              name="mode"
              value={formData.mode}
              onChange={handleChange}
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>

            <label>Meeting Link</label>
            <input
              type="url"
              name="meetingLink"
              placeholder="Enter meeting link (if available)"
              value={formData.meetingLink}
              onChange={handleChange}
            />

            <label>Interview Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              {interviewStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <label>Feedback</label>
            <textarea
              name="feedback"
              placeholder="Enter interview feedback"
              value={formData.feedback}
              onChange={handleChange}
            />

            <label>Notes</label>
            <textarea
              name="notes"
              placeholder="Add interview notes"
              value={formData.notes}
              onChange={handleChange}
            />

            <div className="application-form-actions">
              <button type="submit" className="save-application-button">
                {editingId ? "Update Interview" : "Schedule Interview"}
              </button>

              <button
                type="button"
                className="cancel-application-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="applications-list">
          {loading ? (
            <p>Loading interviews...</p>
          ) : filteredInterviews.length === 0 ? (
            <p>
              {interviews.length === 0
                ? "No interviews scheduled yet."
                : "No interviews match your search or filter."}
            </p>
          ) : (
            filteredInterviews.map((interview) => (
              <div className="application-card" key={interview._id}>
                <div className="application-company-icon">
                  <CalendarDays size={24} />
                </div>

                <div className="application-details">
                  <h3>{interview.companyName}</h3>
                  <p>{interview.jobRole}</p>
                  <p>{interview.round}</p>
                  <p>
                    {new Date(interview.interviewDate).toLocaleString()}
                  </p>
                  <p>
                    {interview.mode} · {interview.status || "Scheduled"}
                  </p>

                  {interview.feedback && (
                    <p>Feedback: {interview.feedback}</p>
                  )}

                  {interview.notes && (
                    <p>Notes: {interview.notes}</p>
                  )}

                  {interview.meetingLink && (
                    <a
                      href={interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Join Meeting
                    </a>
                  )}
                </div>

                <span
                  className={`status-badge status-${(
                    interview.status || "scheduled"
                  )
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                >
                  {interview.status || "Scheduled"}
                </span>

                <button
                  className="edit-application-button"
                  onClick={() => handleEdit(interview)}
                  title="Edit interview"
                  aria-label="Edit interview"
                >
                  <Pencil size={18} />
                </button>

                <button
                  className="delete-application-button"
                  onClick={() => handleDelete(interview._id)}
                  title="Delete interview"
                  aria-label="Delete interview"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default Interviews;
