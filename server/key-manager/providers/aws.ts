/**
 * AWS Provider
 * 
 * Fetches AWS Access Key ID and Secret Access Key
 */

import { BaseProvider, ProviderCredentials, ProviderKey, ProviderInfo } from './base';

export class AWSProvider extends BaseProvider {
  getInfo(): ProviderInfo {
    return {
      id: 'aws',
      name: 'Amazon Web Services',
      description: 'Fetch AWS Access Key ID and Secret Access Key',
      requiredCredentials: ['accessKeyId', 'secretAccessKey'],
      supportedKeyTypes: ['access_key', 'secret'],
    };
  }
  
  async fetchKeys(credentials: ProviderCredentials): Promise<ProviderKey[]> {
    if (!this.validateCredentials(credentials)) {
      throw new Error('Invalid credentials for AWS provider');
    }
    
    const keys: ProviderKey[] = [];
    
    try {
      keys.push({
        name: this.getKeyDisplayName('ACCESS_KEY_ID'),
        value: credentials.accessKeyId,
        type: 'access_key',
        description: 'AWS Access Key ID',
      });
      
      keys.push({
        name: this.getKeyDisplayName('SECRET_ACCESS_KEY'),
        value: credentials.secretAccessKey,
        type: 'secret',
        description: 'AWS Secret Access Key',
      });
      
      if (credentials.sessionToken) {
        keys.push({
          name: this.getKeyDisplayName('SESSION_TOKEN'),
          value: credentials.sessionToken,
          type: 'token',
          description: 'AWS Session Token',
        });
      }
      
      if (credentials.region) {
        keys.push({
          name: this.getKeyDisplayName('REGION'),
          value: credentials.region,
          type: 'api_key',
          description: 'AWS Region',
        });
      }
      
      return keys;
    } catch (error) {
      throw new Error(`Failed to fetch AWS keys: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
