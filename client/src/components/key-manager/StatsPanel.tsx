/**
 * Stats Panel Component
 * 
 * Displays key manager statistics
 */

import { Card, CardContent } from "@/components/ui/card";
import { Key, Database, Clock, Activity } from "lucide-react";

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

interface StatsPanelProps {
  stats?: Stats;
  auditStats?: AuditStats;
}

export function StatsPanel({ stats, auditStats }: StatsPanelProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 border-blue-700/50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm font-medium">Total Fetched</p>
              <p className="text-3xl font-bold text-white mt-2">
                {stats?.totalFetched || 0}
              </p>
              <p className="text-xs text-blue-300/70 mt-1">
                Last: {formatDate(stats?.lastFetchTime)}
              </p>
            </div>
            <Key className="h-10 w-10 text-blue-400 opacity-20" />
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-green-900/30 to-green-800/20 border-green-700/50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-200 text-sm font-medium">Total Stored</p>
              <p className="text-3xl font-bold text-white mt-2">
                {stats?.totalStored || 0}
              </p>
              <p className="text-xs text-green-300/70 mt-1">
                Last: {formatDate(stats?.lastStoreTime)}
              </p>
            </div>
            <Database className="h-10 w-10 text-green-400 opacity-20" />
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 border-purple-700/50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-200 text-sm font-medium">Success Rate</p>
              <p className="text-3xl font-bold text-white mt-2">
                {auditStats?.successRate?.toFixed(1) || 0}%
              </p>
              <p className="text-xs text-purple-300/70 mt-1">
                {auditStats?.total || 0} operations
              </p>
            </div>
            <Activity className="h-10 w-10 text-purple-400 opacity-20" />
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-yellow-900/30 to-yellow-800/20 border-yellow-700/50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-200 text-sm font-medium">Last Cleanup</p>
              <p className="text-lg font-bold text-white mt-2">
                {formatDate(stats?.lastCleanupTime)}
              </p>
              <p className="text-xs text-yellow-300/70 mt-1">
                Zero-trace active
              </p>
            </div>
            <Clock className="h-10 w-10 text-yellow-400 opacity-20" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
