/**
 * Key Manager Admin Page
 * 
 * Secure, zero-trace API key management interface
 */

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  Key, 
  Trash2, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  Lock
} from "lucide-react";
import { ProviderSelector } from "@/components/key-manager/ProviderSelector";
import { AuditLogViewer } from "@/components/key-manager/AuditLogViewer";
import { SecretsStatus } from "@/components/key-manager/SecretsStatus";
import { StatsPanel } from "@/components/key-manager/StatsPanel";
import { ManualTokenStorage } from "@/components/key-manager/ManualTokenStorage";

interface Provider {
  id: string;
  name: string;
  description: string;
}

interface Stats {
  totalFetched: number;
  totalStored: number;
  lastFetchTime?: string;
  lastStoreTime?: string;
  lastCleanupTime?: string;
}

interface AuditStats {
  total: number;
  byAction: Record<string, number>;
  byProvider: Record<string, number>;
  successRate: number;
}

export default function KeyManager() {
  const queryClient = useQueryClient();
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [lastCleanupTime, setLastCleanupTime] = useState<Date | null>(null);
  
  // Fetch providers
  const { data: providers, isLoading: providersLoading } = useQuery<Provider[]>({
    queryKey: ["/api/keys/providers"],
  });
  
  // Fetch stats
  const { data: stats } = useQuery<Stats>({
    queryKey: ["/api/keys/stats"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });
  
  // Fetch audit stats
  const { data: auditStats } = useQuery<AuditStats>({
    queryKey: ["/api/keys/audit/stats"],
    refetchInterval: 5000,
  });
  
  // Cleanup traces mutation
  const cleanupMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/keys/traces", {
        method: "DELETE",
      });
      
      if (!response.ok) {
        throw new Error("Failed to cleanup traces");
      }
      
      return response.json();
    },
    onSuccess: () => {
      setLastCleanupTime(new Date());
      queryClient.invalidateQueries({ queryKey: ["/api/keys/audit"] });
      queryClient.invalidateQueries({ queryKey: ["/api/keys/stats"] });
    },
  });
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="h-10 w-10 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">
              Secure Key Manager
            </h1>
          </div>
          <p className="text-gray-300">
            Zero-trace API key management powered by GPT-5 and GitHub Secrets
          </p>
        </div>
        
        {/* Warning Banner */}
        <Alert className="mb-6 border-yellow-500 bg-yellow-950/30">
          <AlertTriangle className="h-4 w-4 text-yellow-500" />
          <AlertDescription className="text-yellow-200">
            <strong>Security Notice:</strong> All API keys are automatically redacted from logs and wiped from memory after storage.
            Keys are never displayed in the UI and are only stored in GitHub Secrets.
          </AlertDescription>
        </Alert>
        
        {/* Stats Panel */}
        <StatsPanel stats={stats} auditStats={auditStats} />
        
        {/* Main Tabs */}
        <Tabs defaultValue="manage" className="mt-6">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="manage" className="data-[state=active]:bg-purple-600">
              <Key className="h-4 w-4 mr-2" />
              Manage Keys
            </TabsTrigger>
            <TabsTrigger value="audit" className="data-[state=active]:bg-purple-600">
              <Clock className="h-4 w-4 mr-2" />
              Audit Log
            </TabsTrigger>
            <TabsTrigger value="storage" className="data-[state=active]:bg-purple-600">
              <Database className="h-4 w-4 mr-2" />
              Storage Status
            </TabsTrigger>
            <TabsTrigger value="security" className="data-[state=active]:bg-purple-600">
              <Lock className="h-4 w-4 mr-2" />
              Security
            </TabsTrigger>
          </TabsList>
          
          {/* Manage Keys Tab */}
          <TabsContent value="manage" className="space-y-6">
            {/* Manual Token Storage */}
            <ManualTokenStorage />
            
            {/* Provider-based Key Fetch */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Fetch API Keys from Provider</CardTitle>
                <CardDescription className="text-gray-400">
                  Select a provider and provide credentials to automatically fetch API keys
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProviderSelector
                  providers={providers || []}
                  selectedProvider={selectedProvider}
                  onProviderChange={setSelectedProvider}
                  isLoading={providersLoading}
                />
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Audit Log Tab */}
          <TabsContent value="audit">
            <AuditLogViewer />
          </TabsContent>
          
          {/* Storage Status Tab */}
          <TabsContent value="storage">
            <SecretsStatus />
          </TabsContent>
          
          {/* Security Tab */}
          <TabsContent value="security">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-400" />
                  Zero-Trace Security Controls
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Manage security features and cleanup traces
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Last Cleanup Time */}
                <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg">
                  <div>
                    <h3 className="font-semibold text-white mb-1">Last Cleanup</h3>
                    <p className="text-sm text-gray-400">
                      {stats?.lastCleanupTime 
                        ? new Date(stats.lastCleanupTime).toLocaleString()
                        : lastCleanupTime
                        ? lastCleanupTime.toLocaleString()
                        : "Never"}
                    </p>
                  </div>
                  <Button
                    onClick={() => cleanupMutation.mutate()}
                    disabled={cleanupMutation.isPending}
                    variant="outline"
                    className="border-purple-500 text-purple-400 hover:bg-purple-500/10"
                  >
                    {cleanupMutation.isPending ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Cleaning...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Cleanup Traces
                      </>
                    )}
                  </Button>
                </div>
                
                {/* Security Features Status */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-white">Active Security Features</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-green-950/30 border border-green-500/30 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-green-400" />
                      <div>
                        <p className="font-medium text-green-200">Memory Wiping</p>
                        <p className="text-xs text-green-300/70">Keys cleared after use</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-green-950/30 border border-green-500/30 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-green-400" />
                      <div>
                        <p className="font-medium text-green-200">Log Sanitization</p>
                        <p className="text-xs text-green-300/70">Keys redacted from logs</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-green-950/30 border border-green-500/30 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-green-400" />
                      <div>
                        <p className="font-medium text-green-200">Secure Storage</p>
                        <p className="text-xs text-green-300/70">GitHub Secrets encryption</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-green-950/30 border border-green-500/30 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-green-400" />
                      <div>
                        <p className="font-medium text-green-200">Audit Trail</p>
                        <p className="text-xs text-green-300/70">Action logging (no keys)</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Manual Wipe Button */}
                <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-lg">
                  <h3 className="font-semibold text-red-200 mb-2">Emergency Controls</h3>
                  <p className="text-sm text-red-300/70 mb-4">
                    Use these controls only in case of security incidents
                  </p>
                  <Button
                    onClick={() => {
                      if (confirm("This will clear all traces and audit logs. Continue?")) {
                        cleanupMutation.mutate();
                      }
                    }}
                    variant="destructive"
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Emergency Wipe
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
