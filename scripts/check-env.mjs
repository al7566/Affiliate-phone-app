#!/usr/bin/env node

// Environment Variable Checker
// Validates that required environment variables are set

const REQUIRED = ['DATABASE_URL', 'ENCRYPTION_SECRET'];
const RECOMMENDED = ['NODE_ENV'];
const OPTIONAL = ['AYRSHARE_API_KEY', 'AYRSHARE_PROFILE_KEY', 'CLICKBANK_SECRET_KEY', 'PORT'];

let errors = 0;
let warnings = 0;

console.log('🔍 Environment Variable Check');
console.log('============================\n');

// Check required variables
console.log('Required Variables:');
REQUIRED.forEach(varName => {
  if (!process.env[varName]) {
    console.log(`  ✗ ${varName} - NOT SET (REQUIRED)`);
    errors++;
  } else {
    console.log(`  ✓ ${varName} - Set`);
    
    // Validate specific requirements
    if (varName === 'ENCRYPTION_SECRET' && process.env[varName].length < 32) {
      console.log(`    ⚠ Should be at least 32 characters (current: ${process.env[varName].length})`);
      warnings++;
    }
  }
});

console.log('\nRecommended Variables:');
RECOMMENDED.forEach(varName => {
  if (!process.env[varName]) {
    console.log(`  ⚠ ${varName} - Not set (recommended)`);
    warnings++;
  } else {
    console.log(`  ✓ ${varName} - ${process.env[varName]}`);
  }
});

console.log('\nOptional Variables (for full features):');
OPTIONAL.forEach(varName => {
  if (!process.env[varName]) {
    console.log(`  ○ ${varName} - Not set (optional)`);
  } else {
    console.log(`  ✓ ${varName} - Configured`);
  }
});

console.log('\n============================');
if (errors === 0 && warnings === 0) {
  console.log('✅ All required variables are set!');
  process.exit(0);
} else if (errors === 0) {
  console.log(`⚠️  ${warnings} warning(s) - deployment possible but some features may be limited`);
  process.exit(0);
} else {
  console.log(`❌ ${errors} error(s), ${warnings} warning(s) - deployment will fail`);
  console.log('\nQuick fixes:');
  console.log('  1. Get DATABASE_URL from https://neon.tech (free)');
  console.log('  2. Generate ENCRYPTION_SECRET: openssl rand -hex 32');
  console.log('  3. Set NODE_ENV=production for deployment');
  process.exit(1);
}
