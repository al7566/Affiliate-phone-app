import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, Calculator, Eye, FolderKanban, TrendingUp, Check, Sparkles } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface PricingTier {
  id: string;
  name: string;
  price: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

export default function ResinIndustry() {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  const pricingTiers: PricingTier[] = [
    {
      id: "starter",
      name: "Starter",
      price: "$149",
      features: [
        "Design Studio (Basic)",
        "Cost Calculator",
        "5 Project Slots",
        "Basic Templates",
        "Email Support",
        "Standard Export"
      ],
      cta: "Get Started"
    },
    {
      id: "business",
      name: "Business",
      price: "$299",
      features: [
        "Design Studio (Advanced)",
        "AR Preview Tool",
        "Unlimited Projects",
        "Premium Templates",
        "Project Management Suite",
        "Client Portal",
        "Priority Support",
        "Custom Branding",
        "Analytics Dashboard"
      ],
      highlighted: true,
      cta: "Start Free Trial"
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "Custom",
      features: [
        "Everything in Business",
        "Multi-location Support",
        "Team Collaboration",
        "API Access",
        "Custom Integration",
        "Dedicated Account Manager",
        "Training & Onboarding",
        "SLA Guarantee",
        "White Label Option"
      ],
      cta: "Contact Sales"
    }
  ];

  const features = [
    {
      icon: Palette,
      title: "Design Studio",
      description: "Create stunning resin designs with intuitive tools and 1000+ color combinations",
      benefits: [
        "Drag & drop interface",
        "Real-time preview",
        "Color mixing simulator",
        "Pattern libraries"
      ]
    },
    {
      icon: Calculator,
      title: "Cost Calculator",
      description: "Accurate material cost estimation for resin projects of any size",
      benefits: [
        "Material quantity calculator",
        "Pricing optimization",
        "Profit margin analysis",
        "Supplier price comparison"
      ]
    },
    {
      icon: Eye,
      title: "AR Preview",
      description: "Show clients how designs will look in their space using augmented reality",
      benefits: [
        "Mobile AR viewing",
        "Scale adjustment",
        "Lighting simulation",
        "Share with clients"
      ]
    },
    {
      icon: FolderKanban,
      title: "Project Management",
      description: "Track projects from quote to completion with comprehensive management tools",
      benefits: [
        "Timeline tracking",
        "Client communication",
        "Document storage",
        "Task automation"
      ]
    }
  ];

  const handlePurchase = (tier: PricingTier) => {
    setSelectedTier(tier.id);
    toast({
      title: "Processing Selection",
      description: `${tier.name} plan - ${tier.price}${tier.price !== "Custom" ? "/month" : ""}`,
    });
    // TODO: Integrate with payment API
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className={`flex-1 ${isMobile ? 'pt-16' : ''}`}>
        <div className="container mx-auto p-6 space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <Badge className="mb-2" variant="secondary">
              <Sparkles className="w-3 h-3 mr-1" />
              Professional Resin Business Software
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Resin Industry Solutions
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Complete software suite for resin flooring and art businesses
            </p>
          </div>

          {/* Features Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <div className="p-3 rounded-lg bg-primary/10">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl">{feature.title}</CardTitle>
                        <CardDescription className="mt-2">
                          {feature.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {feature.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Pricing Section */}
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">Choose Your Plan</h2>
              <p className="text-muted-foreground">
                Select the perfect plan for your resin business
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pricingTiers.map((tier) => (
                <Card 
                  key={tier.id}
                  className={`relative ${
                    tier.highlighted 
                      ? 'border-primary shadow-lg scale-105' 
                      : ''
                  }`}
                >
                  {tier.highlighted && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <Badge className="px-4 py-1">Most Popular</Badge>
                    </div>
                  )}
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">{tier.name}</CardTitle>
                    <div className="mt-4">
                      <div className="text-4xl font-bold">{tier.price}</div>
                      {tier.price !== "Custom" && (
                        <div className="text-sm text-muted-foreground mt-1">per month</div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <ul className="space-y-3">
                      {tier.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button 
                      className="w-full"
                      variant={tier.highlighted ? "default" : "outline"}
                      size="lg"
                      onClick={() => handlePurchase(tier)}
                      disabled={selectedTier === tier.id}
                    >
                      {selectedTier === tier.id ? "Processing..." : tier.cta}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Use Cases */}
          <Card>
            <CardHeader>
              <CardTitle>Perfect For</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="font-semibold flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Resin Flooring Contractors
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Design, quote, and manage epoxy flooring projects with precision
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="font-semibold flex items-center gap-2">
                    <Palette className="w-5 h-5 text-primary" />
                    Resin Artists
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Create and sell custom resin art pieces with professional tools
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="font-semibold flex items-center gap-2">
                    <FolderKanban className="w-5 h-5 text-primary" />
                    Business Managers
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Streamline operations and track profitability across all projects
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CTA Section */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-8 text-center space-y-4">
              <h3 className="text-2xl font-bold">Ready to Transform Your Business?</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Join hundreds of resin professionals using our platform to design, quote, and deliver amazing projects
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button size="lg" onClick={() => handlePurchase(pricingTiers[1])}>
                  Start Free Trial
                </Button>
                <Button size="lg" variant="outline">
                  Schedule Demo
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
