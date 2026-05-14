import '../styles/DepartmentSectionCard.css';
import type { DepartmentEntry } from '../data/mockDepartmentEntries';

interface DepartmentSectionCardProps {
    title: string;
    icon?: string;
    children?: React.ReactNode;
    entries?: DepartmentEntry[];
    onEntryClick?: (targetUrl: string) => void;
    isEmpty?: boolean;
    emptyMessage?: string;
}

export default function DepartmentSectionCard({
    title,
    icon,
    children,
    entries,
    onEntryClick,
    isEmpty = false,
    emptyMessage = 'No items yet',
}: DepartmentSectionCardProps) {
    const hasEntries = entries && entries.length > 0;

    const handleEntryClick = (entry: DepartmentEntry) => {
        if (onEntryClick) {
            onEntryClick(entry.targetUrl);
        } else {
            window.open(entry.targetUrl, '_blank');
        }
    };

    return (
        <div className="section-card">
            <div className="section-card-header">
                {icon && <span className="section-card-icon">{icon}</span>}
                <h3 className="section-card-title">{title}</h3>
                {hasEntries && (
                    <span className="section-card-badge">{entries.length}</span>
                )}
            </div>

            <div className="section-card-content">
                {isEmpty || !hasEntries ? (
                    <div className="section-card-empty">
                        <p>{emptyMessage}</p>
                    </div>
                ) : (
                    children || (
                        <div className="section-entries-grid">
                            {entries.map((entry) => (
                                <div
                                    key={entry.id}
                                    className="section-entry-item"
                                    onClick={() => handleEntryClick(entry)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            handleEntryClick(entry);
                                        }
                                    }}
                                >
                                    {entry.logoUrl && (
                                        <div className="section-entry-logo">
                                            <img
                                                src={entry.logoUrl}
                                                alt={entry.name}
                                                title={entry.name}
                                            />
                                        </div>
                                    )}
                                    <div className="section-entry-info">
                                        <h4 className="section-entry-name">
                                            {entry.name}
                                        </h4>
                                        {entry.description && (
                                            <p className="section-entry-description">
                                                {entry.description}
                                            </p>
                                        )}
                                    </div>
                                    <div className="section-entry-arrow">→</div>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>
        </div>
    );
}
