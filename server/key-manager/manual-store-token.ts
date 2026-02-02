#!/usr/bin/env tsx

/**
 * Quick utility to manually store a token in GitHub Secrets
 * Usage: tsx server/key-manager/manual-store-token.ts <token_value> <secret_name>
 */

import { createGitHubSecretsStore } from './secrets-store';
import { secureConsole } from './security';

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.error('Usage: tsx server/key-manager/manual-store-token.ts <token_value> <secret_name>');
    console.error('Example: tsx server/key-manager/manual-store-token.ts "ghp_..." "RASPBERRY_TOKEN"');
    process.exit(1);
  }
  
  const [tokenValue, secretName] = args;
  
  // Validate secret name (GitHub Secrets naming rules)
  if (!/^[A-Z][A-Z0-9_]*$/.test(secretName)) {
    console.error('Error: Secret name must start with a letter and contain only uppercase letters, numbers, and underscores');
    console.error('Example: RASPBERRY_TOKEN, PI_ACCESS_TOKEN, etc.');
    process.exit(1);
  }
  
  const store = createGitHubSecretsStore();
  
  if (!store) {
    console.error('Error: GitHub Secrets not configured.');
    console.error('Please set the following environment variables:');
    console.error('  GITHUB_TOKEN - Personal Access Token with repo/secrets permissions');
    console.error('  GITHUB_OWNER - Repository owner (default: al7566)');
    console.error('  GITHUB_REPO - Repository name (default: Affiliateandsecurityapp)');
    process.exit(1);
  }
  
  try {
    secureConsole.log(`Storing secret ${secretName}...`);
    await store.storeSecret(secretName, tokenValue);
    secureConsole.log(`✅ Successfully stored ${secretName} in GitHub Secrets`);
    
    // Check if it was stored
    const exists = await store.secretExists(secretName);
    if (exists) {
      secureConsole.log(`✅ Verified: Secret ${secretName} exists in GitHub Secrets`);
    }
    
    secureConsole.log('\n⚠️  IMPORTANT: Please delete the token from any chat logs, terminal history, or comments where it was posted!');
  } catch (error) {
    console.error('Error storing secret:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
