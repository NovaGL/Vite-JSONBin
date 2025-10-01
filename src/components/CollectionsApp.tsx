import { useState, useEffect } from 'react';
import Header from './Header';
import CollectionsList from './CollectionsList';
import CollectionBins from './CollectionBins';
import CreateCollection from './CreateCollection';
import CreateBin from './CreateBin';
import { Collection, jsonbinService } from '../services/jsonbinApi';

interface CollectionsAppProps {
  collections: Collection[];
  demoMode: boolean;
  onLogout: () => void;
  onRefreshCollections: () => Promise<void>;
  onSettings?: () => void;
  error: string;
  onClearError: () => void;
}

export type View = 'collections' | 'collection-bins' | 'create-collection' | 'create-standalone-bin';

export default function CollectionsApp({
  collections,
  demoMode,
  onLogout,
  onRefreshCollections,
  onSettings,
  error,
  onClearError
}: CollectionsAppProps) {
  const [currentView, setCurrentView] = useState<View>('collections');
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);

  useEffect(() => {
    // Update page title based on current view
    switch (currentView) {
      case 'collections':
        document.title = 'JSONBin - Collections';
        break;
      case 'collection-bins':
        document.title = selectedCollection
          ? `JSONBin - ${selectedCollection.name}`
          : 'JSONBin - Collection';
        break;
      case 'create-collection':
        document.title = 'JSONBin - Create Collection';
        break;
      case 'create-standalone-bin':
        document.title = 'JSONBin - Create Bin';
        break;
      default:
        document.title = 'JSONBin Manager';
    }
  }, [currentView, selectedCollection]);

  const handleViewCollection = (collection: Collection) => {
    console.log('📂 Viewing collection:', { id: collection.id, name: collection.name });
    if (!collection.id || collection.id === 'undefined' || collection.id === '') {
      console.error('❌ Cannot view collection - invalid ID:', collection);
      return;
    }
    setSelectedCollection(collection);
    setCurrentView('collection-bins');
  };

  const handleBackToCollections = () => {
    setSelectedCollection(null);
    setCurrentView('collections');
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'collections':
        return (
          <CollectionsList
            collections={collections}
            onViewCollection={handleViewCollection}
            onCreateCollection={() => setCurrentView('create-collection')}
            onCreateStandaloneBin={() => setCurrentView('create-standalone-bin')}
            onRefresh={onRefreshCollections}
            demoMode={demoMode}
          />
        );
      case 'collection-bins':
        return selectedCollection ? (
          <CollectionBins
            collection={selectedCollection}
            onBack={handleBackToCollections}
            demoMode={demoMode}
            onBinCountChange={onRefreshCollections}
          />
        ) : null;
      case 'create-collection':
        return (
          <CreateCollection
            onCancel={handleBackToCollections}
            onSuccess={async () => {
              await onRefreshCollections();
              setCurrentView('collections');
            }}
            demoMode={demoMode}
          />
        );
      case 'create-standalone-bin':
        return (
          <CreateBin
            bin={null}
            onCreate={async (name, data, isPrivate) => {
              if (demoMode) {
                console.log('Demo mode: Would create standalone bin:', { name, data, isPrivate });
                setCurrentView('collections');
                return;
              }
              try {
                await jsonbinService.createStandaloneBin(name, data, isPrivate);
                setCurrentView('collections');
                // Force re-render of collections view to show new standalone bin
                window.dispatchEvent(new Event('standalone-bins-updated'));
              } catch (err: any) {
                console.error('Failed to create standalone bin:', err);
              }
            }}
            onCancel={handleBackToCollections}
            loading={false}
            title="Create Standalone Bin"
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
        onLogout={onLogout}
        title="JSONBin Manager"
        onSettings={!demoMode ? onSettings : undefined}
        onHomeClick={handleBackToCollections}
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