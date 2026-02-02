/**
 * Provider Selector Component
 * 
 * Allows selection of API key provider and input of credentials
 */

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Download } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";

interface Provider {
  id: string;
  name: string;
  description: string;
}

interface ProviderInfo {
  id: string;
  name: string;
  description: string;
  requiredCredentials: string[];
  supportedKeyTypes: string[];
}

interface ProviderSelectorProps {
  providers: Provider[];
  selectedProvider: string;
  onProviderChange: (providerId: string) => void;
  isLoading: boolean;
}

export function ProviderSelector({
  providers,
  selectedProvider,
  onProviderChange,
  isLoading,
}: ProviderSelectorProps) {
  const queryClient = useQueryClient();
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [autoStore, setAutoStore] = useState(true);
  const [fetchResult, setFetchResult] = useState<any>(null);
  
  // Get provider info when selected
  const { data: providerInfo } = useQuery<ProviderInfo>({
    queryKey: [`/api/keys/providers/${selectedProvider}`],
    enabled: !!selectedProvider,
  });
  
  // Fetch keys mutation
  const fetchMutation = useMutation({
    mutationFn: async (data: { provider: string; credentials: Record<string, string>; autoStore: boolean }) => {
      const response = await fetch("/api/keys/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch keys");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setFetchResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/keys/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/keys/audit"] });
      queryClient.invalidateQueries({ queryKey: ["/api/keys/secrets/status"] });
      
      // Clear credentials after successful fetch
      setCredentials({});
    },
  });
  
  const handleFetch = () => {
    if (!selectedProvider) return;
    
    fetchMutation.mutate({
      provider: selectedProvider,
      credentials,
      autoStore,
    });
  };
  
  const handleCredentialChange = (field: string, value: string) => {
    setCredentials(prev => ({ ...prev, [field]: value }));
  };
  
  return (
    <div className="space-y-6">
      {/* Provider Selection */}
      <div>
        <Label htmlFor="provider" className="text-white mb-2 block">
          Select Provider
        </Label>
        <Select value={selectedProvider} onValueChange={onProviderChange} disabled={isLoading}>
          <SelectTrigger id="provider" className="bg-slate-900 border-slate-700 text-white">
            <SelectValue placeholder="Choose a provider..." />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-700">
            {providers.map((provider) => (
              <SelectItem
                key={provider.id}
                value={provider.id}
                className="text-white hover:bg-slate-800"
              >
                {provider.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {providerInfo && (
          <p className="text-sm text-gray-400 mt-2">{providerInfo.description}</p>
        )}
      </div>
      
      {/* Credentials Input */}
      {providerInfo && (
        <Card className="bg-slate-900/50 border-slate-700 p-4">
          <h3 className="font-semibold text-white mb-4">Provider Credentials</h3>
          <div className="space-y-4">
            {providerInfo.requiredCredentials.map((field: string) => (
              <div key={field}>
                <Label htmlFor={field} className="text-white mb-2 block capitalize">
                  {field.replace(/([A-Z])/g, ' $1').trim()}
                </Label>
                <Input
                  id={field}
                  type={field.toLowerCase().includes('password') || field.toLowerCase().includes('secret') || field.toLowerCase().includes('key') ? 'password' : 'text'}
                  value={credentials[field] || ''}
                  onChange={(e) => handleCredentialChange(field, e.target.value)}
                  placeholder={`Enter ${field}`}
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
            ))}
          </div>
        </Card>
      )}
      
      {/* Auto-store Toggle */}
      {selectedProvider && (
        <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg border border-slate-700">
          <div>
            <Label htmlFor="auto-store" className="text-white font-semibold">
              Auto-store in GitHub Secrets
            </Label>
            <p className="text-sm text-gray-400">
              Automatically store fetched keys in GitHub Secrets after retrieval
            </p>
          </div>
          <Switch
            id="auto-store"
            checked={autoStore}
            onCheckedChange={setAutoStore}
          />
        </div>
      )}
      
      {/* Fetch Button */}
      <Button
        onClick={handleFetch}
        disabled={!selectedProvider || fetchMutation.isPending || !providerInfo?.requiredCredentials.every((f: string) => credentials[f])}
        className="w-full bg-purple-600 hover:bg-purple-700"
      >
        {fetchMutation.isPending ? (
          <>
            <Download className="h-4 w-4 mr-2 animate-bounce" />
            Fetching Keys...
          </>
        ) : (
          <>
            <Download className="h-4 w-4 mr-2" />
            Fetch & {autoStore ? 'Store' : 'Display'} Keys
          </>
        )}
      </Button>
      
      {/* Fetch Result */}
      {fetchResult && (
        <Alert className={fetchResult.success ? "border-green-500 bg-green-950/30" : "border-red-500 bg-red-950/30"}>
          {fetchResult.success ? (
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-500" />
          )}
          <AlertDescription className={fetchResult.success ? "text-green-200" : "text-red-200"}>
            {fetchResult.success ? (
              <>
                <strong>Success!</strong> Fetched {fetchResult.keys.length} keys from {selectedProvider}.
                {autoStore && " Keys have been securely stored in GitHub Secrets."}
                <ul className="mt-2 space-y-1">
                  {fetchResult.keys.map((key: any, index: number) => (
                    <li key={index} className="text-sm">
                      • {key.name} ({key.type})
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <strong>Error:</strong> {fetchResult.error}
              </>
            )}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
