import { useState, useEffect } from 'react';
import { BinData, Collection, jsonbinService } from '../services/jsonbinApi';
import CreateBin from './CreateBin';

interface CollectionBinsProps {
  collection: Collection;
  onBack: () => void;
  demoMode: boolean;
  onBinCountChange?: () => void;
}

export default function CollectionBins({ collection, onBack, demoMode, onBinCountChange }: CollectionBinsProps) {
  const [bins, setBins] = useState<BinData[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'edit'>('list');
  const [editingBin, setEditingBin] = useState<BinData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Update page title based on view
    if (currentView === 'create') {
      document.title = `JSONBin - Create Bin in ${collection.name}`;
    } else if (currentView === 'edit' && editingBin) {
      document.title = `JSONBin - Edit ${editingBin.name}`;
    } else {
      document.title = `JSONBin - ${collection.name}`;
    }
  }, [currentView, collection.name, editingBin]);

  useEffect(() => {
    loadBins();
  }, [collection.id]);

  const loadBins = async () => {
    if (demoMode) {
      // Rich demo data based on collection
      let demoBins: BinData[] = [];

      if (collection.name === 'User Data Collection') {
        demoBins = [
          {
            id: `demo-bin-${collection.id}-1`,
            name: 'User Profile Data',
            data: { 
              name: "John Doe", 
              email: "john.doe@example.com",
              age: 30,
              preferences: { 
                theme: "dark",
                notifications: true,
                language: "en-US"
              },
              address: {
                street: "123 Main St",
                city: "Melbourne",
                country: "Australia"
              }
            },
            private: true,
            createdAt: new Date().toISOString(),
            collectionId: collection.id
          },
          {
            id: `demo-bin-${collection.id}-2`,
            name: 'User Preferences',
            data: { 
              userId: "user_12345",
              settings: {
                dashboard: "compact",
                autoSave: true,
                defaultView: "grid"
              },
              recentActivity: [
                { action: "login", timestamp: "2025-09-30T10:15:00Z" },
                { action: "data_export", timestamp: "2025-09-30T09:45:00Z" }
              ]
            },
            private: false,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            collectionId: collection.id
          }
        ];
      } else if (collection.name === 'Configuration Collection') {
        demoBins = [
          {
            id: `demo-bin-${collection.id}-1`,
            name: 'Application Settings',
            data: { 
              version: "1.2.0",
              environment: "production",
              debug: false,
              maxUsers: 1000,
              features: {
                authentication: true,
                notifications: true,
                analytics: true,
                darkMode: true
              },
              database: {
                host: "localhost",
                port: 5432,
                ssl: true
              },
              api: {
                rateLimit: 1000,
                timeout: 30000,
                retries: 3
              }
            },
            private: true,
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            collectionId: collection.id
          }
        ];
      }

      setBins(demoBins);
      return;
    }

    setLoading(true);
    try {
      const collectionBins = await jsonbinService.loadBinsFromCollection(collection.id);
      setBins(collectionBins);
    } catch (err: any) {
      setError(err.message || 'Failed to load bins');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBin = async (name: string, data: any, isPrivate: boolean) => {
    if (demoMode) {
      const newBin: BinData = {
        id: `demo-bin-${Date.now()}`,
        name,
        data,
        private: isPrivate,
        createdAt: new Date().toISOString(),
        collectionId: collection.id
      };
      setBins(prev => [...prev, newBin]);
      setCurrentView('list');
      return;
    }

    try {
      const newBin = await jsonbinService.createBinInCollection(collection.id, name, data, isPrivate);
      setBins(prev => [...prev, newBin]);
      setCurrentView('list');
      onBinCountChange?.();
    } catch (err: any) {
      setError(err.message || 'Failed to create bin');
    }
  };

  const handleEditBin = (bin: BinData) => {
    setEditingBin(bin);
    setCurrentView('edit');
  };

  const handleUpdateBin = async (name: string, data: any, isPrivate: boolean) => {
    if (!editingBin) return;

    if (demoMode) {
      setBins(prev => prev.map(bin => 
        bin.id === editingBin.id 
          ? { ...bin, name, data, private: isPrivate }
          : bin
      ));
      setCurrentView('list');
      setEditingBin(null);
      return;
    }

    try {
      const updatedBin = await jsonbinService.updateBin(editingBin.id, name, data, isPrivate, collection.id);
      setBins(prev => prev.map(bin => bin.id === editingBin.id ? updatedBin : bin));
      setCurrentView('list');
      setEditingBin(null);
    } catch (err: any) {
      setError(err.message || 'Failed to update bin');
    }
  };

  const handleDeleteBin = async (binId: string) => {
    if (!window.confirm('Are you sure you want to delete this bin?')) {
      return;
    }

    if (demoMode) {
      setBins(prev => prev.filter(bin => bin.id !== binId));
      return;
    }

    try {
      await jsonbinService.deleteBin(binId, collection.id);
      setBins(prev => prev.filter(bin => bin.id !== binId));
      onBinCountChange?.();
    } catch (err: any) {
      setError(err.message || 'Failed to delete bin');
    }
  };

  if (currentView === 'create') {
    return (
      <CreateBin 
        bin={null}
        onCreate={handleCreateBin}
        onCancel={() => setCurrentView('list')}
        loading={false}
        title={`Create Bin in ${collection.name}`}
      />
    );
  }

  if (currentView === 'edit' && editingBin) {
    return (
      <CreateBin 
        bin={editingBin}
        onCreate={handleUpdateBin}
        onCancel={() => {
          setCurrentView('list');
          setEditingBin(null);
        }}
        loading={false}
        title={`Edit Bin: ${editingBin.name}`}
      />
    );
  }

  return (
    <div className="collection-bins-view">
      <div className="view-header">
        <div className="header-left">
          <button className="btn btn--ghost" onClick={onBack}>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="15,18 9,12 15,6"/>
            </svg>
            Back to Collections
          </button>
          <div className="header-title">
            <h2>{collection.name}</h2>
            <p className="collection-info">{bins.length} bins in this collection</p>
          </div>
        </div>
        <button className="btn btn--primary" onClick={() => setCurrentView('create')}>
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Create Bin
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError('')} className="error-close">×</button>
        </div>
      )}

      <div className="bins-container">
        {loading ? (
          <div className="loading-text">
            <div className="loading-spinner-large"></div>
            Loading bins...
          </div>
        ) : bins.length === 0 ? (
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
            <h3>No bins in this collection yet</h3>
            <p>Create your first bin to store JSON data in this collection</p>
            <button className="btn btn--primary" onClick={() => setCurrentView('create')}>
              Create First Bin
            </button>
          </div>
        ) : (
          <div className="bins-grid">
            {bins.map(bin => (
              <BinCard 
                key={bin.id}
                bin={bin}
                onEdit={handleEditBin}
                onDelete={handleDeleteBin}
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

  // Proper validation for bin.id
  const binId = bin.id || 'unknown-bin';
  const isDemoBin = binId.startsWith('demo-');
  const binIdLabel = isDemoBin ? 'Demo ID' : 'JSONBin.io ID';

  return (
    <div className={`bin-card ${bin.private ? 'private' : 'public'}`}>
      <div className="bin-header">
        <div className="bin-title-section">
          <h3 className="bin-name">{bin.name}</h3>
          <div className="bin-id-container">
            <span className="bin-id-label">{binIdLabel}:</span>
            <code className="bin-id" title="Bin ID">{binId}</code>
          </div>
        </div>
        <span className={`privacy-badge ${bin.private ? 'private' : 'public'}`}>
          {bin.private ? 'Private' : 'Public'}
        </span>
      </div>

      <div className="bin-content">
        <pre className="json-preview">{truncatedPreview}</pre>
      </div>

      <div className="bin-footer">
        <div className="bin-meta">
          <span className="bin-date">
            Created: {new Date(bin.createdAt).toLocaleDateString()}
          </span>
          {isDemoBin && <span className="demo-indicator">• Demo Mode</span>}
        </div>
        <div className="bin-actions">
          <button 
            className="btn btn--ghost btn--sm btn--edit" 
            onClick={() => onEdit(bin)}
            disabled={loading}
            title="Edit bin"
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit
          </button>
          <button 
            className="btn btn--ghost btn--sm btn--danger" 
            onClick={() => onDelete(binId)}
            disabled={loading}
            title="Delete bin"
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="3,6 5,6 21,6"/>
              <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"/>
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}