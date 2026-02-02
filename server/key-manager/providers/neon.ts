/**
 * Neon Database Provider
 * 
 * Fetches Neon database connection strings and API keys
 */

import { BaseProvider, ProviderCredentials, ProviderKey, ProviderInfo } from './base';

export class NeonProvider extends BaseProvider {
  getInfo(): ProviderInfo {
    return {
      id: 'neon',
      name: 'Neon Database',
      description: 'Fetch Neon database connection strings and API keys',
      requiredCredentials: ['apiKey'],
      supportedKeyTypes: ['api_key', 'connection_string'],
    };
  }
  
  async fetchKeys(credentials: ProviderCredentials): Promise<ProviderKey[]> {
    if (!this.validateCredentials(credentials)) {
      throw new Error('Invalid credentials for Neon provider');
    }
    
    const keys: ProviderKey[] = [];
    
    try {
      keys.push({
        name: this.getKeyDisplayName('API_KEY'),
        value: credentials.apiKey,
        type: 'api_key',
        description: 'Neon API Key',
      });
      
      if (credentials.connectionString) {
        keys.push({
          name: this.getKeyDisplayName('DATABASE_URL'),
          value: credentials.connectionString,
          type: 'password',
          description: 'Neon Database Connection String',
        });
      }
      
      return keys;
    } catch (error) {
      throw new Error(`Failed to fetch Neon keys: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
