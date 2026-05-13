import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "../features/auth/hooks";
import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(username, password);
      navigate({ to: "/" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="lp-container">
      <div className="lp-background" />

      <div className="lp-wrapper">
        <div className="lp-card">
          <div className="lp-header">
            <h1 className="lp-title">Welcome back</h1>
            <p className="lp-subtitle">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="lp-form">
            {error && <div className="lp-error-message">{error}</div>}

            <div className="lp-field-group">
              <label htmlFor="username" className="lp-label">
                Username
              </label>
              <input
                id="username"
                type="text"
                placeholder="your.username"
                className="lp-input"
                disabled={isLoading}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="lp-field-group">
              <label htmlFor="password" className="lp-label">
                Password
              </label>
              <div className="lp-password-wrapper">
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="lp-input"
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="lp-submit-button"
            >
              {isLoading ? (
                <>
                  <span className="lp-spinner" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}