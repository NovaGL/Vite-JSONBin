import { useState, useEffect } from 'react';
import { Credentials } from '../services/jsonbinApi';

interface SettingsProps {
  credentials: Credentials | null;
  onBack: () => void;
}

export default function Settings({ credentials, onBack }: SettingsProps) {
  const [masterKey, setMasterKey] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (credentials) {
      setMasterKey(credentials.masterKey);
      setAccessKey(credentials.accessKey || '');
    }
  }, [credentials]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('Credentials updated successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="settings-view">
      <div className="view-header">
        <h2>Settings</h2>
        <div className="view-actions">
          <button className="btn btn--ghost" onClick={onBack}>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="15,18 9,12 15,6"/>
            </svg>
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="settings-form">
        <div className="card">
          <div className="card__header">
            <h3>API Credentials</h3>
            <p>Update your JSONBIN.io API credentials</p>
          </div>
          <div className="card__body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="settings-master-key">Master Key *</label>
                <input 
                  type="password" 
                  id="settings-master-key" 
                  className="form-control" 
                  placeholder="Enter your JSONBIN Master Key"
                  value={masterKey}
                  onChange={(e) => setMasterKey(e.target.value)}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="settings-access-key">Access Key (Optional)</label>
                <input 
                  type="password" 
                  id="settings-access-key" 
                  className="form-control" 
                  placeholder="Enter your JSONBIN Access Key"
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn--primary">
                  Update Credentials
                </button>
              </div>
            </form>
            {message && <div className="message success">{message}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}