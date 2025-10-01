export interface Credentials {
  masterKey: string;
  accessKey?: string;
}

export async function getCredentials(): Promise<Credentials | null> {
  try {
    const stored = localStorage.getItem('jsonbin-credentials');
    if (stored) {
      console.log('💾 Loaded credentials from localStorage');
      return JSON.parse(stored);
    }
    return null;
  } catch (error) {
    console.error('❌ Error reading credentials:', error);
    return null;
  }
}

export async function saveCredentials(credentials: Credentials): Promise<boolean> {
  localStorage.setItem('jsonbin-credentials', JSON.stringify(credentials));
  console.log('💾 Saved credentials to localStorage');
  return true;
}

export async function clearCredentials(): Promise<boolean> {
  localStorage.removeItem('jsonbin-credentials');
  console.log('🗑️ Cleared credentials from localStorage');
  return true;
}
