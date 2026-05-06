import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (email && password) {
        console.log('Login successful', { email, password });
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.background} />

      <div style={styles.wrapper}>
        <div style={styles.formSection}>
          <div style={styles.header}>
            <div style={styles.logo}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path
                  d="M14 2C7.37 2 2 7.37 2 14s5.37 12 12 12 12-5.37 12-12S20.63 2 14 2zm0 2c5.51 0 10 4.49 10 10s-4.49 10-10 10S4 19.51 4 14 8.49 4 14 4z"
                  fill="currentColor"
                />
                <path d="M13 8v6h6v2h-8V8h2z" fill="currentColor" />
              </svg>
            </div>
            <h1 style={styles.title}>Welcome back</h1>
            <p style={styles.subtitle}>Sign in to your account to continue</p>
          </div>

          {error && (
            <div style={styles.errorMessage}>
              <span style={styles.errorIcon}>⚠</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.fieldGroup}>
              <label htmlFor="email" style={styles.label}>
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="you@example.com"
                style={styles.input}
                disabled={isLoading}
                required
              />
            </div>

            <div style={styles.fieldGroup}>
              <div style={styles.labelRow}>
                <label htmlFor="password" style={styles.label}>
                  Password
                </label>
                <a href="/forgot-password" style={styles.forgotLink}>
                  Forgot?
                </a>
              </div>
              <div style={styles.passwordWrapper}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="••••••••"
                  style={styles.input}
                  disabled={isLoading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.toggleButton}
                  disabled={isLoading}
                >
                  {showPassword ? '👁‍🗨' : '👁'}
                </button>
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
                'Sign in'
              )}
            </button>

            <div style={styles.divider} />

            <p style={styles.signupText}>
              Don't have an account?{' '}
              <a href="/signup" style={styles.signupLink}>
                Create one
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f7f4',
    position: 'relative' as const,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    overflow: 'hidden',
  },

  background: {
    position: 'absolute' as const,
    inset: 0,
    background:
      'radial-gradient(circle at 20% 50%, rgba(79, 172, 254, 0.1) 0%, transparent 50%)',
    pointerEvents: 'none' as const,
  },

  // ✅ BIGGER CONTAINER
  wrapper: {
    display: 'flex',
    width: '100%',
    maxWidth: '700px', // increased from 400px
    padding: '2rem',
    position: 'relative' as const,
    zIndex: 1,
    margin: '0 auto',
  },

  // ✅ MORE SPACIOUS CARD
  formSection: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '4rem 5rem', // increased padding
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    animation: 'slideInLeft 0.5s ease-out',
  },

  header: {
    marginBottom: '2rem',
    textAlign: 'center' as const,
  },

  logo: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    backgroundColor: '#f0f0f0',
    borderRadius: '10px',
    marginBottom: '1rem',
    color: '#1f2937',
    margin: '0 auto 1rem',
  },

  title: {
    fontSize: '32px', // slightly bigger
    fontWeight: 600,
    margin: '0 0 0.5rem 0',
    color: '#1f2937',
  },

  subtitle: {
    fontSize: '15px',
    color: '#6b7280',
    margin: 0,
  },

  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
  },

  fieldGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },

  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  label: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#1f2937',
  },

  forgotLink: {
    fontSize: '13px',
    color: '#4f7cfe',
    textDecoration: 'none',
  },

  input: {
    width: '100%',
    padding: '12px 14px', // slightly bigger inputs
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: '#ffffff',
    outline: 'none',
    boxSizing: 'border-box' as const,
  },

  passwordWrapper: {
    position: 'relative' as const,
    display: 'flex',
    alignItems: 'center',
  },

  toggleButton: {
    position: 'absolute' as const,
    right: '12px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },

  submitButton: {
    padding: '12px 20px',
    backgroundColor: '#4f7cfe',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },

  submitButtonDisabled: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },

  spinner: {
    width: '14px',
    height: '14px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
  },

  errorMessage: {
    display: 'flex',
    gap: '0.75rem',
    padding: '12px 14px',
    backgroundColor: '#fee2e2',
    borderRadius: '8px',
    fontSize: '13px',
  },

  errorIcon: {
    fontSize: '16px',
  },

  divider: {
    height: '1px',
    backgroundColor: '#e5e7eb',
  },

  signupText: {
    fontSize: '13px',
    textAlign: 'center' as const,
  },

  signupLink: {
    color: '#4f7cfe',
    fontWeight: 600,
    textDecoration: 'none',
  },
};