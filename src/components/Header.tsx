import UserBadge from './UserBadge';

interface HeaderProps {
  demoMode: boolean;
  onLogout: () => void;
  title?: string;
  onSettings?: () => void;
  onHomeClick?: () => void;
}

export default function Header({ demoMode, onLogout, title = "JSONBIN Manager", onSettings, onHomeClick }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="container">
        <div className="header-content">
          <h1
            className={onHomeClick ? "header-title-clickable" : ""}
            onClick={onHomeClick}
          >
            {title}
          </h1>
          <div className="header-actions">
            <UserBadge demoMode={demoMode} onLogout={onLogout} onSettings={onSettings} />
          </div>
        </div>
      </div>
    </header>
  );
}