import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "../features/auth/hooks";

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

          <form onSubmit={handleSubmit} style={styles.form}>
            {error && <div style={styles.errorMessage}>{error}</div>}

            <div style={styles.fieldGroup}>
              <label htmlFor="username" style={styles.label}>
                Username
              </label>
              <input
                id="username"
                type="text"
                placeholder="your.username"
                style={styles.input}
                disabled={isLoading}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div style={styles.fieldGroup}>
              <label htmlFor="password" style={styles.label}>
                Password
              </label>
              <div style={styles.passwordWrapper}>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  style={styles.input}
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
              style={{
                ...styles.submitButton,
                ...(isLoading && styles.submitButtonDisabled),
              }}
            >
              {isLoading ? (
                <>
                  <span style={styles.spinner} />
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

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f7f4",
    position: "relative" as const,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    overflow: "hidden",
  },

  background: {
    position: "absolute" as const,
    inset: 0,
    background:
      "radial-gradient(circle at 20% 50%, rgba(79, 172, 254, 0.1) 0%, transparent 50%)",
    pointerEvents: "none" as const,
  },

  wrapper: {
    display: "flex",
    width: "100%",
    maxWidth: "420px",
    padding: "2rem",
    position: "relative" as const,
    zIndex: 1,
    margin: "0 auto",
  },

  card: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    padding: "3rem 2.5rem",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)",
  },

  header: {
    marginBottom: "2.5rem",
    textAlign: "center" as const,
  },

  title: {
    fontSize: "32px",
    fontWeight: 600,
    margin: "0 0 0.5rem 0",
    color: "#1f2937",
  },

  subtitle: {
    fontSize: "15px",
    color: "#6b7280",
    margin: 0,
  },

  form: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "1.5rem",
  },

  errorMessage: {
    padding: "0.75rem 1rem",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    borderRadius: "8px",
    fontSize: "14px",
    marginBottom: "0.5rem",
  },

  fieldGroup: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "0.5rem",
  },

  label: {
    fontSize: "14px",
    fontWeight: 500,
    color: "#1f2937",
  },

  input: {
    width: "100%",
    padding: "0.75rem 1rem",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "14px",
    backgroundColor: "#ffffff",
    outline: "none",
    boxSizing: "border-box" as const,
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
  },

  passwordWrapper: {
    position: "relative" as const,
    display: "flex",
    alignItems: "center",
  },

  submitButton: {
    padding: "0.875rem 1.5rem",
    backgroundColor: "#4f7cfe",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    transition: "background-color 0.2s ease",
    marginTop: "0.5rem",
  },

  submitButtonDisabled: {
    opacity: 0.7,
    cursor: "not-allowed",
  },

  spinner: {
    width: "14px",
    height: "14px",
    border: "2px solid rgba(255, 255, 255, 0.3)",
    borderTopColor: "white",
    borderRadius: "50%",
    animation: "spin 0.6s linear infinite",
  },
};
