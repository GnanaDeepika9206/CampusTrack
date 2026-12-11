
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle,
  Clock,
  GraduationCap,
  LogOut,
  Building2,
  Plus,
  ArrowRight,
  TrendingUp,
  UserCircle,
} from "lucide-react";

import API from "../api";

const statusColors = {
  Applied: "status-applied",
  "Under Review": "status-under-review",
  Shortlisted: "status-shortlisted",
  Interview: "status-interview",
  Selected: "status-selected",
  Rejected: "status-rejected",
};

function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await API.get("/dashboard");
        setDashboard(response.data.dashboard);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="dashboard-loading">Loading Dashboard...</div>;
  }

  if (error) {
    return <div className="dashboard-error">{error}</div>;
  }

  const selectedCount =
    dashboard.applicationsByStatus.find(
      (item) => item._id === "Selected"
    )?.count || 0;

  const statusTotal = dashboard.totalApplications || 0;

  return (
    <div className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <GraduationCap size={30} />
          <h2>CampusTrack</h2>
        </div>

        <p className="sidebar-heading">MENU</p>

        <Link to="/dashboard" className="sidebar-link active">
          <BriefcaseBusiness size={19} />
          Dashboard
        </Link>

        <Link to="/applications" className="sidebar-link">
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
            <h1>Dashboard</h1>
            <p>Welcome back! Track your placement journey.</p>
          </div>

          <div className="dashboard-header-actions">
            <Link to="/applications" className="dashboard-action-button">
              <Plus size={17} />
              Add Application
            </Link>
          </div>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <BriefcaseBusiness className="stat-icon blue" size={25} />
            <h2>{dashboard.totalApplications}</h2>
            <p>Total Applications</p>
          </div>

          <div className="stat-card">
            <CalendarDays className="stat-icon purple" size={25} />
            <h2>{dashboard.totalInterviews}</h2>
            <p>Total Interviews</p>
          </div>

          <div className="stat-card">
            <CheckCircle className="stat-icon green" size={25} />
            <h2>{selectedCount}</h2>
            <p>Selected Applications</p>
          </div>

          <div className="stat-card">
            <Clock className="stat-icon orange" size={25} />
            <h2>{dashboard.upcomingInterviews.length}</h2>
            <p>Upcoming Interviews</p>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <div>
              <h2>Application Overview</h2>
              <p>Track your application progress by status.</p>
            </div>
            <TrendingUp size={23} />
          </div>

          {statusTotal === 0 ? (
            <p>No application statistics available yet.</p>
          ) : (
            <div className="status-overview">
              {dashboard.applicationsByStatus.map((item) => {
                const percentage = Math.round(
                  (item.count / statusTotal) * 100
                );

                return (
                  <div className="status-overview-item" key={item._id}>
                    <div className="status-overview-label">
                      <span>{item._id}</span>
                      <strong>{item.count}</strong>
                    </div>

                    <div className="status-progress-track">
                      <div
                        className={`status-progress-fill ${
                          statusColors[item._id] || "status-applied"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <p>{percentage}% of applications</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <h2>Recent Applications</h2>
            <Link to="/applications" className="view-all-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {dashboard.recentApplications.length === 0 ? (
            <p>No applications added yet.</p>
          ) : (
            <div className="application-list">
              {dashboard.recentApplications.map((app) => (
                <div className="application-item" key={app._id}>
                  <div className="company-icon">
                    <Building2 size={22} />
                  </div>

                  <div className="application-info">
                    <h3>{app.companyName}</h3>
                    <p>{app.jobRole}</p>
                  </div>

                  <span
                    className={`status-badge ${
                      statusColors[app.status] || "status-applied"
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <h2>Upcoming Interviews</h2>
            <Link to="/interviews" className="view-all-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {dashboard.upcomingInterviews.length === 0 ? (
            <p>No upcoming interviews scheduled.</p>
          ) : (
            dashboard.upcomingInterviews.map((interview) => (
              <div className="application-item" key={interview._id}>
                <div className="company-icon">
                  <CalendarDays size={22} />
                </div>

                <div className="application-info">
                  <h3>{interview.companyName}</h3>
                  <p>{interview.jobRole}</p>
                  <p>
                    {interview.round} - {interview.mode}
                  </p>
                  <p>
                    {new Date(interview.interviewDate).toLocaleString()}
                  </p>
                </div>

                <span className="status-badge status-scheduled">
                  {interview.status}
                </span>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
