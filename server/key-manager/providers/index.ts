/**
 * Provider Registry
 * 
 * Manages all available providers
 */

import { BaseProvider } from './base';
import { OpenAIProvider } from './openai';
import { GitHubProvider } from './github';
import { AWSProvider } from './aws';
import { NeonProvider } from './neon';
import { StripeProvider } from './stripe';

export class ProviderRegistry {
  private providers: Map<string, BaseProvider> = new Map();
  
  constructor() {
    this.registerDefaultProviders();
  }
  
  private registerDefaultProviders(): void {
    this.register(new OpenAIProvider());
    this.register(new GitHubProvider());
    this.register(new AWSProvider());
    this.register(new NeonProvider());
    this.register(new StripeProvider());
  }
  
  /**
   * Register a provider
   */
  register(provider: BaseProvider): void {
    const info = provider.getInfo();
    this.providers.set(info.id, provider);
  }
  
  /**
   * Get a provider by ID
   */
  get(providerId: string): BaseProvider | undefined {
    return this.providers.get(providerId);
  }
  
  /**
   * List all available providers
   */
  list(): Array<{ id: string; name: string; description: string }> {
    return Array.from(this.providers.values()).map(provider => {
      const info = provider.getInfo();
      return {
        id: info.id,
        name: info.name,
        description: info.description,
      };
    });
  }
  
  /**
   * Get provider info
   */
  getInfo(providerId: string) {
    const provider = this.get(providerId);
    return provider?.getInfo();
  }
}

// Singleton instance
export const providerRegistry = new ProviderRegistry();
