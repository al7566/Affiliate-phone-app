/**
 * Secure Audit Logger
 * 
 * Logs WHAT was stored and WHEN, but NEVER the actual key values
 */

import { secureConsole } from './security';

export interface AuditEntry {
  timestamp: Date;
  action: 'fetch' | 'store' | 'rotate' | 'delete' | 'cleanup';
  provider?: string;
  keyName: string;
  status: 'success' | 'failure';
  details?: string;
  error?: string;
}

class AuditLogger {
  private entries: AuditEntry[] = [];
  private maxEntries = 1000; // Keep last 1000 entries in memory
  
  /**
   * Log an audit entry
   */
  log(entry: Omit<AuditEntry, 'timestamp'>): void {
    const auditEntry: AuditEntry = {
      ...entry,
      timestamp: new Date(),
    };
    
    this.entries.unshift(auditEntry);
    
    // Trim to max entries
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(0, this.maxEntries);
    }
    
    // Log to console (sanitized)
    const logMessage = `[AUDIT] ${entry.action.toUpperCase()} - ${entry.keyName} (${entry.provider || 'manual'}) - ${entry.status}`;
    if (entry.status === 'success') {
      secureConsole.log(logMessage);
    } else {
      secureConsole.error(logMessage, entry.error || '');
    }
  }
  
  /**
   * Get audit entries
   */
  getEntries(limit: number = 100, filter?: Partial<AuditEntry>): AuditEntry[] {
    let filtered = this.entries;
    
    if (filter) {
      filtered = filtered.filter(entry => {
        if (filter.action && entry.action !== filter.action) return false;
        if (filter.provider && entry.provider !== filter.provider) return false;
        if (filter.status && entry.status !== filter.status) return false;
        return true;
      });
    }
    
    return filtered.slice(0, limit);
  }
  
  /**
   * Get statistics
   */
  getStats(): {
    total: number;
    byAction: Record<string, number>;
    byProvider: Record<string, number>;
    successRate: number;
  } {
    const byAction: Record<string, number> = {};
    const byProvider: Record<string, number> = {};
    let successCount = 0;
    
    for (const entry of this.entries) {
      byAction[entry.action] = (byAction[entry.action] || 0) + 1;
      
      if (entry.provider) {
        byProvider[entry.provider] = (byProvider[entry.provider] || 0) + 1;
      }
      
      if (entry.status === 'success') {
        successCount++;
      }
    }
    
    return {
      total: this.entries.length,
      byAction,
      byProvider,
      successRate: this.entries.length > 0 
        ? (successCount / this.entries.length) * 100 
        : 0,
    };
  }
  
  /**
   * Clear old entries
   */
  cleanup(olderThanDays: number = 30): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
    
    const before = this.entries.length;
    this.entries = this.entries.filter(entry => entry.timestamp > cutoffDate);
    const removed = before - this.entries.length;
    
    if (removed > 0) {
      secureConsole.log(`[AUDIT] Cleaned up ${removed} old audit entries`);
    }
  }
}

// Singleton instance
export const auditLogger = new AuditLogger();
