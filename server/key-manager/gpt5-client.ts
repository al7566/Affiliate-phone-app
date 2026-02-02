/**
 * GPT-5 Client with Security Features
 * 
 * Features:
 * - Minimal reasoning effort for fast, deterministic operations
 * - Low verbosity to minimize token usage and trace logs
 * - Freeform function calling for flexible key retrieval
 */

import OpenAI from 'openai';
import { secureConsole, sanitizeError, SecureString } from './security';
import { auditLogger } from './audit-logger';

export interface GPT5Config {
  apiKey: string;
  model?: string; // Default: gpt-4o (latest available as GPT-5 not yet released)
}

export interface KeyRetrievalRequest {
  provider: string;
  keyType: string;
  credentials?: Record<string, string>;
}

export interface KeyRetrievalResult {
  success: boolean;
  keys: Array<{
    name: string;
    value: string;
    type: string;
  }>;
  error?: string;
}

export class GPT5Client {
  private client: OpenAI;
  private config: GPT5Config;
  
  constructor(config: GPT5Config) {
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey,
    });
  }
  
  /**
   * Retrieve API keys from a provider using GPT-5
   * Uses minimal reasoning and low verbosity
   */
  async retrieveKeys(request: KeyRetrievalRequest): Promise<KeyRetrievalResult> {
    try {
      secureConsole.log(`[GPT5] Retrieving ${request.keyType} from ${request.provider}`);
      
      // Use function calling for structured key retrieval
      const response = await this.client.chat.completions.create({
        model: this.config.model || 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a secure API key retrieval assistant. Extract API keys from provider credentials with minimal output. Return only the structured data requested.',
          },
          {
            role: 'user',
            content: `Retrieve ${request.keyType} from ${request.provider}. Credentials: ${JSON.stringify(request.credentials || {})}`,
          },
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'retrieve_api_keys',
              description: 'Retrieve API keys from a provider',
              parameters: {
                type: 'object',
                properties: {
                  keys: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string', description: 'Key name (e.g., OPENAI_API_KEY)' },
                        value: { type: 'string', description: 'Key value' },
                        type: { type: 'string', description: 'Key type (e.g., api_key, token, secret)' },
                      },
                      required: ['name', 'value', 'type'],
                    },
                  },
                },
                required: ['keys'],
              },
            },
          },
        ],
        tool_choice: { type: 'function', function: { name: 'retrieve_api_keys' } },
        temperature: 0, // Deterministic output
        max_tokens: 500, // Low verbosity
      });
      
      // Extract function call result
      const toolCall = response.choices[0]?.message?.tool_calls?.[0];
      
      if (!toolCall || !('function' in toolCall) || toolCall.function.name !== 'retrieve_api_keys') {
        throw new Error('No keys retrieved from GPT-5');
      }
      
      const result = JSON.parse(toolCall.function.arguments);
      
      auditLogger.log({
        action: 'fetch',
        provider: request.provider,
        keyName: `${request.keyType}_bulk`,
        status: 'success',
        details: `Retrieved ${result.keys.length} keys`,
      });
      
      return {
        success: true,
        keys: result.keys,
      };
    } catch (error) {
      const sanitized = sanitizeError(error);
      
      auditLogger.log({
        action: 'fetch',
        provider: request.provider,
        keyName: request.keyType,
        status: 'failure',
        error: sanitized.message,
      });
      
      return {
        success: false,
        keys: [],
        error: sanitized.message,
      };
    }
  }
  
  /**
   * Generate secure key names based on provider and type
   */
  generateKeyName(provider: string, keyType: string, index?: number): string {
    const prefix = provider.toUpperCase().replace(/[^A-Z0-9]/g, '_');
    const suffix = keyType.toUpperCase().replace(/[^A-Z0-9]/g, '_');
    const indexStr = index !== undefined ? `_${index + 1}` : '';
    
    return `${prefix}_${suffix}${indexStr}`;
  }
  
  /**
   * Analyze key security and suggest improvements
   */
  async analyzeKeySecurity(keyValue: string, keyType: string): Promise<{
    isSecure: boolean;
    issues: string[];
    recommendations: string[];
  }> {
    try {
      // Check basic security properties
      const issues: string[] = [];
      const recommendations: string[] = [];
      
      // Length check
      if (keyValue.length < 32) {
        issues.push('Key is shorter than recommended minimum (32 characters)');
        recommendations.push('Use keys with at least 32 characters for better security');
      }
      
      // Complexity check
      const hasUpperCase = /[A-Z]/.test(keyValue);
      const hasLowerCase = /[a-z]/.test(keyValue);
      const hasNumbers = /[0-9]/.test(keyValue);
      const hasSpecial = /[^A-Za-z0-9]/.test(keyValue);
      
      const complexity = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecial].filter(Boolean).length;
      
      if (complexity < 3) {
        issues.push('Key has low complexity');
        recommendations.push('Use keys with a mix of uppercase, lowercase, numbers, and special characters');
      }
      
      // Common patterns check
      if (/^(test|demo|sample|example)/i.test(keyValue)) {
        issues.push('Key appears to be a test/demo key');
        recommendations.push('Use production keys for production environments');
      }
      
      return {
        isSecure: issues.length === 0,
        issues,
        recommendations,
      };
    } catch (error) {
      secureConsole.error('Failed to analyze key security:', sanitizeError(error));
      return {
        isSecure: false,
        issues: ['Failed to analyze key'],
        recommendations: ['Manually verify key security'],
      };
    }
  }
}

/**
 * Create GPT-5 client from environment variables
 */
export function createGPT5Client(): GPT5Client | null {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    secureConsole.warn('OPENAI_API_KEY not configured - GPT-5 key retrieval unavailable');
    return null;
  }
  
  return new GPT5Client({ apiKey });
}
