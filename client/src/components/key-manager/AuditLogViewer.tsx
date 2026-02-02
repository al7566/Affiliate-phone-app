/**
 * Audit Log Viewer Component
 * 
 * Displays audit log entries without exposing actual key values
 */

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AuditEntry {
  timestamp: string;
  action: string;
  provider?: string;
  keyName: string;
  status: 'success' | 'failure';
  details?: string;
  error?: string;
}

export function AuditLogViewer() {
  const { data: auditLog, isLoading, refetch } = useQuery<AuditEntry[]>({
    queryKey: ["/api/keys/audit"],
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  });
  
  const getActionBadge = (action: string) => {
    const colors: Record<string, string> = {
      fetch: "bg-blue-500",
      store: "bg-green-500",
      delete: "bg-red-500",
      rotate: "bg-yellow-500",
      cleanup: "bg-purple-500",
    };
    
    return colors[action] || "bg-gray-500";
  };
  
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };
  
  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Audit Log</CardTitle>
            <CardDescription className="text-gray-400">
              Track all key management operations (keys never logged)
            </CardDescription>
          </div>
          <button
            onClick={() => refetch()}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <RefreshCw className="h-4 w-4 text-gray-400" />
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 text-purple-400 animate-spin" />
            <span className="ml-2 text-gray-400">Loading audit log...</span>
          </div>
        ) : !auditLog || auditLog.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No audit entries yet
          </div>
        ) : (
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-3">
              {auditLog.map((entry, index) => (
                <div
                  key={index}
                  className="p-4 bg-slate-900/50 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge className={`${getActionBadge(entry.action)} text-white`}>
                        {entry.action.toUpperCase()}
                      </Badge>
                      {entry.provider && (
                        <Badge variant="outline" className="border-slate-600 text-gray-300">
                          {entry.provider}
                        </Badge>
                      )}
                    </div>
                    {entry.status === 'success' ? (
                      <CheckCircle2 className="h-5 w-5 text-green-400" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-400" />
                    )}
                  </div>
                  
                  <div className="text-white font-medium mb-1">
                    {entry.keyName}
                  </div>
                  
                  {entry.details && (
                    <div className="text-sm text-gray-400 mb-2">
                      {entry.details}
                    </div>
                  )}
                  
                  {entry.error && (
                    <div className="text-sm text-red-400 mb-2">
                      Error: {entry.error}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    {formatTimestamp(entry.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
