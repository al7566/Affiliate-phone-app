/**
 * API Routes for Key Management
 * 
 * REST endpoints for the secure API key management system
 */

import type { Express } from "express";
import { keyManager } from "../key-manager";
import { secureConsole } from "../key-manager/security";

export function registerKeyRoutes(app: Express): void {
  
  /**
   * POST /api/keys/fetch
   * Fetch keys from a specific provider
   */
  app.post("/api/keys/fetch", async (req, res) => {
    try {
      const { provider, credentials, autoStore } = req.body;
      
      if (!provider || !credentials) {
        return res.status(400).json({ 
          error: "Missing required fields: provider, credentials" 
        });
      }
      
      const result = await keyManager.fetchKeys({
        provider,
        credentials,
        autoStore: autoStore || false,
      });
      
      // Don't send the actual key values in the response (security)
      // Only send metadata
      const sanitizedResult = {
        success: result.success,
        keys: result.keys.map(k => ({
          name: k.name,
          type: k.type,
          description: k.description,
          // value: '***REDACTED***', // Never send actual values
        })),
        error: result.error,
      };
      
      res.json(sanitizedResult);
    } catch (error) {
      secureConsole.error("Failed to fetch keys:", error);
      res.status(500).json({ error: "Failed to fetch keys" });
    }
  });
  
  /**
   * POST /api/keys/store
   * Store keys in GitHub Secrets
   */
  app.post("/api/keys/store", async (req, res) => {
    try {
      const { keys } = req.body;
      
      if (!keys || !Array.isArray(keys)) {
        return res.status(400).json({ error: "Missing required field: keys (array)" });
      }
      
      const result = await keyManager.storeKeys({ keys });
      
      res.json(result);
    } catch (error) {
      secureConsole.error("Failed to store keys:", error);
      res.status(500).json({ error: "Failed to store keys" });
    }
  });
  
  /**
   * GET /api/keys/audit
   * Get audit log (no actual keys)
   */
  app.get("/api/keys/audit", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const entries = keyManager.getAuditLog(limit);
      
      res.json(entries);
    } catch (error) {
      secureConsole.error("Failed to get audit log:", error);
      res.status(500).json({ error: "Failed to get audit log" });
    }
  });
  
  /**
   * GET /api/keys/audit/stats
   * Get audit statistics
   */
  app.get("/api/keys/audit/stats", async (req, res) => {
    try {
      const stats = keyManager.getAuditStats();
      res.json(stats);
    } catch (error) {
      secureConsole.error("Failed to get audit stats:", error);
      res.status(500).json({ error: "Failed to get audit stats" });
    }
  });
  
  /**
   * DELETE /api/keys/traces
   * Manually trigger trace cleanup
   */
  app.delete("/api/keys/traces", async (req, res) => {
    try {
      await keyManager.cleanupTraces();
      
      res.json({ 
        success: true, 
        message: "Trace cleanup completed" 
      });
    } catch (error) {
      secureConsole.error("Failed to cleanup traces:", error);
      res.status(500).json({ error: "Failed to cleanup traces" });
    }
  });
  
  /**
   * GET /api/keys/providers
   * List supported providers
   */
  app.get("/api/keys/providers", async (req, res) => {
    try {
      const providers = keyManager.listProviders();
      res.json(providers);
    } catch (error) {
      secureConsole.error("Failed to list providers:", error);
      res.status(500).json({ error: "Failed to list providers" });
    }
  });
  
  /**
   * GET /api/keys/providers/:id
   * Get provider info
   */
  app.get("/api/keys/providers/:id", async (req, res) => {
    try {
      const info = keyManager.getProviderInfo(req.params.id);
      
      if (!info) {
        return res.status(404).json({ error: "Provider not found" });
      }
      
      res.json(info);
    } catch (error) {
      secureConsole.error("Failed to get provider info:", error);
      res.status(500).json({ error: "Failed to get provider info" });
    }
  });
  
  /**
   * GET /api/keys/secrets/status
   * Check GitHub Secrets storage status
   */
  app.get("/api/keys/secrets/status", async (req, res) => {
    try {
      const status = await keyManager.getSecretsStatus();
      res.json(status);
    } catch (error) {
      secureConsole.error("Failed to get secrets status:", error);
      res.status(500).json({ error: "Failed to get secrets status" });
    }
  });
  
  /**
   * GET /api/keys/stats
   * Get key manager statistics
   */
  app.get("/api/keys/stats", async (req, res) => {
    try {
      const stats = keyManager.getStats();
      res.json(stats);
    } catch (error) {
      secureConsole.error("Failed to get stats:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });
  
  /**
   * POST /api/keys/store-manual
   * Manually store a single key/token in GitHub Secrets
   * For quick one-off storage without using a provider
   */
  app.post("/api/keys/store-manual", async (req, res) => {
    try {
      const { name, value } = req.body;
      
      if (!name || !value) {
        return res.status(400).json({ 
          error: "Missing required fields: name, value" 
        });
      }
      
      // Validate secret name (GitHub Secrets naming rules)
      if (!/^[A-Z][A-Z0-9_]*$/.test(name)) {
        return res.status(400).json({ 
          error: "Secret name must start with a letter and contain only uppercase letters, numbers, and underscores" 
        });
      }
      
      const result = await keyManager.storeKeys({ 
        keys: [{ name, value }] 
      });
      
      res.json(result);
    } catch (error) {
      secureConsole.error("Failed to manually store key:", error);
      res.status(500).json({ error: "Failed to store key" });
    }
  });
  
  secureConsole.log("[KEY-MANAGER] Routes registered");
}
