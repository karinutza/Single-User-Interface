import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import './LoginPage.css';

export default function LoginPage() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await new Promise((resolve) => setTimeout(resolve, 1000)); // simulate network
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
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
                        <div className="lp-field-group">
                            <label htmlFor="email" className="lp-label">
                                Email address
                            </label>
                            <input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                className="lp-input"
                                disabled={isLoading}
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
                                'Sign in'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}