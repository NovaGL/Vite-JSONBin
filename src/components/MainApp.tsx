import { useState } from 'react';
import Header from './Header';
import Navigation from './Navigation';
import Dashboard from './Dashboard';
import CreateBin from './CreateBin';
import Settings from './Settings';
import { BinData, Credentials } from '../services/jsonbinApi';

interface MainAppProps {
  bins: BinData[];
  demoMode: boolean;
  credentials: Credentials | null;
  onLogout: () => void;
  onCreateBin: (name: string, data: any, isPrivate: boolean) => Promise<void>;
  onUpdateBin: (binId: string, name: string, data: any, isPrivate: boolean) => Promise<void>;
  onDeleteBin: (binId: string) => Promise<void>;
  error: string;
  onClearError: () => void;
}

export type View = 'dashboard' | 'create' | 'settings';

export default function MainApp({ 
  bins, 
  demoMode, 
  credentials, 
  onLogout, 
  onCreateBin,
  onUpdateBin,
  onDeleteBin,
  error,
  onClearError
}: MainAppProps) {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [editingBin, setEditingBin] = useState<BinData | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCreate = async (name: string, data: any, isPrivate: boolean) => {
    setLoading(true);
    try {
      if (editingBin) {
        await onUpdateBin(editingBin.id, name, data, isPrivate);
      } else {
        await onCreateBin(name, data, isPrivate);
      }
      setCurrentView('dashboard');
      setEditingBin(null);
    } catch (err) {
      console.error('Operation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (bin: BinData) => {
    setEditingBin(bin);
    setCurrentView('create');
  };

  const handleDelete = async (binId: string) => {
    setLoading(true);
    try {
      await onDeleteBin(binId);
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            bins={bins}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onCreate={() => setCurrentView('create')}
            loading={loading}
          />
        );
      case 'create':
        return (
          <CreateBin 
            bin={editingBin}
            onCreate={handleCreate}
            onCancel={() => {
              setCurrentView('dashboard');
              setEditingBin(null);
            }}
            loading={loading}
          />
        );
      case 'settings':
        return (
          <Settings 
            credentials={credentials}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="main-screen">
      <Header 
        demoMode={demoMode}
        onSettings={() => setCurrentView('settings')}
        onLogout={onLogout}
      />
      <Navigation 
        currentView={currentView}
        onViewChange={setCurrentView}
      />

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={onClearError} className="error-close">×</button>
        </div>
      )}

      <main className="main-content">
        <div className="container">
          {renderCurrentView()}
        </div>
      </main>
    </div>
  );
}