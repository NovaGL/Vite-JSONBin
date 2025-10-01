import { Collection } from '../services/jsonbinApi';
import StandaloneBins from './StandaloneBins';

interface CollectionsListProps {
  collections: Collection[];
  onViewCollection: (collection: Collection) => void;
  onCreateCollection: () => void;
  onCreateStandaloneBin: () => void;
  onRefresh: () => Promise<void>;
  demoMode: boolean;
}

export default function CollectionsList({
  collections,
  onViewCollection,
  onCreateCollection,
  onCreateStandaloneBin,
  onRefresh,
  demoMode
}: CollectionsListProps) {
  return (
    <div className="collections-view">
      <div className="view-header">
        <h2>Your Collections</h2>
        <div className="view-actions">
          <button className="btn btn--ghost" onClick={onRefresh} disabled={demoMode}>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10"/>
              <polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
            Refresh
          </button>
          <button className="btn btn--primary" onClick={onCreateCollection}>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Collection
          </button>
        </div>
      </div>

      <div className="collections-container">
        {collections.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <h3>No collections yet</h3>
            <p>Create your first collection to organize your JSON bins</p>
            <button className="btn btn--primary" onClick={onCreateCollection}>
              Create Your First Collection
            </button>
          </div>
        ) : (
          <div className="collections-grid">
            {collections.map(collection => (
              <CollectionCard 
                key={collection.id}
                collection={collection}
                onView={onViewCollection}
                demoMode={demoMode}
              />
            ))}
          </div>
        )}
      </div>

      <StandaloneBins 
        onCreateStandaloneBin={onCreateStandaloneBin}
        demoMode={demoMode}
      />
    </div>
  );
}

interface CollectionCardProps {
  collection: Collection;
  onView: (collection: Collection) => void;
  demoMode: boolean;
}

function CollectionCard({ collection, onView, demoMode }: CollectionCardProps) {
  return (
    <div className="collection-card" onClick={() => onView(collection)}>
      <div className="collection-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
        </svg>
      </div>
      <div className="collection-info">
        <h3 className="collection-name">{collection.name}</h3>
        <p className="collection-meta">
          {collection.binCount || 0} bins • {new Date(collection.createdAt).toLocaleDateString()}
        </p>
        {demoMode && <span className="demo-indicator">Demo Collection</span>}
      </div>
      <div className="collection-actions">
        <svg className="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <polyline points="9,18 15,12 9,6"/>
        </svg>
      </div>
    </div>
  );
}