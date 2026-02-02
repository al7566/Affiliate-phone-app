# Secure API Key Management System

## Quick Start: Manual Token Storage

### ⚠️ Security Alert
If you've accidentally posted a token publicly:
1. **Immediately revoke it** at the provider's settings
2. Use the manual storage feature below to securely store a new token
3. **Delete** any comments or messages containing the old token

### Using Manual Token Storage

The Key Manager provides a quick interface for storing individual tokens:

1. Navigate to `/keys` in the application
2. Click on the "Manage Keys" tab
3. Use the "Manual Token Storage" card at the top
4. Fill in:
   - **Secret Name**: Must be UPPERCASE with underscores (e.g., `RASPBERRY_TOKEN`, `PI_ACCESS_KEY`)
   - **Token Value**: Your actual token (hidden input field)
5. Click "Store in GitHub Secrets"

The system will:
- ✅ Encrypt your token using GitHub's encryption
- ✅ Store it in repository secrets
- ✅ Wipe the token from memory immediately
- ✅ Never log the actual token value
- ✅ Clear the form after storage

### Alternative Methods

**CLI Method:**
```bash
tsx server/key-manager/manual-store-token.ts "your-token" "SECRET_NAME"
```

**API Method:**
```bash
curl -X POST http://localhost:5000/api/keys/store-manual \
  -H "Content-Type: application/json" \
  -d '{"name":"SECRET_NAME","value":"your-token"}'
```

## Environment Variables

This system requires the following environment variables to be configured for full functionality.

### Required for GitHub Secrets Storage

```env
# GitHub API (for Secrets storage)
GITHUB_TOKEN=           # Personal access token with repo/secrets permissions
GITHUB_OWNER=al7566     # Repository owner (default: al7566)
GITHUB_REPO=Affiliateandsecurityapp  # Repository name (default: Affiliateandsecurityapp)
```

To create a GitHub Personal Access Token:
1. Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Give it a descriptive name (e.g., "Key Manager Secrets")
4. Select scopes:
   - `repo` (full control of private repositories)
   - Under `repo`, specifically check: `repo:status`, `repo_deployment`, `public_repo`
5. Click "Generate token"
6. Copy the token and add it to your environment variables

### Required for GPT-5 Key Retrieval (Optional)

```env
# OpenAI GPT-5 (for automated key retrieval)
OPENAI_API_KEY=         # OpenAI API key for GPT-5 client
```

Note: The GPT-5 client currently uses GPT-4o as GPT-5 is not yet released. It's configured with:
- Minimal reasoning effort (temperature: 0)
- Low verbosity (max_tokens: 500)
- Freeform function calling for flexible key retrieval

### Optional: Provider Credentials (for auto-fetch)

If you want GPT-5 to automatically authenticate and fetch keys from providers:

```env
# Provider credentials (optional - can be entered via UI)
# These are only examples - configure as needed
```

## Security Features

The system implements the following zero-trace security measures:

### 1. Memory Clearing
- All key values are wrapped in `SecureString` class
- Values are overwritten with random data before garbage collection
- Buffers are explicitly wiped after use

### 2. Log Sanitization
- Automatic redaction of patterns matching API keys (32+ characters)
- Specific patterns for known providers (OpenAI, GitHub, AWS, Stripe, etc.)
- All console output is sanitized before logging

### 3. Temporary File Cleanup
- Automated cleanup of temporary files created during key operations
- Pattern-based file matching for security-related temps
- Scheduled cleanup tasks

### 4. Process Isolation
- Key operations run in isolated execution contexts
- Cleanup functions ensure resources are released
- Error boundaries prevent information leakage

### 5. Audit Trail (without keys)
- Logs WHAT was stored and WHEN
- Never logs actual key values
- Tracks success/failure rates and provider usage
- Retention policy: 30 days

## API Endpoints

### POST /api/keys/fetch
Fetch keys from a specific provider.

**Request Body:**
```json
{
  "provider": "openai",
  "credentials": {
    "apiKey": "sk-..."
  },
  "autoStore": true
}
```

**Response:**
```json
{
  "success": true,
  "keys": [
    {
      "name": "OPENAI_API_KEY",
      "type": "api_key",
      "description": "OpenAI API Key"
    }
  ]
}
```

### POST /api/keys/store
Store keys in GitHub Secrets.

**Request Body:**
```json
{
  "keys": [
    {
      "name": "MY_API_KEY",
      "value": "actual-key-value"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "stored": 1,
  "failed": 0,
  "errors": []
}
```

### GET /api/keys/audit
Get audit log (no actual keys).

**Query Parameters:**
- `limit` (optional): Number of entries to return (default: 100)

**Response:**
```json
[
  {
    "timestamp": "2026-01-03T14:30:00Z",
    "action": "fetch",
    "provider": "openai",
    "keyName": "OPENAI_API_KEY",
    "status": "success",
    "details": "Retrieved 1 keys"
  }
]
```

### DELETE /api/keys/traces
Manually trigger trace cleanup.

**Response:**
```json
{
  "success": true,
  "message": "Trace cleanup completed"
}
```

### GET /api/keys/providers
List supported providers.

**Response:**
```json
[
  {
    "id": "openai",
    "name": "OpenAI",
    "description": "Fetch API keys and organization IDs from OpenAI"
  },
  {
    "id": "github",
    "name": "GitHub",
    "description": "Fetch Personal Access Tokens and OAuth tokens from GitHub"
  }
]
```

### GET /api/keys/secrets/status
Check GitHub Secrets storage status.

**Response:**
```json
{
  "configured": true,
  "secretCount": 5,
  "secrets": [
    {
      "name": "OPENAI_API_KEY",
      "updatedAt": "2026-01-03T14:30:00Z"
    }
  ]
}
```

## Supported Providers

### OpenAI
- **Required credentials:** `apiKey`
- **Optional credentials:** `organizationId`
- **Fetches:** API keys, organization IDs

### GitHub
- **Required credentials:** `token`
- **Fetches:** Personal Access Tokens, OAuth tokens

### AWS
- **Required credentials:** `accessKeyId`, `secretAccessKey`
- **Optional credentials:** `sessionToken`, `region`
- **Fetches:** Access Key ID, Secret Access Key, Session Token, Region

### Neon Database
- **Required credentials:** `apiKey`
- **Optional credentials:** `connectionString`
- **Fetches:** API keys, database connection strings

### Stripe
- **Required credentials:** `apiKey`
- **Optional credentials:** `publishableKey`, `webhookSecret`
- **Fetches:** Secret keys (test/live), publishable keys, webhook secrets

## Usage

### Via UI (Recommended)
1. Navigate to `/keys` in the application
2. Select a provider from the dropdown
3. Enter the required credentials
4. Enable "Auto-store in GitHub Secrets" if desired
5. Click "Fetch & Store Keys"
6. View the audit log to confirm successful storage

### Via API
```javascript
// Fetch and store keys
const response = await fetch('/api/keys/fetch', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    provider: 'openai',
    credentials: { apiKey: 'sk-...' },
    autoStore: true
  })
});

const result = await response.json();
console.log(result);
```

## Security Best Practices

1. **Never commit secrets to source code**
   - Use environment variables
   - Add `.env` to `.gitignore`

2. **Rotate keys regularly**
   - Update keys in GitHub Secrets when rotated
   - The system detects existing secrets and updates them

3. **Use minimal permissions**
   - GitHub tokens should have only necessary scopes
   - Provider API keys should have minimal permissions

4. **Monitor the audit log**
   - Check for unusual activity
   - Review failed operations

5. **Run cleanup regularly**
   - Use the "Cleanup Traces" button
   - Automated cleanup runs every 30 days

## Troubleshooting

### GitHub Secrets Not Configured
**Error:** "GitHub Secrets storage not configured"

**Solution:** Set `GITHUB_TOKEN`, `GITHUB_OWNER`, and `GITHUB_REPO` environment variables.

### Permission Denied
**Error:** "Resource not accessible by integration"

**Solution:** Ensure your GitHub token has `repo` scope with secrets permissions.

### Rate Limited
**Error:** "API rate limit exceeded"

**Solution:** GitHub Actions has rate limits. Wait and retry, or use a different token.

### Provider Not Found
**Error:** "Provider not found: xyz"

**Solution:** Check the list of supported providers at `/api/keys/providers`.

## Development

### Adding a New Provider

1. Create a new provider class in `server/key-manager/providers/`:

```typescript
import { BaseProvider, ProviderCredentials, ProviderKey, ProviderInfo } from './base';

export class MyProvider extends BaseProvider {
  getInfo(): ProviderInfo {
    return {
      id: 'myprovider',
      name: 'My Provider',
      description: 'Fetch API keys from My Provider',
      requiredCredentials: ['apiKey'],
      supportedKeyTypes: ['api_key'],
    };
  }
  
  async fetchKeys(credentials: ProviderCredentials): Promise<ProviderKey[]> {
    // Implementation
  }
}
```

2. Register it in `server/key-manager/providers/index.ts`:

```typescript
import { MyProvider } from './myprovider';

// In registerDefaultProviders():
this.register(new MyProvider());
```

## License

MIT
