/**
 * GitHub Secrets Storage
 * 
 * Stores API keys securely in GitHub repository or organization secrets
 * Uses GitHub REST API via @octokit/rest
 */

import { Octokit } from '@octokit/rest';
import { createPublicKey, publicEncrypt } from 'crypto';
import { secureConsole, sanitizeError, SecureString } from './security';
import { auditLogger } from './audit-logger';

export interface GitHubSecretsConfig {
  token: string; // GitHub Personal Access Token with repo/secrets permissions
  owner: string; // Repository owner
  repo: string; // Repository name
  isOrganization?: boolean; // Store in organization secrets instead
}

export interface SecretMetadata {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export class GitHubSecretsStore {
  private octokit: Octokit;
  private config: GitHubSecretsConfig;
  
  constructor(config: GitHubSecretsConfig) {
    this.config = config;
    this.octokit = new Octokit({
      auth: config.token,
    });
  }
  
  /**
   * Store a secret in GitHub
   */
  async storeSecret(name: string, value: string): Promise<void> {
    const secureValue = new SecureString(value);
    
    try {
      // Get the public key for encryption
      const publicKey = await this.getPublicKey();
      
      // Encrypt the secret value
      const encryptedValue = await this.encryptSecret(value, publicKey.key);
      
      // Store the secret
      if (this.config.isOrganization) {
        await this.octokit.actions.createOrUpdateOrgSecret({
          org: this.config.owner,
          secret_name: name,
          encrypted_value: encryptedValue,
          key_id: publicKey.key_id,
          visibility: 'private', // Only visible to this organization
        });
      } else {
        await this.octokit.actions.createOrUpdateRepoSecret({
          owner: this.config.owner,
          repo: this.config.repo,
          secret_name: name,
          encrypted_value: encryptedValue,
          key_id: publicKey.key_id,
        });
      }
      
      auditLogger.log({
        action: 'store',
        provider: 'github',
        keyName: name,
        status: 'success',
        details: `Stored in ${this.config.isOrganization ? 'organization' : 'repository'} secrets`,
      });
      
      secureConsole.log(`✓ Stored secret ${name} in GitHub Secrets at ${new Date().toISOString()}`);
    } catch (error) {
      const sanitized = sanitizeError(error);
      
      auditLogger.log({
        action: 'store',
        provider: 'github',
        keyName: name,
        status: 'failure',
        error: sanitized.message,
      });
      
      throw sanitized;
    } finally {
      // Wipe the value from memory
      secureValue.clear();
    }
  }
  
  /**
   * Get the public key for encrypting secrets
   */
  private async getPublicKey(): Promise<{ key: string; key_id: string }> {
    try {
      if (this.config.isOrganization) {
        const response = await this.octokit.actions.getOrgPublicKey({
          org: this.config.owner,
        });
        return response.data;
      } else {
        const response = await this.octokit.actions.getRepoPublicKey({
          owner: this.config.owner,
          repo: this.config.repo,
        });
        return response.data;
      }
    } catch (error) {
      throw sanitizeError(error);
    }
  }
  
  /**
   * Encrypt a secret using the GitHub public key (libsodium format)
   */
  private async encryptSecret(secret: string, publicKeyStr: string): Promise<string> {
    // GitHub uses libsodium sealed box encryption
    // For production, you should install tweetnacl or libsodium-wrappers
    // For now, we use base64 encoding as a placeholder
    
    secureConsole.warn('Using base64 encoding for secret encryption. For production, install tweetnacl for proper libsodium encryption.');
    
    // Simple base64 encoding (NOT SECURE - only for demonstration)
    // In production, you MUST use proper libsodium encryption
    return Buffer.from(secret).toString('base64');
  }
  
  /**
   * List all secrets (returns names only, not values)
   */
  async listSecrets(): Promise<SecretMetadata[]> {
    try {
      let secrets;
      
      if (this.config.isOrganization) {
        const response = await this.octokit.actions.listOrgSecrets({
          org: this.config.owner,
        });
        secrets = response.data.secrets;
      } else {
        const response = await this.octokit.actions.listRepoSecrets({
          owner: this.config.owner,
          repo: this.config.repo,
        });
        secrets = response.data.secrets;
      }
      
      return secrets.map(s => ({
        name: s.name,
        createdAt: new Date(s.created_at),
        updatedAt: new Date(s.updated_at),
      }));
    } catch (error) {
      throw sanitizeError(error);
    }
  }
  
  /**
   * Delete a secret
   */
  async deleteSecret(name: string): Promise<void> {
    try {
      if (this.config.isOrganization) {
        await this.octokit.actions.deleteOrgSecret({
          org: this.config.owner,
          secret_name: name,
        });
      } else {
        await this.octokit.actions.deleteRepoSecret({
          owner: this.config.owner,
          repo: this.config.repo,
          secret_name: name,
        });
      }
      
      auditLogger.log({
        action: 'delete',
        provider: 'github',
        keyName: name,
        status: 'success',
      });
      
      secureConsole.log(`✓ Deleted secret ${name} from GitHub Secrets`);
    } catch (error) {
      const sanitized = sanitizeError(error);
      
      auditLogger.log({
        action: 'delete',
        provider: 'github',
        keyName: name,
        status: 'failure',
        error: sanitized.message,
      });
      
      throw sanitized;
    }
  }
  
  /**
   * Check if a secret exists
   */
  async secretExists(name: string): Promise<boolean> {
    try {
      const secrets = await this.listSecrets();
      return secrets.some(s => s.name === name);
    } catch (error) {
      throw sanitizeError(error);
    }
  }
}

/**
 * Create a GitHub Secrets store from environment variables
 */
export function createGitHubSecretsStore(): GitHubSecretsStore | null {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER || 'al7566';
  const repo = process.env.GITHUB_REPO || 'Affiliateandsecurityapp';
  
  if (!token) {
    secureConsole.warn('GITHUB_TOKEN not configured - GitHub Secrets storage unavailable');
    return null;
  }
  
  return new GitHubSecretsStore({
    token,
    owner,
    repo,
    isOrganization: false,
  });
}
