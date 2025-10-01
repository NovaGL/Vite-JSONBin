// src/services/jsonbinApi.ts
export interface BinData {
  id: string;
  name: string;
  data: any;
  private: boolean;
  createdAt: string;
  collectionId?: string;
}

export interface Collection {
  id: string;
  name: string;
  createdAt: string;
  binCount?: number;
}

export interface Credentials {
  masterKey: string;
  accessKey?: string;
}

export class JSONBINService {
  private apiBaseUrl = 'https://api.jsonbin.io/v3';
  private credentials: Credentials | null = null;
  private collections: Collection[] = [];
  private collectionBins: Map<string, BinData[]> = new Map();
  private standaloneBins: BinData[] = [];

  private parseErrorMessage(errorText: string): string {
    try {
      const parsed = JSON.parse(errorText);
      return parsed.message || errorText;
    } catch {
      return errorText;
    }
  }

  setCredentials(credentials: Credentials) {
    this.credentials = credentials;
    console.log('🔑 Credentials set for JSONBIN API');
  }

  private getHeaders(collectionId?: string): Record<string, string> {
    if (!this.credentials) {
      throw new Error('No credentials set');
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Master-Key': this.credentials.masterKey
    };

    if (this.credentials.accessKey) {
      headers['X-Access-Key'] = this.credentials.accessKey;
    }

    if (collectionId) {
      headers['X-Collection-Id'] = collectionId;
    }

    return headers;
  }

  private logHeaders(headers: Record<string, string>): Record<string, string> {
    const safeHeaders: Record<string, string> = {};

    Object.entries(headers).forEach(([key, value]) => {
      if (key.includes('Key')) {
        safeHeaders[key] = '[REDACTED]';
      } else {
        safeHeaders[key] = value;
      }
    });

    return safeHeaders;
  }

  async testCredentials(credentials: Credentials): Promise<boolean> {
    try {
      console.log('🧪 Testing JSONBIN.io credentials using /v3/c endpoint...');

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Master-Key': credentials.masterKey
      };

      if (credentials.accessKey) {
        headers['X-Access-Key'] = credentials.accessKey;
      }

      const response = await fetch(`${this.apiBaseUrl}/c`, {
        method: 'GET',
        headers
      });

      const success = response.ok;
      console.log(success ? '✅ Credentials valid (/v3/c success)' : '❌ Credentials invalid (/v3/c failed)');

      if (success) {
        const result = await response.json();
        console.log('📥 Collections API Response:', result);

        // Handle JSONBin.io v3 collections response format
        let collectionsArray = [];
        if (Array.isArray(result)) {
          collectionsArray = result;
        } else {
          console.log('ℹ️ No collections found or unexpected response format');
          collectionsArray = [];
        }

        // Parse collections according to JSONBin.io v3 format
        this.collections = collectionsArray.map((collection: any, index: number) => ({
          id: collection.record || collection.id || `temp-collection-${index}`,
          name: collection.collectionMeta?.name || collection.name || `Collection ${index + 1}`,
          createdAt: collection.createdAt || new Date().toISOString(),
          binCount: 0 // Will be updated when bins are loaded
        }));

        console.log(`📂 Processed ${this.collections.length} collections:`, this.collections);
      } else {
        const errorText = await response.text();
        console.error('/v3/c API Error:', response.status, errorText);
      }

      return success;
    } catch (error) {
      console.error('❌ /v3/c credential test failed:', error);
      return false;
    }
  }

  async loadCollections(): Promise<Collection[]> {
    try {
      console.log('📂 Loading collections from /v3/c...');

      const response = await fetch(`${this.apiBaseUrl}/c`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`Failed to load collections: ${response.status}`);
      }

      const result = await response.json();
      console.log('📥 Collections Response:', result);

      // Handle JSONBin.io v3 collections response format
      let collectionsArray = [];
      if (Array.isArray(result)) {
        collectionsArray = result;
      } else {
        console.log('ℹ️ No collections found or unexpected response format');
        collectionsArray = [];
      }

      // Parse collections according to JSONBin.io v3 format
      this.collections = await Promise.all(collectionsArray.map(async (collection: any, index: number) => {
        const id = collection.record || collection.id || `temp-collection-${index}`;
        if (!id || id === 'undefined') {
          console.warn('⚠️ Collection missing ID:', collection);
        }

        // Fetch bin count for this collection
        let binCount = 0;
        try {
          if (id && !id.startsWith('temp-') && !id.startsWith('demo-')) {
            const binsResponse = await fetch(`${this.apiBaseUrl}/c/${id}/bins`, {
              method: 'GET',
              headers: this.getHeaders()
            });

            if (binsResponse.ok) {
              const binsData = await binsResponse.json();
              const binsArray = binsData.record || binsData;
              binCount = Array.isArray(binsArray) ? binsArray.length : 0;
            }
          }
        } catch (error) {
          console.warn(`Failed to get bin count for collection ${id}:`, error);
        }

        return {
          id,
          name: collection.collectionMeta?.name || collection.name || `Collection ${index + 1}`,
          createdAt: collection.createdAt || new Date().toISOString(),
          binCount
        };
      }));

      console.log(`✅ Loaded ${this.collections.length} collections with IDs:`,
        this.collections.map(c => ({ id: c.id, name: c.name, binCount: c.binCount })));

      return this.collections;
    } catch (error) {
      console.error('❌ Failed to load collections:', error);
      throw error;
    }
  }

  async loadBinsFromCollection(collectionId: string): Promise<BinData[]> {
    try {
      if (!collectionId || collectionId === 'undefined' || collectionId === '') {
        throw new Error('Invalid collection ID provided');
      }

      // Skip API call for demo/temp collections
      if (collectionId.startsWith('demo-') || collectionId.startsWith('temp-')) {
        console.log(`📥 Skipping API call for demo/temp collection: ${collectionId}`);
        return [];
      }

      console.log(`📥 Loading bins from collection: ${collectionId}`);

      const response = await fetch(`${this.apiBaseUrl}/c/${collectionId}/bins`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ API Error ${response.status}:`, errorText);
        throw new Error(this.parseErrorMessage(errorText));
      }

      const data = await response.json();
      console.log('📥 Raw bins response:', data);

      // JSONBin v3 returns bins metadata in 'record' field
      let binsMetadata = [];
      if (data.record && Array.isArray(data.record)) {
        binsMetadata = data.record;
      } else if (Array.isArray(data)) {
        binsMetadata = data;
      }

      // Fetch content for each bin
      const bins = await Promise.all(
        binsMetadata.map(async (binMeta: any) => {
          const binId = binMeta.record || binMeta.id;
          try {
            const content = await this.getBinContent(binId);
            return {
              id: binId,
              name: binMeta.snippetMeta?.name || 'Unnamed Bin',
              data: content,
              private: binMeta.private || false,
              createdAt: binMeta.createdAt,
              collectionId: collectionId
            };
          } catch (error) {
            console.error(`Failed to fetch content for bin ${binId}:`, error);
            return {
              id: binId,
              name: binMeta.snippetMeta?.name || 'Unnamed Bin',
              data: { error: 'Failed to load content' },
              private: binMeta.private || false,
              createdAt: binMeta.createdAt,
              collectionId: collectionId
            };
          }
        })
      );

      this.collectionBins.set(collectionId, bins);

      console.log(`✅ Loaded ${bins.length} bins from collection ${collectionId}`);
      return bins;
    } catch (error) {
      console.error(`❌ Failed to load bins from collection ${collectionId}:`, error);
      throw error;
    }
  }

  async createBinInCollection(collectionId: string, name: string, binData: any, isPrivate: boolean): Promise<BinData> {
    try {
      if (!collectionId || collectionId === 'undefined') {
        throw new Error('Invalid collection ID provided');
      }

      console.log(`📝 Creating bin in collection ${collectionId}:`, { name, isPrivate });

      const headers = {
        ...this.getHeaders(collectionId),
        'X-Bin-Name': name,
        'X-Bin-Private': isPrivate.toString()
      };

      console.log('📤 Request headers:', this.logHeaders(headers));

      const response = await fetch(`${this.apiBaseUrl}/b`, {
        method: 'POST',
        headers,
        body: JSON.stringify(binData)
      });

      console.log('📥 Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Create bin API error:', response.status, errorText);
        throw new Error(this.parseErrorMessage(errorText));
      }

      const result = await response.json();
      console.log('📥 API Response:', result);

      const binId = result.metadata?.id || result.id || `temp-${Date.now()}`;
      const binName = result.metadata?.name || name;

      const newBin: BinData = {
        id: binId,
        name: binName,
        data: binData,
        private: isPrivate,
        createdAt: result.metadata?.createdAt || new Date().toISOString(),
        collectionId: collectionId
      };

      const existingBins = this.collectionBins.get(collectionId) || [];
      this.collectionBins.set(collectionId, [...existingBins, newBin]);

      console.log('✅ Bin created in collection successfully:', { 
        id: binId, 
        name: binName,
        collectionId 
      });

      return newBin;
    } catch (error) {
      console.error('❌ Failed to create bin in collection:', error);
      throw error;
    }
  }

  async createCollection(name: string): Promise<Collection> {
    try {
      console.log('📁 Creating new collection:', name);

      const headers = {
        ...this.getHeaders(),
        'X-Collection-Name': name
      };

      const response = await fetch(`${this.apiBaseUrl}/c`, {
        method: 'POST',
        headers
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Create collection API error:', response.status, errorText);
        throw new Error(this.parseErrorMessage(errorText));
      }

      const result = await response.json();
      const newCollection: Collection = {
        id: result.metadata?.id || result.id || `temp-${Date.now()}`,
        name,
        createdAt: result.metadata?.createdAt || new Date().toISOString(),
        binCount: 0
      };

      this.collections.push(newCollection);
      console.log('✅ Collection created successfully:', { id: newCollection.id, name });

      return newCollection;
    } catch (error) {
      console.error('❌ Failed to create collection:', error);
      throw error;
    }
  }

  async updateBin(binId: string, name: string, binData: any, isPrivate: boolean, collectionId?: string): Promise<BinData> {
    try {
      console.log('📝 Updating bin:', { binId, name, collectionId });

      const headers = {
        ...this.getHeaders(collectionId),
        'X-Bin-Name': name,
        'X-Bin-Private': isPrivate.toString()
      };

      console.log('📤 Update headers:', this.logHeaders(headers));

      const response = await fetch(`${this.apiBaseUrl}/b/${binId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(binData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Update bin error:', response.status, errorText);
        throw new Error(this.parseErrorMessage(errorText));
      }

      const result = await response.json();
      const updatedName = result.metadata?.name || name;

      const updatedBin: BinData = {
        id: binId,
        name: updatedName,
        data: binData,
        private: isPrivate,
        createdAt: new Date().toISOString(),
        collectionId
      };

      if (collectionId) {
        const bins = this.collectionBins.get(collectionId) || [];
        const updatedBins = bins.map(bin => bin.id === binId ? updatedBin : bin);
        this.collectionBins.set(collectionId, updatedBins);
      }

      console.log('✅ Bin updated successfully:', { id: binId, name: updatedName });

      return updatedBin;
    } catch (error) {
      console.error('❌ Failed to update bin:', error);
      throw error;
    }
  }

  async deleteBin(binId: string, collectionId?: string): Promise<void> {
    try {
      console.log('🗑️ Deleting bin:', { binId, collectionId });

      const response = await fetch(`${this.apiBaseUrl}/b/${binId}`, {
        method: 'DELETE',
        headers: this.getHeaders(collectionId)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Delete bin error:', response.status, errorText);
        throw new Error(this.parseErrorMessage(errorText));
      }

      if (collectionId) {
        const bins = this.collectionBins.get(collectionId) || [];
        const filteredBins = bins.filter(bin => bin.id !== binId);
        this.collectionBins.set(collectionId, filteredBins);
      }

      console.log('✅ Bin deleted successfully:', binId);
    } catch (error) {
      console.error('❌ Failed to delete bin:', error);
      throw error;
    }
  }

  getCollections(): Collection[] {
    return this.collections;
  }

  getCachedBinsForCollection(collectionId: string): BinData[] {
    return this.collectionBins.get(collectionId) || [];
  }

  async createStandaloneBin(name: string, binData: any, isPrivate: boolean): Promise<BinData> {
    try {
      console.log('📝 Creating standalone bin:', { name, isPrivate });

      const headers = {
        ...this.getHeaders(), // No collection ID header
        'X-Bin-Name': name,
        'X-Bin-Private': isPrivate.toString()
      };

      console.log('📤 Request headers:', this.logHeaders(headers));

      const response = await fetch(`${this.apiBaseUrl}/b`, {
        method: 'POST',
        headers,
        body: JSON.stringify(binData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Create standalone bin API error:', response.status, errorText);
        throw new Error(this.parseErrorMessage(errorText));
      }

      const result = await response.json();
      console.log('📥 Standalone bin API Response:', result);

      const binId = result.metadata?.id || result.id || `temp-${Date.now()}`;
      const binName = result.metadata?.name || name;

      const newBin: BinData = {
        id: binId,
        name: binName,
        data: binData,
        private: isPrivate,
        createdAt: result.metadata?.createdAt || new Date().toISOString(),
        collectionId: undefined // No collection
      };

      // Store in memory since there's no API to list all bins
      this.standaloneBins.push(newBin);

      console.log('✅ Standalone bin created successfully:', {
        id: binId,
        name: binName
      });

      return newBin;
    } catch (error) {
      console.error('❌ Failed to create standalone bin:', error);
      throw error;
    }
  }

  getStandaloneBins(): BinData[] {
    return this.standaloneBins;
  }

  async updateStandaloneBin(binId: string, name: string, binData: any, isPrivate: boolean): Promise<BinData> {
    try {
      const updatedBin = await this.updateBin(binId, name, binData, isPrivate);

      // Update in memory
      const index = this.standaloneBins.findIndex(bin => bin.id === binId);
      if (index !== -1) {
        this.standaloneBins[index] = updatedBin;
      }

      return updatedBin;
    } catch (error) {
      console.error('❌ Failed to update standalone bin:', error);
      throw error;
    }
  }

  async deleteStandaloneBin(binId: string): Promise<void> {
    try {
      await this.deleteBin(binId);

      // Remove from memory
      this.standaloneBins = this.standaloneBins.filter(bin => bin.id !== binId);

      console.log('✅ Standalone bin removed from memory:', binId);
    } catch (error) {
      console.error('❌ Failed to delete standalone bin:', error);
      throw error;
    }
  }

  clearStandaloneBins(): void {
    this.standaloneBins = [];
    console.log('🧹 Cleared standalone bins from memory');
  }

  async getBinContent(binId: string): Promise<any> {
    try {
      console.log(`📖 Fetching content for bin: ${binId}`);

      const response = await fetch(`${this.apiBaseUrl}/b/${binId}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Failed to fetch bin content ${response.status}:`, errorText);
        throw new Error(this.parseErrorMessage(errorText));
      }

      const data = await response.json();
      console.log('📥 Bin content response:', data);

      return data.record || data;
    } catch (error) {
      console.error(`❌ Failed to fetch bin content for ${binId}:`, error);
      throw error;
    }
  }

  async fetchBinById(binId: string): Promise<BinData> {
    try {
      console.log(`🔍 Fetching bin by ID: ${binId}`);

      if (!this.credentials) {
        throw new Error('No credentials set. Please authenticate first.');
      }

      const response = await fetch(`${this.apiBaseUrl}/b/${binId}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Failed to fetch bin ${response.status}:`, errorText);

        if (response.status === 404) {
          throw new Error('Bin not found. Please check the bin ID.');
        } else if (response.status === 403) {
          throw new Error('Access denied. This bin is private or you don\'t have permission.');
        } else {
          throw new Error(this.parseErrorMessage(errorText));
        }
      }

      const data = await response.json();
      console.log('📥 Fetched bin response:', data);

      // Extract bin metadata and content
      const binData: BinData = {
        id: binId,
        name: data.metadata?.name || 'Unnamed Bin',
        data: data.record || data,
        private: data.metadata?.private || false,
        createdAt: data.metadata?.createdAt || new Date().toISOString(),
        collectionId: undefined // External bins don't belong to collections
      };

      console.log('✅ Successfully fetched bin:', { id: binId, name: binData.name });
      return binData;
    } catch (error) {
      console.error(`❌ Failed to fetch bin by ID ${binId}:`, error);
      throw error;
    }
  }
}

export const jsonbinService = new JSONBINService();