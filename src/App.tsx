import { useState, useEffect } from 'react';
import AuthScreen from './components/AuthScreen';
import CollectionsApp from './components/CollectionsApp';
import SettingsModal from './components/SettingsModal';
import { jsonbinService, Collection, Credentials } from './services/jsonbinApi';
import * as credentialService from './services/credentialService';

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Load saved credentials on startup
  useEffect(() => {
    const loadCredentials = async () => {
      const savedDemoMode = localStorage.getItem('jsonbin-demo-mode') === 'true';

      if (savedDemoMode) {
        handleDemo();
        return;
      }

      // Try to load credentials from localStorage
      const creds = await credentialService.getCredentials();
      if (creds && creds.masterKey) {
        handleAutoLogin(creds);
      }
    };

    loadCredentials();
  }, []);

  const handleAutoLogin = async (creds: Credentials) => {
    setLoading(true);
    try {
      console.log('🔄 Auto-login attempt with saved credentials...');
      const isValid = await jsonbinService.testCredentials(creds);
      if (isValid) {
        jsonbinService.setCredentials(creds);
        setAuthenticated(true);
        try {
          const userCollections = await jsonbinService.loadCollections();
          setCollections(userCollections);
          console.log('✅ Auto-login successful');
        } catch (err: any) {
          console.error('⚠️ Failed to load collections during auto-login:', err);
        }
      } else {
        console.log('❌ Auto-login failed - clearing saved credentials');
        await credentialService.clearCredentials();
      }
    } catch (error) {
      console.error('Auto-login error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (masterKey: string, accessKey?: string) => {
    setLoading(true);
    setError('');

    try {
      console.log('🔐 Attempting authentication with Master Key...');
      const creds = { masterKey, accessKey };

      const isValid = await jsonbinService.testCredentials(creds);

      if (!isValid) {
        throw new Error('Invalid credentials - check your Master Key');
      }

      jsonbinService.setCredentials(creds);
      setAuthenticated(true);
      setDemoMode(false);

      // Save credentials
      await credentialService.saveCredentials(creds);
      localStorage.removeItem('jsonbin-demo-mode');

      console.log('✅ Authentication successful - Collections Mode activated');

      // Load collections from API service
      try {
        const userCollections = await jsonbinService.loadCollections();
        setCollections(userCollections);
      } catch (err: any) {
        console.error('⚠️ Failed to load collections after authentication:', err);
        setError('Failed to load collections after authentication');
      }

    } catch (err: any) {
      const errorMessage = err.message || 'Authentication failed. Please check your Master Key.';
      setError(errorMessage);
      console.error('❌ Authentication failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    console.log('🎭 Entering Demo Mode...');
    setDemoMode(true);
    setAuthenticated(true);

    // Save demo mode
    localStorage.setItem('jsonbin-demo-mode', 'true');

    // Load demo collections with realistic sample data
    setCollections([
      {
        id: 'demo-collection-1',
        name: 'User Data Collection',
        createdAt: new Date().toISOString(),
        binCount: 2
      },
      {
        id: 'demo-collection-2', 
        name: 'Configuration Collection',
        createdAt: new Date().toISOString(),
        binCount: 1
      }
    ]);

    console.log('✅ Demo Mode activated with sample collections');
  };

  const handleLogout = async () => {
    console.log('👋 Logging out...');
    setAuthenticated(false);
    setDemoMode(false);
    setCollections([]);
    setError('');

    // Clear in-memory standalone bins
    jsonbinService.clearStandaloneBins();

    // Clear credentials
    await credentialService.clearCredentials();
    localStorage.removeItem('jsonbin-demo-mode');
  };

  const refreshCollections = async () => {
    if (demoMode) return;

    try {
      const updated = await jsonbinService.loadCollections();
      setCollections(updated);
    } catch (err: any) {
      setError('Failed to refresh collections');
    }
  };

  const handleUpdateCredentials = async (masterKey: string, accessKey?: string) => {
    const creds = { masterKey, accessKey };

    console.log('🔄 Updating credentials...');

    // Validate credentials first
    const isValid = await jsonbinService.testCredentials(creds);
    if (!isValid) {
      throw new Error('Invalid credentials - check your Master Key');
    }

    console.log('✅ New credentials validated');

    // Update in-memory credentials
    jsonbinService.setCredentials(creds);

    // Save credentials
    await credentialService.saveCredentials(creds);

    // Refresh collections with new credentials
    console.log('🔄 Refreshing collections with new credentials...');
    await refreshCollections();
    console.log('✅ Credentials updated successfully!');
  };

  if (!authenticated) {
    return (
      <AuthScreen 
        onConnect={handleConnect}
        onDemo={handleDemo}
        error={error}
        loading={loading}
      />
    );
  }

  return (
    <>
      <CollectionsApp
        collections={collections}
        demoMode={demoMode}
        onLogout={handleLogout}
        onRefreshCollections={refreshCollections}
        onSettings={() => setShowSettings(true)}
        error={error}
        onClearError={() => setError('')}
      />
      {showSettings && !demoMode && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onSave={handleUpdateCredentials}
        />
      )}
    </>
  );
}