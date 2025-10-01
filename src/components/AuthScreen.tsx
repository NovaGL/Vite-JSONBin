import { useState } from 'react';

interface AuthScreenProps {
  onConnect: (masterKey: string, accessKey?: string) => Promise<void>;
  onDemo: () => void;
  error: string;
  loading: boolean;
}

export default function AuthScreen({ onConnect, onDemo, error, loading }: AuthScreenProps) {
  const [masterKey, setMasterKey] = useState('');
  const [accessKey, setAccessKey] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!masterKey.trim()) return;

    await onConnect(masterKey.trim(), accessKey.trim() || undefined);
  };

  return (
    <div className="auth-screen">
      <div className="auth-container">
        <div className="auth-header">
          <h1>JSONBin Manager</h1>
          <p>Connect to your JSONBin.io account or try the demo</p>
        </div>

        <div className="card">
          <div className="card__body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="master-key" className="form-label">
                  Master Key *
                </label>
                <input
                  type="password"
                  id="master-key"
                  className="form-control"
                  placeholder="Enter your JSONBin.io Master Key"
                  value={masterKey}
                  onChange={(e) => setMasterKey(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="access-key" className="form-label">
                  Access Key (Optional)
                </label>
                <input
                  type="password"
                  id="access-key"
                  className="form-control"
                  placeholder="Enter your JSONBin.io Access Key"
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                  disabled={loading}
                />
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--full-width"
                  onClick={onDemo}
                  disabled={loading}
                >
                  🎭 Try Demo Mode
                </button>
                <button
                  type="submit"
                  className="btn btn--primary btn--full-width"
                  disabled={loading || !masterKey.trim()}
                >
                  {loading ? 'Connecting...' : 'Connect to JSONBin.io'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}