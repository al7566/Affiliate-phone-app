/**
 * Secure Key Manager
 * 
 * Main orchestrator for the zero-trace API key management system
 */

import { secureConsole, sanitizeError, SecureString, cleanupTempFiles } from './security';
import { auditLogger } from './audit-logger';
import { createGitHubSecretsStore, GitHubSecretsStore } from './secrets-store';
import { createGPT5Client, GPT5Client } from './gpt5-client';
import { providerRegistry } from './providers';
import { ProviderCredentials, ProviderKey } from './providers/base';

export interface FetchKeysRequest {
  provider: string;
  credentials: ProviderCredentials;
  autoStore?: boolean; // Automatically store in GitHub Secrets after fetch
}

export interface StoreKeysRequest {
  keys: Array<{
    name: string;
    value: string;
  }>;
}

export interface KeyManagerStats {
  totalFetched: number;
  totalStored: number;
  lastFetchTime?: Date;
  lastStoreTime?: Date;
  lastCleanupTime?: Date;
}

class SecureKeyManager {
  private secretsStore: GitHubSecretsStore | null;
  private gpt5Client: GPT5Client | null;
  private stats: KeyManagerStats = {
    totalFetched: 0,
    totalStored: 0,
  };
  
  constructor() {
    this.secretsStore = createGitHubSecretsStore();
    this.gpt5Client = createGPT5Client();
    
    if (!this.secretsStore) {
      secureConsole.warn('[KEY-MANAGER] GitHub Secrets storage not configured');
    }
    
    if (!this.gpt5Client) {
      secureConsole.warn('[KEY-MANAGER] GPT-5 client not configured');
    }
  }
  
  /**
   * Fetch API keys from a provider
   */
  async fetchKeys(request: FetchKeysRequest): Promise<{
    success: boolean;
    keys: ProviderKey[];
    error?: string;
  }> {
    try {
      secureConsole.log(`[KEY-MANAGER] Fetching keys from ${request.provider}`);
      
      // Get provider
      const provider = providerRegistry.get(request.provider);
      if (!provider) {
        throw new Error(`Provider not found: ${request.provider}`);
      }
      
      // Fetch keys
      const keys = await provider.fetchKeys(request.credentials);
      
      this.stats.totalFetched += keys.length;
      this.stats.lastFetchTime = new Date();
      
      // Auto-store if requested
      if (request.autoStore && this.secretsStore) {
        await this.storeKeys({
          keys: keys.map(k => ({ name: k.name, value: k.value })),
        });
      }
      
      // Wipe sensitive credentials from memory
      for (const key in request.credentials) {
        const secureStr = new SecureString(request.credentials[key]);
        secureStr.clear();
      }
      
      secureConsole.log(`[KEY-MANAGER] Successfully fetched ${keys.length} keys from ${request.provider}`);
      
      return {
        success: true,
        keys,
      };
    } catch (error) {
      const sanitized = sanitizeError(error);
      secureConsole.error('[KEY-MANAGER] Failed to fetch keys:', sanitized);
      
      return {
        success: false,
        keys: [],
        error: sanitized.message,
      };
    }
  }
  
  /**
   * Store keys in GitHub Secrets
   */
  async storeKeys(request: StoreKeysRequest): Promise<{
    success: boolean;
    stored: number;
    failed: number;
    errors: Array<{ key: string; error: string }>;
  }> {
    if (!this.secretsStore) {
      return {
        success: false,
        stored: 0,
        failed: request.keys.length,
        errors: request.keys.map(k => ({ key: k.name, error: 'GitHub Secrets not configured' })),
      };
    }
    
    const results = {
      success: true,
      stored: 0,
      failed: 0,
      errors: [] as Array<{ key: string; error: string }>,
    };
    
    for (const key of request.keys) {
      try {
        await this.secretsStore.storeSecret(key.name, key.value);
        results.stored++;
        this.stats.totalStored++;
        
        // Immediately wipe the key value from memory
        const secureStr = new SecureString(key.value);
        secureStr.clear();
      } catch (error) {
        const sanitized = sanitizeError(error);
        results.failed++;
        results.errors.push({
          key: key.name,
          error: sanitized.message,
        });
        secureConsole.error(`[KEY-MANAGER] Failed to store key ${key.name}:`, sanitized);
      }
    }
    
    this.stats.lastStoreTime = new Date();
    
    if (results.failed > 0) {
      results.success = false;
    }
    
    secureConsole.log(`[KEY-MANAGER] Stored ${results.stored}/${request.keys.length} keys in GitHub Secrets`);
    
    return results;
  }
  
  /**
   * Get audit log
   */
  getAuditLog(limit: number = 100) {
    return auditLogger.getEntries(limit);
  }
  
  /**
   * Get audit statistics
   */
  getAuditStats() {
    return auditLogger.getStats();
  }
  
  /**
   * Clean up all traces (logs, temp files, etc.)
   */
  async cleanupTraces(): Promise<void> {
    try {
      secureConsole.log('[KEY-MANAGER] Cleaning up traces...');
      
      // Clean up temporary files
      await cleanupTempFiles('key-manager');
      await cleanupTempFiles('api-key');
      await cleanupTempFiles('secret');
      
      // Clean up old audit entries (keep last 30 days)
      auditLogger.cleanup(30);
      
      this.stats.lastCleanupTime = new Date();
      
      secureConsole.log('[KEY-MANAGER] Trace cleanup completed');
      
      auditLogger.log({
        action: 'cleanup',
        keyName: 'all_traces',
        status: 'success',
        details: 'Manual trace cleanup triggered',
      });
    } catch (error) {
      const sanitized = sanitizeError(error);
      secureConsole.error('[KEY-MANAGER] Trace cleanup failed:', sanitized);
      
      auditLogger.log({
        action: 'cleanup',
        keyName: 'all_traces',
        status: 'failure',
        error: sanitized.message,
      });
      
      throw sanitized;
    }
  }
  
  /**
   * List all available providers
   */
  listProviders() {
    return providerRegistry.list();
  }
  
  /**
   * Get provider info
   */
  getProviderInfo(providerId: string) {
    return providerRegistry.getInfo(providerId);
  }
  
  /**
   * Get GitHub Secrets storage status
   */
  async getSecretsStatus(): Promise<{
    configured: boolean;
    secretCount?: number;
    secrets?: Array<{ name: string; updatedAt: Date }>;
    error?: string;
  }> {
    if (!this.secretsStore) {
      return {
        configured: false,
        error: 'GitHub Secrets not configured',
      };
    }
    
    try {
      const secrets = await this.secretsStore.listSecrets();
      
      return {
        configured: true,
        secretCount: secrets.length,
        secrets: secrets.map(s => ({
          name: s.name,
          updatedAt: s.updatedAt,
        })),
      };
    } catch (error) {
      const sanitized = sanitizeError(error);
      return {
        configured: true,
        error: sanitized.message,
      };
    }
  }
  
  /**
   * Get manager statistics
   */
  getStats(): KeyManagerStats {
    return { ...this.stats };
  }
}

// Singleton instance
export const keyManager = new SecureKeyManager();
