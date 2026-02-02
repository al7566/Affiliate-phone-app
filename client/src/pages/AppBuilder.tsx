import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Check, Zap, Globe, Smartphone, Code } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface AppType {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  features: string[];
  price: number;
  monthlyRevenue: string;
  setupTime: string;
}

export default function AppBuilder() {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  const appTypes: AppType[] = [
    {
      id: "ecommerce",
      name: "E-commerce Store",
      description: "Full-featured online store with payment processing, inventory management, and analytics",
      icon: ShoppingCart,
      features: [
        "Payment Gateway Integration",
        "Inventory Management",
        "Order Tracking",
        "Customer Analytics",
        "Mobile Responsive Design",
        "SEO Optimization"
      ],
      price: 149.99,
      monthlyRevenue: "$2,500 - $5,000",
      setupTime: "3-5 business days"
    },
    {
      id: "saas",
      name: "SaaS Platform",
      description: "Subscription-based software service with user management and billing",
      icon: Zap,
      features: [
        "User Authentication",
        "Subscription Management",
        "API Integration",
        "Usage Analytics",
        "Automated Billing",
        "Multi-tier Pricing"
      ],
      price: 199.99,
      monthlyRevenue: "$3,000 - $5,000",
      setupTime: "5-7 business days"
    },
    {
      id: "mobile",
      name: "Mobile App",
      description: "Cross-platform mobile application for iOS and Android",
      icon: Smartphone,
      features: [
        "iOS & Android Support",
        "Push Notifications",
        "Offline Mode",
        "In-App Purchases",
        "Cloud Sync",
        "App Store Optimization"
      ],
      price: 299.99,
      monthlyRevenue: "$4,000 - $5,000",
      setupTime: "7-10 business days"
    },
    {
      id: "api",
      name: "API Service",
      description: "RESTful API service with documentation and rate limiting",
      icon: Code,
      features: [
        "RESTful Architecture",
        "API Documentation",
        "Rate Limiting",
        "Authentication & Security",
        "Monitoring & Logging",
        "Webhook Support"
      ],
      price: 99.99,
      monthlyRevenue: "$2,500 - $4,000",
      setupTime: "2-4 business days"
    }
  ];

  const handlePurchase = (app: AppType) => {
    setSelectedApp(app.id);
    toast({
      title: "Processing Purchase",
      description: `Initiating purchase for ${app.name} - $${app.price}/month`,
    });
    // TODO: Integrate with payment API
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className={`flex-1 ${isMobile ? 'pt-16' : ''}`}>
        <div className="container mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">App Builder</h1>
            <p className="text-muted-foreground">
              Launch professional applications with subscription-based revenue models
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Average Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$2,500 - $5,000</div>
                <p className="text-xs text-muted-foreground">Per app per month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Quick Setup</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2-10 Days</div>
                <p className="text-xs text-muted-foreground">Time to launch</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">App Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">4 Types</div>
                <p className="text-xs text-muted-foreground">Professional options</p>
              </CardContent>
            </Card>
          </div>

          {/* App Types Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {appTypes.map((app) => {
              const Icon = app.icon;
              return (
                <Card key={app.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle>{app.name}</CardTitle>
                          <CardDescription className="mt-1">{app.description}</CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Features */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold">Features</h4>
                      <ul className="space-y-1">
                        {app.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-green-500" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Metrics */}
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">
                        Revenue: {app.monthlyRevenue}/mo
                      </Badge>
                      <Badge variant="outline">
                        Setup: {app.setupTime}
                      </Badge>
                    </div>

                    {/* Pricing & CTA */}
                    <div className="pt-4 border-t flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold">${app.price}</div>
                        <div className="text-xs text-muted-foreground">per month</div>
                      </div>
                      <Button 
                        onClick={() => handlePurchase(app)}
                        disabled={selectedApp === app.id}
                      >
                        {selectedApp === app.id ? "Processing..." : "Start Building"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Additional Info */}
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle>What's Included</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Full Source Code</div>
                    <div className="text-muted-foreground">Complete access to customize</div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Payment Integration</div>
                    <div className="text-muted-foreground">Ready-to-use payment processing</div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Documentation</div>
                    <div className="text-muted-foreground">Complete setup guides</div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Technical Support</div>
                    <div className="text-muted-foreground">30 days of email support</div>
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
