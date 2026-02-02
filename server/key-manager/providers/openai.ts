/**
 * OpenAI Provider
 * 
 * Fetches API keys and organization IDs from OpenAI
 */

import { BaseProvider, ProviderCredentials, ProviderKey, ProviderInfo } from './base';
import OpenAI from 'openai';

export class OpenAIProvider extends BaseProvider {
  getInfo(): ProviderInfo {
    return {
      id: 'openai',
      name: 'OpenAI',
      description: 'Fetch API keys and organization IDs from OpenAI',
      requiredCredentials: ['apiKey'],
      supportedKeyTypes: ['api_key', 'organization_id'],
    };
  }
  
  async fetchKeys(credentials: ProviderCredentials): Promise<ProviderKey[]> {
    if (!this.validateCredentials(credentials)) {
      throw new Error('Invalid credentials for OpenAI provider');
    }
    
    const keys: ProviderKey[] = [];
    
    try {
      // The API key itself
      keys.push({
        name: this.getKeyDisplayName('API_KEY'),
        value: credentials.apiKey,
        type: 'api_key',
        description: 'OpenAI API Key',
      });
      
      // Try to fetch organization ID if possible
      try {
        const client = new OpenAI({ apiKey: credentials.apiKey });
        // Note: OpenAI doesn't provide an API to list org IDs directly
        // This would require the user to provide it manually
        // For demonstration, we'll mark this as requiring manual input
        if (credentials.organizationId) {
          keys.push({
            name: this.getKeyDisplayName('ORG_ID'),
            value: credentials.organizationId,
            type: 'api_key',
            description: 'OpenAI Organization ID',
          });
        }
      } catch (error) {
        // Couldn't fetch org ID, skip it
      }
      
      return keys;
    } catch (error) {
      throw new Error(`Failed to fetch OpenAI keys: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
