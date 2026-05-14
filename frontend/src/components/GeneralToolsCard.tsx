import React from 'react';
import '../styles/GeneralToolsCard.css';
import type { GeneralApp } from '../data/mockGeneralApps';

interface GeneralToolsCardProps {
    apps?: GeneralApp[];
    onAppClick?: (app: GeneralApp) => void;
}

export default function GeneralToolsCard({
    apps = [],
    onAppClick,
}: GeneralToolsCardProps) {
    const handleAppClick = (app: GeneralApp) => {
        if (onAppClick) {
            onAppClick(app);
        } else {
            // Default behavior: open in new tab
            window.open(app.targetUrl, '_blank');
        }
    };

    return (
        <div className="general-tools-card">
            <div className="general-tools-header">
                <h3 className="general-tools-title">General</h3>
                <p className="general-tools-subtitle">
                    Applications available to everyone
                </p>
            </div>

            <div className="general-tools-content">
                {apps.length === 0 ? (
                    <div className="general-tools-empty">
                        <p>No general applications configured yet</p>
                    </div>
                ) : (
                    <div className="general-tools-grid">
                        {apps.map((app) => (
                            <div
                                key={app.id}
                                className="general-tool-item"
                                onClick={() => handleAppClick(app)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        handleAppClick(app);
                                    }
                                }}
                            >
                                {app.logoUrl && (
                                    <div className="general-tool-icon">
                                        <img
                                            src={app.logoUrl}
                                            alt={app.name}
                                            title={app.name}
                                        />
                                    </div>
                                )}
                                <div className="general-tool-info">
                                    <h4 className="general-tool-name">{app.name}</h4>
                                    {app.description && (
                                        <p className="general-tool-description">
                                            {app.description}
                                        </p>
                                    )}
                                </div>
                                <div className="general-tool-arrow">→</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
