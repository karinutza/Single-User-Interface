import { useState } from 'react';
import '../styles/DepartmentToolsCard.css';
import type { DepartmentEntry } from '../data/mockDepartmentEntries';

interface DepartmentToolsCardProps {
    title: string;
    icon?: string;
    tools?: DepartmentEntry[];
    isEditMode?: boolean;
}

export default function DepartmentToolsCard({
    title,
    icon = '🔧',
    tools = [],
    isEditMode = false,
}: DepartmentToolsCardProps) {
    const [favorites, setFavorites] = useState<Set<string>>(new Set());

    const handleToolClick = (tool: DepartmentEntry) => {
        if (!isEditMode) {
            const isWeb = tool.targetUrl.startsWith('http://') || tool.targetUrl.startsWith('https://');
            if (isWeb) {
                window.open(tool.targetUrl, '_blank');
            } else {
                window.location.href = tool.targetUrl;
            }
        }
    };

    const toggleFavorite = (toolId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setFavorites((prev) => {
            const newFavorites = new Set(prev);
            if (newFavorites.has(toolId)) {
                newFavorites.delete(toolId);
            } else {
                newFavorites.add(toolId);
            }
            return newFavorites;
        });
    };

    return (
        <div className="department-tools-card">
            <div className="department-tools-header">
                <div>
                    <h3 className="department-tools-title">
                        {icon} {title}
                    </h3>
                </div>
            </div>

            <div className="department-tools-content">
                {tools.length === 0 ? (
                    <div className="department-tools-empty">
                        <p>No tools available</p>
                    </div>
                ) : (
                    <div className="department-tools-grid">
                        {tools.map((tool) => (
                            <div
                                key={tool.id}
                                className="department-tool-item"
                                onClick={() => handleToolClick(tool)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        handleToolClick(tool);
                                    }
                                }}
                            >
                                {tool.logoUrl && (
                                    <div className="department-tool-icon">
                                        <img
                                            src={tool.logoUrl}
                                            alt={tool.name}
                                            title={tool.name}
                                        />
                                        <div className="department-tool-image-overlay" />
                                    </div>
                                )}
                                <div className="department-tool-info">
                                    <div className="department-tool-header">
                                        <h4 className="department-tool-name">
                                            {tool.name}
                                        </h4>
                                        <button
                                            className="department-tool-favorite"
                                            onClick={(e) => toggleFavorite(tool.id, e)}
                                            title={favorites.has(tool.id) ? 'Remove from favorites' : 'Add to favorites'}
                                            aria-pressed={favorites.has(tool.id)}
                                        >
                                            {favorites.has(tool.id) ? '★' : '☆'}
                                        </button>
                                    </div>
                                    {tool.description && (
                                        <p className="department-tool-description">
                                            {tool.description}
                                        </p>
                                    )}
                                </div>
                                <div className="department-tool-arrow">→</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
