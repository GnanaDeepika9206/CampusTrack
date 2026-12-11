
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  GraduationCap,
  LogOut,
  Building2,
  UserCircle,
  Save,
  LockKeyhole,
  Camera,
  Upload,
} from "lucide-react";
import API from "../api";

function Profile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    collegeName: "",
    course: "",
    graduationYear: "",
    profilePicture: "",
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imageError, setImageError] = useState("");
  const [imageSuccess, setImageSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "";

    if (imagePath.startsWith("http")) {
      return imagePath;
    }

    const baseURL = API.defaults.baseURL.replace(/\/api\/?$/, "");
    return `${baseURL}${imagePath}`;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/auth/me");
        const user = response.data.user;

        setFormData({
          name: user.name || "",
          email: user.email || "",
          collegeName: user.collegeName || "",
          course: user.course || "",
          graduationYear: user.graduationYear || "",
          profilePicture: user.profilePicture || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setImageError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageError("Image size must be less than 2 MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
    setImageError("");
    setImageSuccess("");
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      setImageError("Please select a profile picture first.");
      return;
    }

    setUploading(true);
    setImageError("");
    setImageSuccess("");

    try {
      const uploadData = new FormData();
      uploadData.append("profilePicture", selectedImage);

      const response = await API.post(
        "/auth/profile-picture",
        uploadData,
        {
          headers: {
            "Content-Type": undefined,
          },
        }
      );

      const updatedPicture = response.data.profilePicture;

      setFormData((previous) => ({
        ...previous,
        profilePicture: updatedPicture,
      }));

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          profilePicture: updatedPicture,
        })
      );

      setSelectedImage(null);
      setPreviewImage("");
      setImageSuccess("Profile picture uploaded successfully!");
    } catch (err) {
      setImageError(
        err.response?.data?.message ||
          "Unable to upload profile picture."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await API.put("/auth/me", {
        name: formData.name,
        collegeName: formData.collegeName,
        course: formData.course,
        graduationYear: formData.graduationYear,
      });

      const updatedUser = response.data.user;

      setFormData((previous) => ({
        ...previous,
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        collegeName: updatedUser.collegeName || "",
        course: updatedUser.course || "",
        graduationYear: updatedUser.graduationYear || "",
      }));

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...updatedUser,
        })
      );

      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPasswordError("");
    setPasswordSuccess("");
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (passwordData.newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await API.put("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setPasswordSuccess(response.data.message);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="dashboard-loading">Loading Profile...</div>;
  }

  const displayedImage =
    previewImage || getImageUrl(formData.profilePicture);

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

        <Link to="/interviews" className="sidebar-link">
          <CalendarDays size={19} />
          Interviews
        </Link>

        <Link to="/profile" className="sidebar-link active">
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
            <h1>My Profile</h1>
            <p>Manage your personal and academic information.</p>
          </div>
        </header>

        {/* Profile Picture */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <div>
              <h2>Profile Picture</h2>
              <p>Upload a picture for your CampusTrack account.</p>
            </div>
            <Camera size={25} />
          </div>

          <div style={pictureContainerStyle}>
            <div style={avatarStyle}>
              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt="Profile"
                  style={avatarImageStyle}
                />
              ) : (
                <UserCircle size={75} color="#94a3b8" />
              )}
            </div>

            <div style={{ flex: 1 }}>
              <p style={{ color: "#475569", marginBottom: "12px" }}>
                Choose a JPG, PNG or WEBP image. Maximum size: 2 MB.
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageSelect}
              />

              {selectedImage && (
                <p style={hintStyle}>
                  Selected: {selectedImage.name}
                </p>
              )}

              {imageError && (
                <p style={errorStyle}>{imageError}</p>
              )}

              {imageSuccess && (
                <p style={successStyle}>{imageSuccess}</p>
              )}

              <button
                type="button"
                onClick={handleImageUpload}
                disabled={uploading || !selectedImage}
                style={{
                  ...saveButtonStyle,
                  marginTop: "12px",
                  opacity: uploading || !selectedImage ? 0.6 : 1,
                }}
              >
                <Upload size={17} />
                {uploading ? "Uploading..." : "Upload Picture"}
              </button>
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <div>
              <h2>Personal Information</h2>
              <p>Keep your profile details up to date.</p>
            </div>
            <UserCircle size={25} />
          </div>

          {error && <p style={errorStyle}>{error}</p>}
          {success && <p style={successStyle}>{success}</p>}

          <form onSubmit={handleSubmit}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Full Name</label>
              <input
                style={inputStyle}
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Email Address</label>
              <input
                style={inputStyle}
                type="email"
                value={formData.email}
                readOnly
              />
              <small style={hintStyle}>
                Email address cannot be changed.
              </small>
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>College Name</label>
              <input
                style={inputStyle}
                type="text"
                name="collegeName"
                value={formData.collegeName}
                onChange={handleChange}
                placeholder="Enter your college name"
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Course / Degree</label>
              <input
                style={inputStyle}
                type="text"
                name="course"
                value={formData.course}
                onChange={handleChange}
                placeholder="Example: B.Tech - CSE"
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Graduation Year</label>
              <input
                style={inputStyle}
                type="number"
                name="graduationYear"
                value={formData.graduationYear}
                onChange={handleChange}
                placeholder="Example: 2027"
                min="2000"
                max="2100"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              style={saveButtonStyle}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <div>
              <h2>Change Password</h2>
              <p>Update your account password securely.</p>
            </div>
            <LockKeyhole size={25} />
          </div>

          {passwordError && (
            <p style={errorStyle}>{passwordError}</p>
          )}

          {passwordSuccess && (
            <p style={successStyle}>{passwordSuccess}</p>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Current Password</label>
              <input
                style={inputStyle}
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                autoComplete="current-password"
                required
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>New Password</label>
              <input
                style={inputStyle}
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Confirm New Password</label>
              <input
                style={inputStyle}
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              style={saveButtonStyle}
            >
              <LockKeyhole size={17} />
              {changingPassword
                ? "Changing Password..."
                : "Change Password"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

const fieldStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  marginBottom: "20px",
};

const labelStyle = {
  fontWeight: "600",
  color: "#334155",
  fontSize: "14px",
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  fontSize: "14px",
  boxSizing: "border-box",
};

const saveButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  padding: "12px 20px",
  background: "#2563eb",
  color: "#ffffff",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "600",
};

const errorStyle = {
  color: "#dc2626",
  marginBottom: "16px",
};

const successStyle = {
  color: "#16a34a",
  marginBottom: "16px",
};

const hintStyle = {
  color: "#64748b",
  fontSize: "13px",
  marginTop: "8px",
};

const pictureContainerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "24px",
  flexWrap: "wrap",
};

const avatarStyle = {
  width: "120px",
  height: "120px",
  borderRadius: "50%",
  border: "2px solid #cbd5e1",
  background: "#f1f5f9",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
  flexShrink: 0,
};

const avatarImageStyle = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

export default Profile;
