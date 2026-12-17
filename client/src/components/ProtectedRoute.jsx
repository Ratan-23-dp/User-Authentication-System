import { Navigate } from "react-router-dom";
import { isAuthenticated } from "../api/authApi";

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ message: "Please login to access the dashboard." }}
      />
    );
  }

  return children;
}

export default ProtectedRoute;
