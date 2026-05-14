import { useNavigate } from '@tanstack/react-router';
import { mockT2Clients } from '../data/mockT2Clients';
import '../pages/T2ReportingPage.css';

export default function T2ReportingPage() {
    const navigate = useNavigate();

    const handleAppClick = (url: string) => {
        window.open(url, '_blank');
    };

    const handleBack = () => {
        navigate({ to: '/departement' });
    };

    return (
        <div className="t2-page">
            <div className="t2-background" />

            <div className="t2-wrapper">
                {/* Header */}
                <div className="t2-header">
                    <button className="t2-back-button" onClick={handleBack}>
                        ← Back
                    </button>
                    <div className="t2-header-content">
                        <h1 className="t2-title">T2 - Traceability System</h1>
                        <p className="t2-subtitle">
                            Software local de trasabilitate pentru urmărirea produselor și
                            componentelor în producție
                        </p>
                    </div>
                </div>

                {/* Content */}
                <div className="t2-content">
                    <div className="t2-clients-container">
                        <div className="t2-clients-header">
                            <h2>Company Clients</h2>
                            <span className="t2-clients-count">
                                {mockT2Clients.length} clients
                            </span>
                        </div>

                        <div className="t2-clients-grid">
                            {mockT2Clients.map((client) => (
                                <div
                                    key={client.id}
                                    className="t2-client-card"
                                >
                                    <div className="t2-client-header">
                                        {client.imageUrl && (
                                            <img
                                                src={client.imageUrl}
                                                alt={client.name}
                                                className="t2-client-image"
                                            />
                                        )}
                                        <div className="t2-client-info">
                                            <h3 className="t2-client-name">
                                                {client.name}
                                            </h3>
                                            {client.code && (
                                                <p className="t2-client-code">
                                                    {client.code}
                                                </p>
                                            )}
                                        </div>
                                        <div className="t2-client-expand-icon">▶</div>
                                    </div>

                                    {client.description && (
                                        <p className="t2-client-description">
                                            {client.description}
                                        </p>
                                    )}

                                    <div className="t2-client-apps">
                                        <div className="t2-apps-header">
                                            <h4>Applications</h4>
                                        </div>
                                        <ul className="t2-apps-list">
                                            {client.apps.map((app) => (
                                                <li key={app.id} className="t2-app-item">
                                                    <button
                                                        className="t2-app-button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleAppClick(app.url);
                                                        }}
                                                    >
                                                        <div className="t2-app-info">
                                                            <h5 className="t2-app-name">
                                                                {app.name}
                                                            </h5>
                                                            {app.description && (
                                                                <p className="t2-app-description">
                                                                    {app.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <span className="t2-app-arrow">
                                                            →
                                                        </span>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
