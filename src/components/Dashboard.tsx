import { BinData } from '../services/jsonbinApi';

interface DashboardProps {
  bins: BinData[];
  onEdit: (bin: BinData) => void;
  onDelete: (binId: string) => Promise<void>;
  onCreate: () => void;
  loading: boolean;
}

export default function Dashboard({ bins, onEdit, onDelete, onCreate, loading }: DashboardProps) {
  return (
    <div className="dashboard-view">
      <div className="view-header">
        <h2>Your JSON Bins</h2>
        <button className="btn btn--primary" onClick={onCreate} disabled={loading}>
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Create New Bin
        </button>
      </div>

      <div className="bins-container">
        {loading && <div className="loading-spinner">Loading...</div>}

        {!loading && bins.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10,9 9,9 8,9"/>
              </svg>
            </div>
            <h3>No bins created yet</h3>
            <p>Create your first JSON bin to get started with data storage</p>
            <button className="btn btn--primary" onClick={onCreate}>
              Create Your First Bin
            </button>
          </div>
        ) : (
          <div className="bins-grid">
            {bins.map(bin => (
              <BinCard 
                key={bin.id}
                bin={bin}
                onEdit={onEdit}
                onDelete={onDelete}
                loading={loading}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface BinCardProps {
  bin: BinData;
  onEdit: (bin: BinData) => void;
  onDelete: (binId: string) => Promise<void>;
  loading: boolean;
}

function BinCard({ bin, onEdit, onDelete, loading }: BinCardProps) {
  const preview = JSON.stringify(bin.data, null, 2);
  const truncatedPreview = preview.length > 200 ? preview.substring(0, 200) + '...' : preview;

  return (
    <div className="bin-card">
      <div className="bin-header">
        <h3>{bin.name}</h3>
        <span className={`privacy-badge ${bin.private ? 'private' : 'public'}`}>
          {bin.private ? 'Private' : 'Public'}
        </span>
      </div>

      <pre className="bin-content">{truncatedPreview}</pre>

      <div className="bin-footer">
        <span className="bin-date">
          {new Date(bin.createdAt).toLocaleDateString()}
        </span>
        <div className="bin-actions">
          <button 
            className="btn btn--ghost btn--sm" 
            onClick={() => onEdit(bin)}
            disabled={loading}
          >
            Edit
          </button>
          <button 
            className="btn btn--ghost btn--sm btn--danger" 
            onClick={() => onDelete(bin.id)}
            disabled={loading}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}