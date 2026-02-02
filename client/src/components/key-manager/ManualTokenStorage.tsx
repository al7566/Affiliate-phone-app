/**
 * Manual Token Storage Component
 * 
 * Quick interface for manually storing a single token/key
 */

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";

export function ManualTokenStorage() {
  const queryClient = useQueryClient();
  const [secretName, setSecretName] = useState("");
  const [secretValue, setSecretValue] = useState("");
  const [result, setResult] = useState<any>(null);
  
  const storeMutation = useMutation({
    mutationFn: async (data: { name: string; value: string }) => {
      const response = await fetch("/api/keys/store-manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to store token");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
      // Clear the form
      setSecretName("");
      setSecretValue("");
      // Refresh other queries
      queryClient.invalidateQueries({ queryKey: ["/api/keys/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/keys/audit"] });
      queryClient.invalidateQueries({ queryKey: ["/api/keys/secrets/status"] });
    },
    onError: (error: Error) => {
      setResult({ success: false, error: error.message });
    },
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretName || !secretValue) return;
    
    storeMutation.mutate({ name: secretName, value: secretValue });
  };
  
  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Lock className="h-5 w-5 text-purple-400" />
          Manual Token Storage
        </CardTitle>
        <CardDescription className="text-gray-400">
          Quickly store a single token or API key in GitHub Secrets
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="secretName" className="text-white mb-2 block">
              Secret Name
            </Label>
            <Input
              id="secretName"
              type="text"
              value={secretName}
              onChange={(e) => setSecretName(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, ''))}
              placeholder="RASPBERRY_TOKEN"
              className="bg-slate-900 border-slate-700 text-white font-mono"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Must start with a letter and contain only uppercase letters, numbers, and underscores
            </p>
          </div>
          
          <div>
            <Label htmlFor="secretValue" className="text-white mb-2 block">
              Token/Key Value
            </Label>
            <Input
              id="secretValue"
              type="password"
              value={secretValue}
              onChange={(e) => setSecretValue(e.target.value)}
              placeholder="ghp_..."
              className="bg-slate-900 border-slate-700 text-white font-mono"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              The actual token value (will be encrypted and wiped from memory)
            </p>
          </div>
          
          <Button
            type="submit"
            disabled={!secretName || !secretValue || storeMutation.isPending}
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            {storeMutation.isPending ? "Storing..." : "Store in GitHub Secrets"}
          </Button>
        </form>
        
        {result && (
          <Alert className={result.success ? "border-green-500 bg-green-950/30 mt-4" : "border-red-500 bg-red-950/30 mt-4"}>
            {result.success ? (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-500" />
            )}
            <AlertDescription className={result.success ? "text-green-200" : "text-red-200"}>
              {result.success ? (
                <>
                  <strong>Success!</strong> Stored {result.stored} secret in GitHub Secrets.
                  The token has been encrypted and wiped from memory.
                </>
              ) : (
                <>
                  <strong>Error:</strong> {result.error}
                </>
              )}
            </AlertDescription>
          </Alert>
        )}
        
        <div className="mt-4 p-3 bg-yellow-950/30 border border-yellow-500/30 rounded-lg">
          <p className="text-xs text-yellow-200">
            <strong>Security Note:</strong> After storing, immediately delete the token from any chat logs, 
            terminal history, or comments where it was posted. Tokens should never be shared publicly.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
