import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Shield } from "lucide-react";
import { useAdmin } from "../context/AdminContext";

export default function LoginPage() {
  const { isAuthenticated, isApiEnabled, login, loading, error } = useAdmin();
  const [email, setEmail] = useState("admin@steavkicks.shop");
  const [password, setPassword] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    await login({ email, password });
  };

  return (
    <div className="login-shell">
      <div className="login-visual">
        <p>SteavKicks Commerce</p>
        <h1>Manage your shoe store like a pro.</h1>
        <ul>
          <li>Add & edit products</li>
          <li>Track orders & revenue</li>
          <li>Upload banners & spotlight images</li>
          <li>Control stock and featured badges</li>
        </ul>
      </div>

      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-head">
          <Shield size={28} />
          <div>
            <p>Admin Access</p>
            <h2>Sign in</h2>
          </div>
        </div>

        {!isApiEnabled && (
          <div className="alert alert-error">
            API not configured. Set `VITE_API_BASE_URL` in `frontend-admin/.env`.
          </div>
        )}

        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>

        {error && <div className="alert alert-error">{error}</div>}

        <button type="submit" className="btn btn-primary btn-full" disabled={loading || !isApiEnabled}>
          {loading ? "Signing in..." : "Enter Dashboard"}
        </button>
      </form>
    </div>
  );
}
