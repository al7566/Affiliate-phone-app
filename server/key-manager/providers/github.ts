/**
 * GitHub Provider
 * 
 * Fetches Personal Access Tokens and OAuth tokens from GitHub
 */

import { BaseProvider, ProviderCredentials, ProviderKey, ProviderInfo } from './base';

export class GitHubProvider extends BaseProvider {
  getInfo(): ProviderInfo {
    return {
      id: 'github',
      name: 'GitHub',
      description: 'Fetch Personal Access Tokens and OAuth tokens from GitHub',
      requiredCredentials: ['token'],
      supportedKeyTypes: ['personal_access_token', 'oauth_token'],
    };
  }
  
  async fetchKeys(credentials: ProviderCredentials): Promise<ProviderKey[]> {
    if (!this.validateCredentials(credentials)) {
      throw new Error('Invalid credentials for GitHub provider');
    }
    
    const keys: ProviderKey[] = [];
    
    try {
      // The token itself
      const tokenType = credentials.token.startsWith('ghp_') 
        ? 'personal_access_token' 
        : credentials.token.startsWith('gho_')
        ? 'oauth_token'
        : 'token';
      
      keys.push({
        name: this.getKeyDisplayName('TOKEN'),
        value: credentials.token,
        type: 'token',
        description: `GitHub ${tokenType.replace(/_/g, ' ').toUpperCase()}`,
      });
      
      return keys;
    } catch (error) {
      throw new Error(`Failed to fetch GitHub keys: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
