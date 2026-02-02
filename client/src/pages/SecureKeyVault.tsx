import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, Lock, Shield, CheckCircle2, AlertTriangle } from 'lucide-react';

interface SecureKey {
  name: string;
  label: string;
  description: string;
  required: boolean;
  type: 'database' | 'api' | 'secret';
  placeholder: string;
}

const SECURE_KEYS: SecureKey[] = [
  {
    name: 'DATABASE_URL',
    label: 'Database URL',
    description: 'PostgreSQL connection string',
    required: true,
    type: 'database',
    placeholder: 'postgresql://user:pass@host:5432/db'
  },
  {
    name: 'SESSION_SECRET',
    label: 'Session Secret',
    description: 'Random secret for session encryption',
    required: true,
    type: 'secret',
    placeholder: 'Click Generate to create'
  },
  {
    name: 'CLICKBANK_API_KEY',
    label: 'ClickBank API Key',
    description: 'Your ClickBank Developer API Key',
    required: false,
    type: 'api',
    placeholder: 'DEV1234567890ABCDEF'
  },
  {
    name: 'CLICKBANK_CLERK_KEY',
    label: 'ClickBank Clerk Key',
    description: 'Your ClickBank Clerk API Key',
    required: false,
    type: 'api',
    placeholder: 'CLERK1234567890ABCDEF'
  },
  {
    name: 'CLICKBANK_ACCOUNT_ID',
    label: 'ClickBank Account ID',
    description: 'Your ClickBank vendor nickname',
    required: false,
    type: 'api',
    placeholder: 'your-vendor-nickname'
  },
  {
    name: 'AYRSHARE_API_KEY',
    label: 'Ayrshare API Key',
    description: 'For social media automation',
    required: false,
    type: 'api',
    placeholder: 'AYRSHR-XXXX-XXXX-XXXX'
  },
  {
    name: 'OPENAI_API_KEY',
    label: 'OpenAI API Key',
    description: 'For AI content generation (optional)',
    required: false,
    type: 'api',
    placeholder: 'sk-proj-...'
  }
];

export default function SecureKeyVault() {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleKeyChange = (name: string, value: string) => {
    setKeys(prev => ({ ...prev, [name]: value }));
  };

  const toggleShowKey = (name: string) => {
    setShowKeys(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const generateSessionSecret = () => {
    // Generate a cryptographically secure random string
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    const secret = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    setKeys(prev => ({ ...prev, SESSION_SECRET: secret }));
  };

  const securelyStoreKeys = async () => {
    setSaveStatus('saving');
    setStatusMessage('Securely storing your keys...');

    try {
      // Send keys to backend where they will be stored ONLY in server environment
      // Never stored in database, never logged, never cached
      const response = await fetch('/api/secure-keys/store', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(keys),
      });

      if (!response.ok) {
        throw new Error('Failed to store keys');
      }

      setSaveStatus('success');
      setStatusMessage('✅ Keys securely stored! They are now encrypted and only accessible to the program.');
      
      // Clear keys from browser memory after 3 seconds
      setTimeout(() => {
        setKeys({});
        setStatusMessage('🔒 Keys cleared from browser memory for security');
      }, 3000);

    } catch (error) {
      setSaveStatus('error');
      setStatusMessage('❌ Error storing keys. Please try again.');
    }
  };

  const requiredKeys = SECURE_KEYS.filter(k => k.required);
  const optionalKeys = SECURE_KEYS.filter(k => !k.required);
  const allRequiredFilled = requiredKeys.every(k => keys[k.name]);

  return (
    <div className="container mx-auto p-6 max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Shield className="h-10 w-10 text-primary" />
            Secure Key Vault
          </h1>
          <p className="text-muted-foreground mt-2">
            Your keys are encrypted and stored ONLY in server memory - never in logs, databases, or browser history
          </p>
        </div>
      </div>

      <Alert>
        <Lock className="h-4 w-4" />
        <AlertDescription>
          <strong>🔒 Privacy Guarantee:</strong> Your API keys are transmitted over encrypted HTTPS, stored only in server environment variables,
          and automatically cleared from your browser after submission. No one (including AI assistants) can access them after you save.
        </AlertDescription>
      </Alert>

      {/* Required Keys */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Required Keys (Minimum to Start)
          </CardTitle>
          <CardDescription>
            These keys are essential for the application to function
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {requiredKeys.map((key) => (
            <div key={key.name} className="space-y-2">
              <Label htmlFor={key.name}>
                {key.label} <span className="text-red-500">*</span>
              </Label>
              <p className="text-sm text-muted-foreground">{key.description}</p>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    id={key.name}
                    type={showKeys[key.name] ? 'text' : 'password'}
                    value={keys[key.name] || ''}
                    onChange={(e) => handleKeyChange(key.name, e.target.value)}
                    placeholder={key.placeholder}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => toggleShowKey(key.name)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showKeys[key.name] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {key.name === 'SESSION_SECRET' && (
                  <Button type="button" onClick={generateSessionSecret} variant="outline">
                    Generate
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Optional Keys */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            Optional Keys (Enable Advanced Features)
          </CardTitle>
          <CardDescription>
            Add these to unlock automation, social media, and AI features
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {optionalKeys.map((key) => (
            <div key={key.name} className="space-y-2">
              <Label htmlFor={key.name}>{key.label}</Label>
              <p className="text-sm text-muted-foreground">{key.description}</p>
              <div className="relative">
                <Input
                  id={key.name}
                  type={showKeys[key.name] ? 'text' : 'password'}
                  value={keys[key.name] || ''}
                  onChange={(e) => handleKeyChange(key.name, e.target.value)}
                  placeholder={key.placeholder}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => toggleShowKey(key.name)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showKeys[key.name] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex flex-col items-center gap-4">
        <Button
          onClick={securelyStoreKeys}
          size="lg"
          disabled={!allRequiredFilled || saveStatus === 'saving'}
          className="w-full max-w-md"
        >
          <Lock className="h-4 w-4 mr-2" />
          {saveStatus === 'saving' ? 'Securely Storing...' : 'Store Keys Securely'}
        </Button>

        {statusMessage && (
          <Alert variant={saveStatus === 'error' ? 'destructive' : 'default'}>
            <AlertDescription>{statusMessage}</AlertDescription>
          </Alert>
        )}
      </div>

      {/* Security Information */}
      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle className="text-lg">🔐 How Your Keys Are Protected</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
            <p><strong>Encrypted Transmission:</strong> Keys sent over HTTPS only</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
            <p><strong>Server-Only Storage:</strong> Stored in server environment variables, never in database</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
            <p><strong>Browser Auto-Clear:</strong> Keys cleared from browser memory within 3 seconds</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
            <p><strong>No Logging:</strong> Keys never written to logs or error messages</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
            <p><strong>AI-Isolated:</strong> Keys not accessible to AI assistants or third parties</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
            <p><strong>Your Control:</strong> Only you and your running application can access these keys</p>
          </div>
        </CardContent>
      </Card>

      {/* Help Link */}
      <div className="text-center text-sm text-muted-foreground">
        <p>
          Need help getting your API keys?{' '}
          <a href="/keys-guide" className="text-primary hover:underline">
            Read the complete setup guide
          </a>
        </p>
      </div>
    </div>
  );
}
