import { useState, useEffect } from 'react';
import { BinData, jsonbinService } from '../services/jsonbinApi';
import CreateBin from './CreateBin';

interface StandaloneBinsProps {
  demoMode: boolean;
  onCreateStandaloneBin: () => void;
}

export default function StandaloneBins({ demoMode, onCreateStandaloneBin }: StandaloneBinsProps) {
  const [bins, setBins] = useState<BinData[]>([]);
  const [currentView, setCurrentView] = useState<'list' | 'edit'>('list');
  const [editingBin, setEditingBin] = useState<BinData | null>(null);
  const [viewBinId, setViewBinId] = useState('');
  const [viewBinLoading, setViewBinLoading] = useState(false);
  const [viewBinError, setViewBinError] = useState('');

  useEffect(() => {
    const loadBins = () => {
      if (demoMode) {
        // Demo standalone bins
        setBins([
          {
            id: 'demo-standalone-1',
            name: 'API Configuration',
            data: {
              apiUrl: 'https://api.example.com',
              timeout: 30000,
              retries: 3,
              headers: {
                'User-Agent': 'MyApp/1.0',
                'Accept': 'application/json'
              }
            },
            private: true,
            createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
            collectionId: undefined
          }
        ]);
      } else {
        try {
          setBins(jsonbinService.getStandaloneBins());
        } catch (error) {
          console.error('Error loading standalone bins:', error);
          setBins([]);
        }
      }
    };

    loadBins();

    // Listen for standalone bins updates
    const handleStandaloneBinsUpdate = () => {
      if (!demoMode) {
        setBins(jsonbinService.getStandaloneBins());
      }
    };

    window.addEventListener('standalone-bins-updated', handleStandaloneBinsUpdate);

    return () => {
      window.removeEventListener('standalone-bins-updated', handleStandaloneBinsUpdate);
    };
  }, [demoMode]);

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
      const updatedBin = await jsonbinService.updateStandaloneBin(editingBin.id, name, data, isPrivate);
      setBins(prev => prev.map(bin => bin.id === editingBin.id ? updatedBin : bin));
      setCurrentView('list');
      setEditingBin(null);
    } catch (err: any) {
      console.error('Failed to update standalone bin:', err);
    }
  };

  const handleDeleteBin = async (binId: string) => {
    if (!window.confirm('Are you sure you want to delete this standalone bin?')) {
      return;
    }

    if (demoMode) {
      setBins(prev => prev.filter(bin => bin.id !== binId));
      return;
    }

    try {
      await jsonbinService.deleteStandaloneBin(binId);
      setBins(prev => prev.filter(bin => bin.id !== binId));
    } catch (err: any) {
      console.error('Failed to delete standalone bin:', err);
    }
  };

  const refreshStandaloneBins = () => {
    if (!demoMode) {
      try {
        setBins(jsonbinService.getStandaloneBins());
      } catch (error) {
        console.error('Error refreshing standalone bins:', error);
        setBins([]);
      }
    }
  };

  const handleViewBinById = async () => {
    if (!viewBinId.trim()) {
      setViewBinError('Please enter a bin ID');
      return;
    }

    setViewBinLoading(true);
    setViewBinError('');

    try {
      if (demoMode) {
        // In demo mode, simulate fetching only public bins
        const demoPublicBins = [
          {
            id: 'demo-public-1',
            name: 'Public API Configuration',
            data: {
              apiUrl: 'https://api.public-example.com',
              publicKey: 'pk_demo_12345',
              version: '2.1.0'
            },
            private: false,
            createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
            collectionId: undefined
          },
          {
            id: 'demo-public-2',
            name: 'Public Settings',
            data: {
              theme: 'light',
              language: 'en',
              timezone: 'UTC',
              features: ['notifications', 'analytics']
            },
            private: false,
            createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
            collectionId: undefined
          }
        ];

        const foundBin = demoPublicBins.find(bin => bin.id === viewBinId.trim());
        if (!foundBin) {
          throw new Error('Demo mode: Only public demo bins are available. Try "demo-public-1" or "demo-public-2".');
        }

        // Add to standalone bins if not already there
        const existingBin = bins.find(bin => bin.id === foundBin.id);
        if (!existingBin) {
          setBins(prev => [...prev, foundBin]);
        }

        console.log('✅ Demo bin loaded:', foundBin.name);
      } else {
        const fetchedBin = await jsonbinService.fetchBinById(viewBinId.trim());

        // Add to standalone bins if not already there
        const existingBin = bins.find(bin => bin.id === fetchedBin.id);
        if (!existingBin) {
          setBins(prev => [...prev, fetchedBin]);
        }

        console.log('✅ External bin loaded:', fetchedBin.name);
      }

      setViewBinId('');
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch bin';
      setViewBinError(errorMessage);
      console.error('❌ Failed to view bin by ID:', err);
    } finally {
      setViewBinLoading(false);
    }
  };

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
        title={`Edit Standalone Bin: ${editingBin.name}`}
      />
    );
  }

  return (
    <div className="standalone-bins-section">
      <div className="section-header">
        <div className="section-title">
          <h3>Standalone Bins</h3>
          <div className="memory-warning">
            <svg className="warning-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <span>Temporary Only - these bins are not persisted across sessions</span>
          </div>
        </div>
        <div className="standalone-header-actions">
          <div className="search-bar-compact">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8"/>
              <path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder={demoMode ? "Search bin ID" : "Search bin ID"}
              value={viewBinId}
              onChange={(e) => {
                setViewBinId(e.target.value);
                setViewBinError('');
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleViewBinById();
                }
              }}
              disabled={viewBinLoading}
            />
            {viewBinLoading && (
              <div className="search-loading">
                <div className="loading-spinner"></div>
              </div>
            )}
          </div>
          <button className="btn btn--secondary" onClick={onCreateStandaloneBin}>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="12" y1="11" x2="12" y2="17"/>
              <line x1="9" y1="14" x2="15" y2="14"/>
            </svg>
            Add Bin
          </button>
        </div>
      </div>

      {/* Search Error */}
      {viewBinError && (
        <div className="search-error-compact">
          {viewBinError}
        </div>
      )}

      {bins.length === 0 ? (
        <div className="empty-standalone-bins">
          <div className="empty-standalone-bins__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10,9 9,9 8,9"/>
            </svg>
          </div>
          <h3>No standalone bins yet</h3>
          <p>Create standalone bins that exist only in memory and are not associated with collections</p>
          <button className="btn btn--secondary" onClick={onCreateStandaloneBin}>
            Create Your First Standalone Bin
          </button>
        </div>
      ) : (
        <div className="standalone-bins-grid">
          {bins.map(bin => (
            <StandaloneBinCard
              key={bin.id}
              bin={bin}
              onEdit={handleEditBin}
              onDelete={handleDeleteBin}
              onRefresh={refreshStandaloneBins}
            />
          ))}
        </div>
      )}

    </div>
  );
}

interface StandaloneBinCardProps {
  bin: BinData;
  onEdit: (bin: BinData) => void;
  onDelete: (binId: string) => Promise<void>;
  onRefresh: () => void;
}

function StandaloneBinCard({ bin, onEdit, onDelete }: StandaloneBinCardProps) {
  const [binContent, setBinContent] = useState<any>(bin.data);
  const [contentLoading, setContentLoading] = useState(false);

  const loadContent = async () => {
    if (binContent !== null || bin.id.startsWith('demo-')) return;

    setContentLoading(true);
    try {
      const content = await jsonbinService.getBinContent(bin.id);
      setBinContent(content);
    } catch (error) {
      console.error('Failed to load bin content:', error);
      setBinContent({ error: 'Failed to load content' });
    } finally {
      setContentLoading(false);
    }
  };

  useEffect(() => {
    try {
      loadContent();
    } catch (error) {
      console.error('Error in loadContent useEffect:', error);
    }
  }, [bin.id]);

  const preview = contentLoading
    ? 'Loading content...'
    : binContent !== null
      ? JSON.stringify(binContent, null, 2)
      : 'No content available';

  const truncatedPreview = preview.length > 200 ? preview.substring(0, 200) + '...' : preview;

  return (
    <div className={`standalone-bin-card ${bin.private ? 'private' : 'public'}`}>
      <div className="bin-header">
        <div className="bin-title-section">
          <h4 className="bin-name">{bin.name}</h4>
          <div className="bin-id-container">
            <span className="bin-id-label">Bin ID:</span>
            <code className="bin-id" title="Bin ID">{bin.id}</code>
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
          <span className="memory-indicator">• In Memory</span>
        </div>
        <div className="bin-actions">
          <button
            className="btn btn--ghost btn--sm btn--edit"
            onClick={() => onEdit(bin)}
            title="Edit standalone bin"
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit
          </button>
          <button
            className="btn btn--ghost btn--sm btn--danger"
            onClick={() => onDelete(bin.id)}
            title="Delete standalone bin"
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