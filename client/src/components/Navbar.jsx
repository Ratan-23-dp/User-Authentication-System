import { Link, useLocation, useNavigate } from "react-router-dom";
import { getStoredUser, isAuthenticated, logoutUser } from "../api/authApi";

function Navbar() {
  const navigate = useNavigate();
  useLocation(); // Re-render navbar when route changes (e.g. after login/logout)
  const loggedIn = isAuthenticated();
  const user = getStoredUser();

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar">
      <Link to={loggedIn ? "/dashboard" : "/login"} className="navbar-brand">
        AuthSystem
      </Link>

      <div className="navbar-actions">
        {loggedIn ? (
          <>
            {user && (
              <span className={`badge ${user.role === "admin" ? "badge-admin" : "badge-user"}`}>
                {user.role}
              </span>
            )}
            <button type="button" onClick={handleLogout} className="btn btn-outline">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">
              Login
            </Link>
            <Link to="/signup" className="nav-link nav-link-primary">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
