import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NotFound() {
  const { user } = useAuth();
  const home = user?.role === "store" ? "/store/dashboard" : "/stores";

  return (
    <div className="container page">
      <div className="card empty">
        <h1 style={{ fontSize: "3rem" }}>404</h1>
        <p>We couldn't find the page you were looking for.</p>
        <Link to={home} className="btn btn-primary" style={{ marginTop: 14 }}>
          Go to {user?.role === "store" ? "dashboard" : "stores"}
        </Link>
      </div>
    </div>
  );
}
