import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, CreditCard, Zap } from "lucide-react";

const plans = [
  {
    id: "bronze",
    name: "Bronze",
    duration: "3 Months",
    price: 55,
    monthlyPrice: 18.33,
    features: [
      "All core features",
      "Up to 100 transactions/month",
      "Basic reporting",
      "Email support",
    ],
  },
  {
    id: "silver",
    name: "Silver",
    duration: "6 Months",
    price: 100,
    monthlyPrice: 16.67,
    features: [
      "All core features",
      "Up to 500 transactions/month",
      "Advanced reporting",
      "Priority support",
    ],
    popular: true,
  },
  {
    id: "gold",
    name: "Gold",
    duration: "1 Year",
    price: 180,
    monthlyPrice: 15,
    features: [
      "All core features",
      "Unlimited transactions",
      "Custom reports",
      "24/7 phone support",
    ],
  },
  {
    id: "platinum",
    name: "Platinum",
    duration: "Custom",
    price: 30,
    monthlyPrice: 30,
    features: [
      "All core features",
      "Unlimited everything",
      "Dedicated account manager",
      "API access",
    ],
  },
];

export default function Subscription() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  const subscribeMutation = useMutation({
    mutationFn: async (planId: string) => {
      const selectedPlan = plans.find(p => p.id === planId);
      if (!selectedPlan) throw new Error("Invalid plan");
      
      await apiRequest("POST", "/api/subscription/subscribe", { 
        plan: planId,
        amount: selectedPlan.price,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "Subscription activated successfully!",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to activate subscription",
        variant: "destructive",
      });
    },
  });

  const currentPlan = user?.subscriptionPlan || "free";
  const currentStatus = user?.subscriptionStatus || "inactive";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Subscription</h1>
        <p className="text-muted-foreground">Manage your subscription plan</p>
      </div>

      {currentPlan !== "free" && currentStatus === "active" && (
        <Card className="border-primary">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6 text-primary" />
              <div>
                <CardTitle>Current Plan: {currentPlan.toUpperCase()}</CardTitle>
                <CardDescription>
                  Status: <Badge variant="default">Active</Badge>
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {user?.subscriptionExpiresAt && (
                <>Expires on: {new Date(user.subscriptionExpiresAt).toLocaleDateString()}</>
              )}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={`relative hover-elevate ${plan.popular ? "border-primary shadow-lg" : ""} ${
              currentPlan === plan.id ? "border-primary bg-primary/5" : ""
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
              </div>
            )}
            {currentPlan === plan.id && (
              <div className="absolute -top-3 right-4">
                <Badge variant="default">Current Plan</Badge>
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
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full"
                variant={plan.popular || currentPlan === plan.id ? "default" : "outline"}
                disabled={currentPlan === plan.id || subscribeMutation.isPending}
                onClick={() => subscribeMutation.mutate(plan.id)}
                data-testid={`button-subscribe-${plan.id}`}
              >
                {currentPlan === plan.id ? (
                  "Current Plan"
                ) : subscribeMutation.isPending ? (
                  "Processing..."
                ) : (
                  <>
                    <CreditCard className="h-4 w-4 mr-2" />
                    Choose {plan.name}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Information</CardTitle>
          <CardDescription>Note: This is a demo platform with simulated payments</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            All subscription payments are simulated for demonstration purposes. In a production environment,
            this would integrate with a real payment processor like Stripe for secure payment handling.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
