import { useState, useEffect } from 'react';
import { BinData } from '../services/jsonbinApi';

interface CreateBinProps {
  bin: BinData | null;
  onCreate: (name: string, data: any, isPrivate: boolean) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
  title?: string;
}

export default function CreateBin({ bin, onCreate, onCancel, loading, title }: CreateBinProps) {
  const [name, setName] = useState('');
  const [jsonData, setJsonData] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [jsonError, setJsonError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (bin) {
      setName(bin.name);
      setJsonData(JSON.stringify(bin.data, null, 2));
      setIsPrivate(bin.private);
    } else {
      setName('');
      setJsonData('{\n  "example": "data"\n}');
      setIsPrivate(true);
    }
  }, [bin]);

  const validateJson = (value: string) => {
    if (!value.trim()) {
      setJsonError('JSON data is required');
      return false;
    }

    try {
      JSON.parse(value);
      setJsonError('');
      return true;
    } catch (error) {
      setJsonError('Invalid JSON format');
      return false;
    }
  };

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setJsonData(value);
    validateJson(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      return;
    }

    if (!validateJson(jsonData)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const data = JSON.parse(jsonData);
      await onCreate(name.trim(), data, isPrivate);
    } catch (error) {
      setJsonError('Failed to process JSON data');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="create-bin-view">
      <div className="view-header">
        <h2>{title || (bin ? 'Edit Bin' : 'Create New Bin')}</h2>
        <button className="btn btn--ghost" onClick={onCancel}>
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
          Cancel
        </button>
      </div>

      <div className="create-form">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bin-name" className="form-label">
                Bin Name *
              </label>
              <input 
                type="text" 
                id="bin-name"
                className="form-control" 
                placeholder="Enter bin name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading || isSubmitting}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Privacy</label>
              <div className="toggle-group">
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={isPrivate}
                    onChange={(e) => setIsPrivate(e.target.checked)}
                    disabled={loading || isSubmitting}
                  />
                  <div className="toggle-slider"></div>
                  <span className="toggle-label">Private Bin</span>
                </label>
              </div>
            </div>
          </div>

          <div className="json-editor-section">
            <div className="editor-header">
              <h3>JSON Data</h3>
            </div>
            <div className="json-editor-container">
              <textarea 
                className={`json-editor ${jsonError ? 'error' : ''}`}
                value={jsonData}
                onChange={handleJsonChange}
                disabled={loading || isSubmitting}
                placeholder="Enter your JSON data here..."
              />
              {jsonError && (
                <div className="validation-message error">{jsonError}</div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn--ghost" 
              onClick={onCancel}
              disabled={loading || isSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn--primary" 
              disabled={loading || isSubmitting || !name.trim() || !!jsonError}
            >
              {isSubmitting ? (bin ? 'Updating...' : 'Creating...') : (bin ? 'Update Bin' : 'Create Bin')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}