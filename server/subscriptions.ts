import type { Express } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { 
  insertAppSubscriptionSchema,
  insertPurchasedAppSchema,
  insertGamificationProgressSchema,
  insertChallengeCompletionSchema,
} from "@shared/schema";

export function registerSubscriptionRoutes(app: Express) {
  
  // ===== APP SUBSCRIPTIONS =====
  
  // Get all subscriptions
  app.get("/api/subscriptions", async (req, res) => {
    try {
      const { userEmail } = req.query;
      if (!userEmail || typeof userEmail !== 'string') {
        return res.status(400).json({ error: "User email required" });
      }
      const subscriptions = await storage.getAppSubscriptionsByUser(userEmail);
      res.json(subscriptions);
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      res.status(500).json({ error: "Failed to fetch subscriptions" });
    }
  });

  // Get single subscription
  app.get("/api/subscriptions/:id", async (req, res) => {
    try {
      const subscription = await storage.getAppSubscription(req.params.id);
      if (!subscription) {
        return res.status(404).json({ error: "Subscription not found" });
      }
      res.json(subscription);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ error: "Failed to fetch subscription" });
    }
  });

  // Create subscription
  app.post("/api/subscriptions", async (req, res) => {
    try {
      const parsed = insertAppSubscriptionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid subscription data", 
          details: parsed.error 
        });
      }
      
      const subscription = await storage.createAppSubscription(parsed.data);
      
      // Log activity
      await storage.createActivityLog({
        action: "subscription_created",
        category: "marketplace",
        details: `New subscription: ${subscription.appName} for ${subscription.userEmail}`,
        severity: "info",
      });
      
      res.status(201).json(subscription);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ error: "Failed to create subscription" });
    }
  });

  // Update subscription status
  app.patch("/api/subscriptions/:id", async (req, res) => {
    try {
      const { status, cancelledAt, nextBillingDate } = req.body;
      const subscription = await storage.updateAppSubscription(req.params.id, {
        status,
        cancelledAt,
        nextBillingDate,
      });
      
      if (!subscription) {
        return res.status(404).json({ error: "Subscription not found" });
      }
      
      res.json(subscription);
    } catch (error) {
      console.error("Error updating subscription:", error);
      res.status(500).json({ error: "Failed to update subscription" });
    }
  });

  // Cancel subscription
  app.post("/api/subscriptions/:id/cancel", async (req, res) => {
    try {
      const subscription = await storage.cancelAppSubscription(req.params.id);
      
      if (!subscription) {
        return res.status(404).json({ error: "Subscription not found" });
      }
      
      await storage.createActivityLog({
        action: "subscription_cancelled",
        category: "marketplace",
        details: `Subscription cancelled: ${subscription.appName}`,
        severity: "info",
      });
      
      res.json(subscription);
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ error: "Failed to cancel subscription" });
    }
  });

  // ===== PURCHASED APPS =====
  
  // Get user's purchased apps
  app.get("/api/purchased-apps", async (req, res) => {
    try {
      const { userEmail } = req.query;
      if (!userEmail || typeof userEmail !== 'string') {
        return res.status(400).json({ error: "User email required" });
      }
      const apps = await storage.getPurchasedAppsByUser(userEmail);
      res.json(apps);
    } catch (error) {
      console.error("Error fetching purchased apps:", error);
      res.status(500).json({ error: "Failed to fetch purchased apps" });
    }
  });

  // Purchase app
  app.post("/api/purchased-apps", async (req, res) => {
    try {
      const parsed = insertPurchasedAppSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid purchase data", 
          details: parsed.error 
        });
      }
      
      const purchase = await storage.createPurchasedApp(parsed.data);
      
      await storage.createActivityLog({
        action: "app_purchased",
        category: "marketplace",
        details: `App purchased: ${purchase.appName} by ${purchase.userEmail}`,
        severity: "info",
      });
      
      res.status(201).json(purchase);
    } catch (error) {
      console.error("Error creating purchase:", error);
      res.status(500).json({ error: "Failed to create purchase" });
    }
  });

  // Get marketplace apps (available for purchase)
  app.get("/api/marketplace/apps", async (req, res) => {
    try {
      const { category } = req.query;
      
      // TODO: Move this to a database table (e.g., 'available_apps') for easier management
      // and dynamic pricing updates. For production, create an admin interface to manage apps.
      const apps = [
        // AI Apps
        { id: "ai-art", name: "AI Art Generator", category: "creative", price: 9.99 },
        { id: "music-ai", name: "Music Composer AI", category: "creative", price: 12.99 },
        { id: "video-ai", name: "Video Editor AI", category: "creative", price: 14.99 },
        { id: "design-ai", name: "Design Assistant", category: "creative", price: 8.99 },
        { id: "chatbot", name: "Smart Chatbot", category: "ai", price: 11.99 },
        { id: "translator", name: "AI Translator", category: "ai", price: 7.99 },
        { id: "writer", name: "Content Writer AI", category: "ai", price: 13.99 },
        { id: "analyzer", name: "Data Analyzer", category: "ai", price: 10.99 },
        { id: "voice-ai", name: "Voice Synthesis", category: "ai", price: 9.99 },
        { id: "threat-detect", name: "Threat Detector", category: "security", price: 14.99 },
        { id: "fraud-guard", name: "Fraud Guard", category: "security", price: 12.99 },
        { id: "privacy-shield", name: "Privacy Shield", category: "security", price: 11.99 },
        { id: "lead-gen", name: "Lead Generator", category: "sales", price: 13.99 },
        { id: "sales-predict", name: "Sales Predictor", category: "sales", price: 12.99 },
        { id: "email-auto", name: "Email Automation", category: "sales", price: 10.99 },
        { id: "crm-ai", name: "CRM Assistant", category: "sales", price: 14.99 },
        { id: "price-opt", name: "Price Optimizer", category: "sales", price: 11.99 },
        { id: "market-intel", name: "Market Intelligence", category: "sales", price: 13.99 },
      ];
      
      const filtered = category 
        ? apps.filter(app => app.category === category)
        : apps;
      
      res.json(filtered);
    } catch (error) {
      console.error("Error fetching marketplace apps:", error);
      res.status(500).json({ error: "Failed to fetch apps" });
    }
  });

  // ===== GAMIFICATION =====
  
  // Get user's gamification progress
  app.get("/api/gamification/progress", async (req, res) => {
    try {
      const { userEmail } = req.query;
      if (!userEmail || typeof userEmail !== 'string') {
        return res.status(400).json({ error: "User email required" });
      }
      
      let progress = await storage.getGamificationProgress(userEmail);
      
      // Create default progress if doesn't exist
      if (!progress) {
        progress = await storage.createGamificationProgress({
          userEmail,
          userName: userEmail.split('@')[0],
          totalPoints: 0,
          currentLevel: 1,
          currentStreak: 0,
          longestStreak: 0,
        });
      }
      
      res.json(progress);
    } catch (error) {
      console.error("Error fetching gamification progress:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  // Complete a challenge
  app.post("/api/gamification/challenge/complete", async (req, res) => {
    try {
      const parsed = insertChallengeCompletionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid challenge data", 
          details: parsed.error 
        });
      }
      
      const completion = await storage.createChallengeCompletion(parsed.data);
      
      // Update gamification progress
      const progress = await storage.updateGamificationPoints(
        parsed.data.userEmail,
        parsed.data.pointsEarned
      );
      
      await storage.createActivityLog({
        action: "challenge_completed",
        category: "gamification",
        details: `Challenge ${parsed.data.challengeId} completed by ${parsed.data.userEmail} (+${parsed.data.pointsEarned} points)`,
        severity: "info",
      });
      
      res.status(201).json({ completion, progress });
    } catch (error) {
      console.error("Error completing challenge:", error);
      res.status(500).json({ error: "Failed to complete challenge" });
    }
  });

  // Get leaderboard
  app.get("/api/gamification/leaderboard", async (req, res) => {
    try {
      const { limit = "10" } = req.query;
      const leaderboard = await storage.getGamificationLeaderboard(parseInt(limit as string));
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // Update achievement unlock
  app.post("/api/gamification/achievement/unlock", async (req, res) => {
    try {
      const { userEmail, achievementId } = req.body;
      if (!userEmail || !achievementId) {
        return res.status(400).json({ error: "User email and achievement ID required" });
      }
      
      const progress = await storage.unlockAchievement(userEmail, achievementId);
      
      await storage.createActivityLog({
        action: "achievement_unlocked",
        category: "gamification",
        details: `Achievement ${achievementId} unlocked by ${userEmail}`,
        severity: "info",
      });
      
      res.json(progress);
    } catch (error) {
      console.error("Error unlocking achievement:", error);
      res.status(500).json({ error: "Failed to unlock achievement" });
    }
  });
}
