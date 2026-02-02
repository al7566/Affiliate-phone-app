import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, TrendingUp, Shield, DollarSign, Activity, Zap, Play, Pause, Settings } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface AIApp {
  id: string;
  name: string;
  category: string;
  status: "running" | "paused" | "stopped";
  revenue: number;
  price: number;
  users: number;
  uptime: number;
  description: string;
}

export default function AIDashboard() {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const aiApps: AIApp[] = [
    // Creative Apps
    { id: "ai-art", name: "AI Art Generator", category: "creative", status: "running", revenue: 892, price: 9.99, users: 1243, uptime: 99.8, description: "Generate stunning artwork with AI" },
    { id: "music-ai", name: "Music Composer AI", category: "creative", status: "running", revenue: 756, price: 12.99, users: 987, uptime: 99.5, description: "Create original music compositions" },
    { id: "video-ai", name: "Video Editor AI", category: "creative", status: "running", revenue: 1234, price: 14.99, users: 1654, uptime: 99.9, description: "Automated video editing and enhancement" },
    { id: "design-ai", name: "Design Assistant", category: "creative", status: "running", revenue: 678, price: 8.99, users: 892, uptime: 99.7, description: "AI-powered design suggestions" },
    
    // AI Tools
    { id: "chatbot", name: "Smart Chatbot", category: "ai", status: "running", revenue: 1456, price: 11.99, users: 2341, uptime: 99.9, description: "Intelligent customer support bot" },
    { id: "translator", name: "AI Translator", category: "ai", status: "running", revenue: 934, price: 7.99, users: 1567, uptime: 99.6, description: "Real-time language translation" },
    { id: "writer", name: "Content Writer AI", category: "ai", status: "running", revenue: 1123, price: 13.99, users: 1789, uptime: 99.8, description: "Automated content generation" },
    { id: "analyzer", name: "Data Analyzer", category: "ai", status: "running", revenue: 845, price: 10.99, users: 1123, uptime: 99.4, description: "Advanced data analysis and insights" },
    { id: "voice-ai", name: "Voice Synthesis", category: "ai", status: "running", revenue: 723, price: 9.99, users: 945, uptime: 99.7, description: "Natural voice generation" },
    
    // Security Apps
    { id: "threat-detect", name: "Threat Detector", category: "security", status: "running", revenue: 1567, price: 14.99, users: 2134, uptime: 99.9, description: "AI-powered threat detection" },
    { id: "fraud-guard", name: "Fraud Guard", category: "security", status: "running", revenue: 1345, price: 12.99, users: 1876, uptime: 99.8, description: "Prevent fraudulent activities" },
    { id: "privacy-shield", name: "Privacy Shield", category: "security", status: "running", revenue: 998, price: 11.99, users: 1456, uptime: 99.6, description: "Privacy protection and monitoring" },
    
    // Sales Apps
    { id: "lead-gen", name: "Lead Generator", category: "sales", status: "running", revenue: 1678, price: 13.99, users: 2456, uptime: 99.9, description: "AI-powered lead generation" },
    { id: "sales-predict", name: "Sales Predictor", category: "sales", status: "running", revenue: 1234, price: 12.99, users: 1789, uptime: 99.7, description: "Predict sales trends and opportunities" },
    { id: "email-auto", name: "Email Automation", category: "sales", status: "running", revenue: 945, price: 10.99, users: 1345, uptime: 99.5, description: "Automated email campaigns" },
    { id: "crm-ai", name: "CRM Assistant", category: "sales", status: "running", revenue: 1456, price: 14.99, users: 2123, uptime: 99.8, description: "Intelligent CRM management" },
    { id: "price-opt", name: "Price Optimizer", category: "sales", status: "running", revenue: 867, price: 11.99, users: 1234, uptime: 99.6, description: "Dynamic pricing optimization" },
    { id: "market-intel", name: "Market Intelligence", category: "sales", status: "running", revenue: 1123, price: 13.99, users: 1678, uptime: 99.7, description: "Market analysis and insights" },
  ];

  const categories = [
    { id: "all", name: "All Apps", count: aiApps.length },
    { id: "creative", name: "Creative", count: aiApps.filter(a => a.category === "creative").length },
    { id: "ai", name: "AI Tools", count: aiApps.filter(a => a.category === "ai").length },
    { id: "security", name: "Security", count: aiApps.filter(a => a.category === "security").length },
    { id: "sales", name: "Sales", count: aiApps.filter(a => a.category === "sales").length },
  ];

  const filteredApps = activeCategory === "all" 
    ? aiApps 
    : aiApps.filter(app => app.category === activeCategory);

  const totalRevenue = aiApps.reduce((sum, app) => sum + app.revenue, 0);
  const totalUsers = aiApps.reduce((sum, app) => sum + app.users, 0);
  const avgUptime = aiApps.reduce((sum, app) => sum + app.uptime, 0) / aiApps.length;

  const handleToggleApp = (appId: string) => {
    toast({
      title: "App Status Updated",
      description: `Managing app ${appId}`,
    });
    // TODO: Implement app control logic
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className={`flex-1 ${isMobile ? 'pt-16' : ''}`}>
        <div className="container mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Bot className="w-8 h-8 text-primary" />
              AI Master Dashboard
            </h1>
            <p className="text-muted-foreground">
              Autonomous management of 18+ AI-powered applications
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Total Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Monthly recurring</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Active Apps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{aiApps.filter(a => a.status === "running").length}</div>
                <p className="text-xs text-muted-foreground">of {aiApps.length} total</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Total Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Active subscribers</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Avg Uptime
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgUptime.toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">System reliability</p>
              </CardContent>
            </Card>
          </div>

          {/* Category Filter */}
          <Tabs value={activeCategory} onValueChange={setActiveCategory}>
            <TabsList className="grid w-full grid-cols-5">
              {categories.map(cat => (
                <TabsTrigger key={cat.id} value={cat.id}>
                  {cat.name} ({cat.count})
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={activeCategory} className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredApps.map((app) => (
                  <Card key={app.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{app.name}</CardTitle>
                          <CardDescription className="mt-1">{app.description}</CardDescription>
                        </div>
                        <Badge variant={app.status === "running" ? "default" : "secondary"}>
                          {app.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Metrics */}
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <div className="text-muted-foreground">Revenue</div>
                          <div className="font-semibold">${app.revenue}/mo</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Price</div>
                          <div className="font-semibold">${app.price}/mo</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Users</div>
                          <div className="font-semibold">{app.users.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Uptime</div>
                          <div className="font-semibold">{app.uptime}%</div>
                        </div>
                      </div>

                      {/* Uptime Progress */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">System Health</span>
                          <span className="font-medium">{app.uptime}%</span>
                        </div>
                        <Progress value={app.uptime} className="h-2" />
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1"
                          onClick={() => handleToggleApp(app.id)}
                        >
                          {app.status === "running" ? (
                            <><Pause className="w-4 h-4 mr-1" /> Pause</>
                          ) : (
                            <><Play className="w-4 h-4 mr-1" /> Start</>
                          )}
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Settings className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* System Info */}
          <Card>
            <CardHeader>
              <CardTitle>Autonomous Management Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-start gap-2">
                  <Shield className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Auto-Scaling</div>
                    <div className="text-muted-foreground">Dynamic resource allocation</div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Activity className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Performance Optimization</div>
                    <div className="text-muted-foreground">Real-time monitoring and tuning</div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <TrendingUp className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Revenue Analytics</div>
                    <div className="text-muted-foreground">Detailed earnings tracking</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
