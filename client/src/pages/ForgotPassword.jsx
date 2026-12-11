
import { useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Mail, ArrowLeft } from "lucide-react";
import API from "../api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await API.post("/auth/forgot-password", {
        email: email.trim(),
      });

      setMessage(
        response.data.message ||
        "If your email is registered, you will receive a password reset link."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <GraduationCap size={35} />
        </div>

        <h1>Forgot Password?</h1>

        <p>
          Enter your registered email address.
          We'll help you reset your password.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <div className="input-box">
            <Mail size={19} />

            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {message && (
            <p className="success-message">{message}</p>
          )}

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="signup-text">
          <Link to="/login">
            <ArrowLeft size={15} /> Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
