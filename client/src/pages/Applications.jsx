
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Building2,
  Trash2,
  Pencil,
  Search,
  X,
  BriefcaseBusiness,
  CalendarDays,
  GraduationCap,
  LogOut,
  UserCircle,
} from "lucide-react";
import API from "../api";

const initialForm = {
  companyName: "",
  jobRole: "",
  package: "",
  location: "",
  status: "Applied",
  notes: "",
};

const statuses = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

function Applications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [formData, setFormData] = useState(initialForm);

  const fetchApplications = async () => {
    try {
      setError("");
      const response = await API.get("/applications");
      setApplications(response.data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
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
      companyName: formData.companyName.trim(),
      jobRole: formData.jobRole.trim(),
      package:
        formData.package === "" ? null : Number(formData.package),
    };

    try {
      if (editingId) {
        const response = await API.put(
          `/applications/${editingId}`,
          payload
        );

        setApplications((previous) =>
          previous.map((app) =>
            app._id === editingId
              ? response.data.application
              : app
          )
        );
      } else {
        const response = await API.post("/applications", payload);

        setApplications((previous) => [
          response.data.application,
          ...previous,
        ]);
      }

      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${editingId ? "update" : "add"} application.`
      );
    }
  };

  const handleEdit = (app) => {
    setFormData({
      companyName: app.companyName || "",
      jobRole: app.jobRole || "",
      package: app.package ?? "",
      location: app.location || "",
      status: app.status || "Applied",
      notes: app.notes || "",
    });

    setEditingId(app._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/applications/${id}`);

      setApplications((previous) =>
        previous.filter((app) => app._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete application."
      );
    }
  };

  const filteredApplications = applications.filter((app) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (app.companyName || "").toLowerCase().includes(searchText) ||
      (app.jobRole || "").toLowerCase().includes(searchText) ||
      (app.location || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || app.status === statusFilter;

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

        <Link to="/applications" className="sidebar-link active">
          <Building2 size={19} />
          Applications
        </Link>

        <Link to="/interviews" className="sidebar-link">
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
            <h1>My Applications</h1>
            <p>Manage and track your job applications.</p>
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
            {showForm ? "Close Form" : "Add Application"}
          </button>
        </header>

        {error && <p className="error-message">{error}</p>}

        <div className="application-filters">
          <div className="application-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search company, role or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by application status"
          >
            <option value="All">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {showForm && (
          <form className="application-form" onSubmit={handleSubmit}>
            <h2>{editingId ? "Edit Application" : "Add New Application"}</h2>

            <label>Company Name</label>
            <input
              name="companyName"
              placeholder="Enter company name"
              value={formData.companyName}
              onChange={handleChange}
              required
            />

            <label>Job Role</label>
            <input
              name="jobRole"
              placeholder="Enter job role"
              value={formData.jobRole}
              onChange={handleChange}
              required
            />

            <label>Package (LPA)</label>
            <input
              name="package"
              type="number"
              min="0"
              step="any"
              placeholder="Enter package"
              value={formData.package}
              onChange={handleChange}
            />

            <label>Location</label>
            <input
              name="location"
              placeholder="Enter job location"
              value={formData.location}
              onChange={handleChange}
            />

            <label>Application Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <label>Notes</label>
            <textarea
              name="notes"
              placeholder="Add notes"
              value={formData.notes}
              onChange={handleChange}
            />

            <div className="application-form-actions">
              <button type="submit" className="save-application-button">
                {editingId ? "Update Application" : "Save Application"}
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
            <p>Loading applications...</p>
          ) : filteredApplications.length === 0 ? (
            <p>
              {applications.length === 0
                ? "No applications added yet. Click Add Application to begin."
                : "No applications match your search or filter."}
            </p>
          ) : (
            filteredApplications.map((app) => (
              <div className="application-card" key={app._id}>
                <div className="application-company-icon">
                  <Building2 size={24} />
                </div>

                <div className="application-details">
                  <h3>{app.companyName}</h3>
                  <p>{app.jobRole}</p>
                  <p>{app.location || "Location not specified"}</p>
                  <p>
                    {app.package != null
                      ? `${app.package} LPA`
                      : "Package not specified"}
                  </p>
                  {app.notes && <p>Notes: {app.notes}</p>}
                </div>

                <span
                  className={`status-badge status-${(app.status || "applied")
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                >
                  {app.status}
                </span>

                <button
                  className="edit-application-button"
                  onClick={() => handleEdit(app)}
                  title="Edit application"
                  aria-label={`Edit ${app.companyName}`}
                >
                  <Pencil size={18} />
                </button>

                <button
                  className="delete-application-button"
                  onClick={() => handleDelete(app._id)}
                  title="Delete application"
                  aria-label={`Delete ${app.companyName}`}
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

export default Applications;
