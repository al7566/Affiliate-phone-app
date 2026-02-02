import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, HardHat, Ruler, Calendar, FileText, Users, DollarSign } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ConstructionApp {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  features: string[];
  price: number;
  category: string;
}

export default function ConstructionApps() {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [selectedApps, setSelectedApps] = useState<string[]>([]);

  const apps: ConstructionApp[] = [
    {
      id: "estimator",
      name: "Project Estimator Pro",
      description: "Accurate cost estimation and material calculations for construction projects",
      icon: DollarSign,
      features: [
        "Material cost calculator",
        "Labor cost estimation",
        "Profit margin calculator",
        "Custom templates",
        "PDF export",
        "Cloud sync"
      ],
      price: 29.99,
      category: "Planning"
    },
    {
      id: "scheduler",
      name: "Construction Scheduler",
      description: "Advanced project scheduling and timeline management",
      icon: Calendar,
      features: [
        "Gantt chart views",
        "Task dependencies",
        "Team assignments",
        "Milestone tracking",
        "Calendar integration",
        "Mobile app access"
      ],
      price: 39.99,
      category: "Management"
    },
    {
      id: "blueprint",
      name: "Blueprint Manager",
      description: "Digital blueprint storage and markup tools",
      icon: FileText,
      features: [
        "Cloud storage",
        "Annotation tools",
        "Version control",
        "Share with team",
        "Mobile viewing",
        "Print optimization"
      ],
      price: 34.99,
      category: "Documents"
    },
    {
      id: "safety",
      name: "Safety Compliance Suite",
      description: "OSHA compliance tracking and safety management",
      icon: HardHat,
      features: [
        "OSHA checklist",
        "Incident reporting",
        "Safety training tracker",
        "Equipment inspection logs",
        "Compliance alerts",
        "Audit reports"
      ],
      price: 44.99,
      category: "Safety"
    },
    {
      id: "measurement",
      name: "Field Measurement Tool",
      description: "Mobile-first measurement and surveying application",
      icon: Ruler,
      features: [
        "AR measurement",
        "Photo documentation",
        "GPS location tagging",
        "Area calculations",
        "Export to CAD",
        "Offline mode"
      ],
      price: 29.99,
      category: "Field Work"
    },
    {
      id: "crew",
      name: "Crew Management Hub",
      description: "Workforce scheduling and time tracking",
      icon: Users,
      features: [
        "Time clock app",
        "Crew scheduling",
        "Payroll integration",
        "Skills tracking",
        "Communication tools",
        "Performance metrics"
      ],
      price: 59.99,
      category: "HR"
    }
  ];

  const bundlePrice = 149.99;
  const totalIndividualPrice = apps.reduce((sum, app) => sum + app.price, 0);
  const savings = totalIndividualPrice - bundlePrice;

  const handlePurchaseBundle = () => {
    toast({
      title: "Processing Bundle Purchase",
      description: `Complete Construction Suite - $${bundlePrice}/month`,
    });
    // TODO: Integrate with payment API
  };

  const handlePurchaseIndividual = (app: ConstructionApp) => {
    toast({
      title: "Processing Purchase",
      description: `${app.name} - $${app.price}/month`,
    });
    // TODO: Integrate with payment API
  };

  const toggleAppSelection = (appId: string) => {
    setSelectedApps(prev => 
      prev.includes(appId) 
        ? prev.filter(id => id !== appId)
        : [...prev, appId]
    );
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className={`flex-1 ${isMobile ? 'pt-16' : ''}`}>
        <div className="container mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <HardHat className="w-8 h-8 text-primary" />
              Construction Apps Marketplace
            </h1>
            <p className="text-muted-foreground">
              Professional construction management software suite
            </p>
          </div>

          {/* Bundle Offer */}
          <Card className="border-primary bg-primary/5">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">Complete Construction Suite</CardTitle>
                  <CardDescription className="mt-2">
                    Get all 6 professional apps in one package
                  </CardDescription>
                </div>
                <Badge className="text-lg px-4 py-2" variant="default">
                  Save ${savings.toFixed(2)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="text-sm text-muted-foreground line-through">
                    ${totalIndividualPrice.toFixed(2)}/month individual
                  </div>
                  <div className="text-4xl font-bold">${bundlePrice}/month</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    All apps included • Cancel anytime
                  </div>
                </div>
                <Button size="lg" onClick={handlePurchaseBundle}>
                  Get Complete Suite
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-4 border-t">
                {apps.map(app => (
                  <div key={app.id} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary" />
                    <span>{app.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Individual Apps */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Individual Apps</h2>
              <p className="text-sm text-muted-foreground">
                Or purchase apps individually
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {apps.map((app) => {
                const Icon = app.icon;
                const isSelected = selectedApps.includes(app.id);
                
                return (
                  <Card 
                    key={app.id} 
                    className={`hover:shadow-lg transition-all cursor-pointer ${
                      isSelected ? 'border-primary' : ''
                    }`}
                    onClick={() => toggleAppSelection(app.id)}
                  >
                    <CardHeader>
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-lg">{app.name}</CardTitle>
                            <Badge variant="secondary">{app.category}</Badge>
                          </div>
                          <CardDescription className="mt-1">
                            {app.description}
                          </CardDescription>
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
                              <Check className="w-3 h-3 text-green-500" />
                              <span className="text-muted-foreground">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Price & CTA */}
                      <div className="pt-4 border-t flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold">${app.price}</div>
                          <div className="text-xs text-muted-foreground">per month</div>
                        </div>
                        <Button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePurchaseIndividual(app);
                          }}
                          variant={isSelected ? "default" : "outline"}
                        >
                          {isSelected ? "Selected" : "Purchase"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Bottom CTA */}
          {selectedApps.length > 0 && (
            <Card className="sticky bottom-4 border-primary shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">
                      {selectedApps.length} app{selectedApps.length > 1 ? 's' : ''} selected
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Total: ${apps.filter(a => selectedApps.includes(a.id)).reduce((sum, a) => sum + a.price, 0).toFixed(2)}/month
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setSelectedApps([])}>
                      Clear
                    </Button>
                    <Button>
                      Purchase Selected
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
