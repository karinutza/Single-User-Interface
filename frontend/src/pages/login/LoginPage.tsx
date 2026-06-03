import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "../../features/auth/hooks";
import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/" });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
    } catch {
      setError("Invalid email or password.");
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
              <label htmlFor="email" className="lp-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="your@email.com"
                className="lp-input"
                disabled={isLoading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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

            <button
              type="button"
              className="lp-guest-button"
              onClick={() => navigate({ to: "/" })}
            >
              Continue without account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
