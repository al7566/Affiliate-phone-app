/**
 * Base Provider Interface
 * 
 * All provider implementations should extend this interface
 */

export interface ProviderCredentials {
  [key: string]: string;
}

export interface ProviderKey {
  name: string;
  value: string;
  type: 'api_key' | 'token' | 'secret' | 'access_key' | 'password' | 'certificate';
  description?: string;
  expiresAt?: Date;
}

export interface ProviderInfo {
  id: string;
  name: string;
  description: string;
  requiredCredentials: string[];
  supportedKeyTypes: string[];
}

export abstract class BaseProvider {
  abstract getInfo(): ProviderInfo;
  
  /**
   * Fetch API keys from the provider
   */
  abstract fetchKeys(credentials: ProviderCredentials): Promise<ProviderKey[]>;
  
  /**
   * Validate credentials before attempting to fetch
   */
  validateCredentials(credentials: ProviderCredentials): boolean {
    const required = this.getInfo().requiredCredentials;
    return required.every(field => credentials[field] && credentials[field].trim().length > 0);
  }
  
  /**
   * Get display name for a key
   */
  protected getKeyDisplayName(baseName: string, index?: number): string {
    const info = this.getInfo();
    const prefix = info.id.toUpperCase().replace(/[^A-Z0-9]/g, '_');
    const indexStr = index !== undefined ? `_${index + 1}` : '';
    return `${prefix}_${baseName}${indexStr}`;
  }
}
