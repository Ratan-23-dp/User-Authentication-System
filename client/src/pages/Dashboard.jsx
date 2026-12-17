import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  checkAdminAccess,
  clearAuth,
  fetchDashboard,
  logoutUser,
} from "../api/authApi";

function formatRemainingTime(ms) {
  if (!ms || ms <= 0) return "Expired";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
}

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [remainingMs, setRemainingMs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminResult, setAdminResult] = useState(null);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await fetchDashboard();
        setUser(data.user);
        setExpiresAt(data.tokenExpiresAt);
        if (data.tokenExpiresAt) {
          setRemainingMs(data.tokenExpiresAt - Date.now());
        }
      } catch (err) {
        if (err.status === 401) {
          clearAuth();
          navigate("/login", {
            replace: true,
            state: { message: err.message || "Session expired. Please login again." },
          });
          return;
        }
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [navigate]);

  // Live countdown for JWT expiration
  useEffect(() => {
    if (!expiresAt) return;

    const timer = setInterval(() => {
      const left = expiresAt - Date.now();
      if (left <= 0) {
        clearInterval(timer);
        clearAuth();
        navigate("/login", {
          replace: true,
          state: { message: "Token expired. Please login again." },
        });
      } else {
        setRemainingMs(left);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt, navigate]);

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login", { replace: true });
  };

  const handleTestAdmin = async () => {
    setCheckingAdmin(true);
    setAdminResult(null);
    try {
      const data = await checkAdminAccess();
      setAdminResult({
        allowed: true,
        message: `${data.message} Total registered users: ${data.totalUsers}`,
      });
    } catch (err) {
      if (err.status === 401) {
        clearAuth();
        navigate("/login", {
          replace: true,
          state: { message: err.message },
        });
        return;
      }
      setAdminResult({
        allowed: false,
        message: err.message,
      });
    } finally {
      setCheckingAdmin(false);
    }
  };

  if (loading) {
    return <div className="loading-screen">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Welcome, {user?.name}</h1>
          <p className="dashboard-subtitle">
            Protected dashboard verified with JWT middleware
          </p>
        </div>

        <button type="button" onClick={handleLogout} className="btn btn-danger">
          Logout
        </button>
      </div>

      <div className="card-grid">
        <div className="card">
          <h2 className="card-title">User Information</h2>
          <div className="info-row">
            <span className="info-label">Full Name</span>
            <span className="info-value">{user?.name}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Email</span>
            <span className="info-value">{user?.email}</span>
          </div>
          <div className="info-row">
            <span className="info-label">User ID</span>
            <span className="info-value">{user?.id}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Role</span>
            <span className="info-value">
              <span className={`badge ${user?.role === "admin" ? "badge-admin" : "badge-user"}`}>
                {user?.role}
              </span>
            </span>
          </div>
          <div className="info-row">
            <span className="info-label">Joined On</span>
            <span className="info-value">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}
            </span>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Session &amp; Authorization</h2>
          <div className="info-row">
            <span className="info-label">JWT Status</span>
            <span className="info-value">Active</span>
          </div>
          <div className="info-row">
            <span className="info-label">Expires In</span>
            <span className="info-value">{formatRemainingTime(remainingMs)}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Expires At</span>
            <span className="info-value">
              {expiresAt ? new Date(expiresAt).toLocaleTimeString() : "-"}
            </span>
          </div>

          <div className="auth-check-box">
            <button
              type="button"
              onClick={handleTestAdmin}
              className="btn btn-outline"
              style={{ width: "100%" }}
              disabled={checkingAdmin}
            >
              {checkingAdmin ? "Checking..." : "Test Admin Authorization Route"}
            </button>

            {adminResult && (
              <div
                className={`alert ${adminResult.allowed ? "alert-success" : "alert-error"}`}
                style={{ marginTop: "12px", marginBottom: 0 }}
              >
                {adminResult.message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
