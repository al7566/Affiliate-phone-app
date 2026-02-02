/**
 * Secrets Status Component
 * 
 * Displays GitHub Secrets storage status
 */

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Database, RefreshCw, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Secret {
  name: string;
  updatedAt: string;
}

interface SecretsStatusData {
  configured: boolean;
  secretCount?: number;
  secrets?: Secret[];
  error?: string;
}

export function SecretsStatus() {
  const { data: status, isLoading, refetch } = useQuery<SecretsStatusData>({
    queryKey: ["/api/keys/secrets/status"],
    refetchInterval: 10000, // Refresh every 10 seconds
  });
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white flex items-center gap-2">
              <Database className="h-5 w-5 text-purple-400" />
              GitHub Secrets Storage
            </CardTitle>
            <CardDescription className="text-gray-400">
              View secrets stored in your GitHub repository
            </CardDescription>
          </div>
          <button
            onClick={() => refetch()}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 text-gray-400 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 text-purple-400 animate-spin" />
            <span className="ml-2 text-gray-400">Loading storage status...</span>
          </div>
        ) : !status?.configured ? (
          <Alert className="border-yellow-500 bg-yellow-950/30">
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
            <AlertDescription className="text-yellow-200">
              <strong>GitHub Secrets Not Configured</strong>
              <p className="mt-2">
                Set the following environment variables to enable GitHub Secrets storage:
              </p>
              <ul className="mt-2 list-disc list-inside space-y-1 text-sm">
                <li>GITHUB_TOKEN - Personal Access Token with repo/secrets permissions</li>
                <li>GITHUB_OWNER - Repository owner (default: al7566)</li>
                <li>GITHUB_REPO - Repository name (default: Affiliateandsecurityapp)</li>
              </ul>
            </AlertDescription>
          </Alert>
        ) : status.error ? (
          <Alert className="border-red-500 bg-red-950/30">
            <XCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-200">
              <strong>Error:</strong> {status.error}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            {/* Status Badge */}
            <div className="flex items-center gap-3 p-4 bg-green-950/30 border border-green-500/30 rounded-lg">
              <CheckCircle2 className="h-6 w-6 text-green-400" />
              <div>
                <div className="font-semibold text-green-200">Connected to GitHub Secrets</div>
                <div className="text-sm text-green-300/70">
                  {status.secretCount || 0} secret{status.secretCount !== 1 ? 's' : ''} stored
                </div>
              </div>
            </div>
            
            {/* Secrets List */}
            {status.secrets && status.secrets.length > 0 && (
              <div>
                <h3 className="font-semibold text-white mb-3">Stored Secrets</h3>
                <div className="space-y-2">
                  {status.secrets.map((secret, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700"
                    >
                      <div className="flex items-center gap-3">
                        <Database className="h-4 w-4 text-purple-400" />
                        <div>
                          <div className="font-medium text-white">{secret.name}</div>
                          <div className="text-xs text-gray-400">
                            Last updated: {formatDate(secret.updatedAt)}
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className="border-green-500 text-green-400">
                        Encrypted
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
