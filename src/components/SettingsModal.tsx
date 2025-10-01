import { useState } from 'react';
import './SettingsModal.css';

interface SettingsModalProps {
  onClose: () => void;
  onSave: (masterKey: string, accessKey?: string) => Promise<void>;
  loading?: boolean;
}

export default function SettingsModal({ onClose, onSave, loading = false }: SettingsModalProps) {
  const [masterKey, setMasterKey] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!masterKey.trim()) {
      setError('Master Key is required');
      return;
    }

    setSaving(true);
    try {
      await onSave(masterKey.trim(), accessKey.trim() || undefined);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update credentials');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Update Credentials</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="settings-form">
          <div className="form-group">
            <label htmlFor="masterKey">
              Master Key <span className="required">*</span>
            </label>
            <input
              id="masterKey"
              type="password"
              value={masterKey}
              onChange={(e) => setMasterKey(e.target.value)}
              placeholder="Enter new Master Key"
              disabled={saving || loading}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="accessKey">Access Key (Optional)</label>
            <input
              id="accessKey"
              type="password"
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              placeholder="Enter new Access Key"
              disabled={saving || loading}
            />
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={saving || loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={saving || loading}
            >
              {saving ? 'Updating...' : 'Update Credentials'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
