/**
 * Stripe Provider
 * 
 * Fetches Stripe API keys (test and live)
 */

import { BaseProvider, ProviderCredentials, ProviderKey, ProviderInfo } from './base';

export class StripeProvider extends BaseProvider {
  getInfo(): ProviderInfo {
    return {
      id: 'stripe',
      name: 'Stripe',
      description: 'Fetch Stripe API keys (test and live)',
      requiredCredentials: ['apiKey'],
      supportedKeyTypes: ['api_key', 'publishable_key', 'webhook_secret'],
    };
  }
  
  async fetchKeys(credentials: ProviderCredentials): Promise<ProviderKey[]> {
    if (!this.validateCredentials(credentials)) {
      throw new Error('Invalid credentials for Stripe provider');
    }
    
    const keys: ProviderKey[] = [];
    
    try {
      const isTestKey = credentials.apiKey.startsWith('sk_test_');
      const isLiveKey = credentials.apiKey.startsWith('sk_live_');
      
      const keyType = isTestKey ? 'TEST' : isLiveKey ? 'LIVE' : 'UNKNOWN';
      
      keys.push({
        name: this.getKeyDisplayName(`SECRET_KEY_${keyType}`),
        value: credentials.apiKey,
        type: 'secret',
        description: `Stripe ${keyType} Secret Key`,
      });
      
      if (credentials.publishableKey) {
        keys.push({
          name: this.getKeyDisplayName(`PUBLISHABLE_KEY_${keyType}`),
          value: credentials.publishableKey,
          type: 'api_key',
          description: `Stripe ${keyType} Publishable Key`,
        });
      }
      
      if (credentials.webhookSecret) {
        keys.push({
          name: this.getKeyDisplayName('WEBHOOK_SECRET'),
          value: credentials.webhookSecret,
          type: 'secret',
          description: 'Stripe Webhook Secret',
        });
      }
      
      return keys;
    } catch (error) {
      throw new Error(`Failed to fetch Stripe keys: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
