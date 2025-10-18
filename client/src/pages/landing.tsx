import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, FileText, Users, Building2, Check } from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: TrendingUp,
      title: "Expense & Income Tracking",
      description: "Monitor all your business transactions in one place with detailed categorization.",
    },
    {
      icon: FileText,
      title: "Invoice Management",
      description: "Create, send, and track invoices with ease. Never miss a payment again.",
    },
    {
      icon: Users,
      title: "Payroll Management",
      description: "Handle employee salaries, deductions, and tax calculations effortlessly.",
    },
    {
      icon: Building2,
      title: "Organization Discovery",
      description: "Find and connect with potential partners and investment opportunities.",
    },
  ];

  const plans = [
    {
      name: "Bronze",
      duration: "3 Months",
      price: 55,
      monthlyPrice: 18.33,
      features: ["All core features", "Up to 100 transactions/month", "Basic reporting", "Email support"],
    },
    {
      name: "Silver",
      duration: "6 Months",
      price: 100,
      monthlyPrice: 16.67,
      features: ["All core features", "Up to 500 transactions/month", "Advanced reporting", "Priority support"],
      popular: true,
    },
    {
      name: "Gold",
      duration: "1 Year",
      price: 180,
      monthlyPrice: 15,
      features: ["All core features", "Unlimited transactions", "Custom reports", "24/7 phone support"],
    },
    {
      name: "Platinum",
      duration: "Custom",
      price: 30,
      monthlyPrice: 30,
      features: ["All core features", "Unlimited everything", "Dedicated account manager", "API access"],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Finance Management for Growing SMEs
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              Track expenses, manage invoices, handle payroll, and discover partnership opportunities—all in one powerful platform designed for small and medium enterprises.
            </p>
            <Button
              size="lg"
              className="text-lg px-8"
              onClick={() => {
                window.location.href = "/api/login";
              }}
              data-testid="button-get-started"
            >
              Get Started
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need to Manage Your Finances</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive tools designed to streamline your financial operations and help your business grow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover-elevate">
              <CardHeader>
                <feature.icon className="h-12 w-12 mb-4 text-primary" />
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Pricing Section */}
      <div className="bg-muted/30 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that fits your business needs. All plans include our core features.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan, index) => (
              <Card
                key={index}
                className={`relative hover-elevate ${plan.popular ? "border-primary shadow-lg" : ""}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.duration}</CardDescription>
                  <div className="mt-4">
                    <span className="text-3xl font-bold font-mono">${plan.price}</span>
                    {plan.duration !== "Custom" && (
                      <p className="text-sm text-muted-foreground mt-1">
                        ${plan.monthlyPrice.toFixed(2)}/month
                      </p>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full mt-6"
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => {
                      window.location.href = "/api/login";
                    }}
                    data-testid={`button-plan-${plan.name.toLowerCase()}`}
                  >
                    Choose {plan.name}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Take Control of Your Finances?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join hundreds of SMEs already using GrowthSteer to manage their finances efficiently.
          </p>
          <Button
            size="lg"
            className="text-lg px-8"
            onClick={() => {
              window.location.href = "/api/login";
            }}
            data-testid="button-start-free"
          >
            Start Your Journey
          </Button>
        </div>
      </div>
    </div>
  );
}
