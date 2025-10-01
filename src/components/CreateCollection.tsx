import { useState } from 'react';
import { jsonbinService } from '../services/jsonbinApi';

interface CreateCollectionProps {
  onCancel: () => void;
  onSuccess: () => Promise<void>;
  demoMode: boolean;
}

export default function CreateCollection({ onCancel, onSuccess, demoMode }: CreateCollectionProps) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('Collection name is required');
      return;
    }

    if (demoMode) {
      console.log('🎭 Demo Mode: Collection created locally');
      onSuccess();
      return;
    }

    setLoading(true);
    setError('');

    try {
      await jsonbinService.createCollection(name.trim());
      console.log('✅ Collection created successfully');
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to create collection');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-collection-view">
      <div className="view-header">
        <h2>Create New Collection</h2>
        <button className="btn btn--ghost" onClick={onCancel}>
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
          Cancel
        </button>
      </div>

      <div className="create-collection-form">
        <div className="card">
          <div className="card__body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="collection-name" className="form-label">
                  Collection Name *
                </label>
                <input 
                  type="text" 
                  id="collection-name"
                  className="form-control" 
                  placeholder="Enter collection name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              {error && (
                <div className="error-message">{error}</div>
              )}

              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn--ghost" 
                  onClick={onCancel}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn--primary" 
                  disabled={loading || !name.trim()}
                >
                  {loading ? 'Creating...' : 'Create Collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}