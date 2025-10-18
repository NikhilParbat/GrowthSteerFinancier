import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, PiggyBank } from "lucide-react";
import type { Budget, InsertBudget } from "@shared/schema";

export default function Budgets() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [open, setOpen] = useState(false);
  
  const currentDate = new Date();
  const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
  const currentYear = currentDate.getFullYear();
  
  const [formData, setFormData] = useState<Partial<InsertBudget>>({
    category: "",
    budgetAmount: "",
    spentAmount: "0",
    month: currentMonth,
    year: currentYear,
  });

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

  const { data: budgets, isLoading: budgetsLoading } = useQuery<Budget[]>({
    queryKey: ["/api/budgets"],
    enabled: isAuthenticated,
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertBudget) => {
      await apiRequest("POST", "/api/budgets", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/budgets"] });
      toast({
        title: "Success",
        description: "Budget created successfully",
      });
      setOpen(false);
      setFormData({
        category: "",
        budgetAmount: "",
        spentAmount: "0",
        month: currentMonth,
        year: currentYear,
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
        description: "Failed to create budget",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    
    createMutation.mutate({
      userId: user.id,
      category: formData.category as string,
      budgetAmount: formData.budgetAmount as string,
      spentAmount: formData.spentAmount as string,
      month: formData.month as string,
      year: formData.year as number,
    });
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return "bg-red-600";
    if (percentage >= 70) return "bg-yellow-600";
    return "bg-green-600";
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Budgets</h1>
          <p className="text-muted-foreground">Set and track your spending limits</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-budget">
              <Plus className="h-5 w-5 mr-2" />
              Create Budget
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Budget</DialogTitle>
              <DialogDescription>Set a spending limit for a category</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Marketing, Office Supplies"
                  data-testid="input-budget-category"
                />
              </div>
              <div>
                <Label htmlFor="budgetAmount">Budget Amount ($)</Label>
                <Input
                  id="budgetAmount"
                  type="number"
                  step="0.01"
                  required
                  value={formData.budgetAmount}
                  onChange={(e) => setFormData({ ...formData, budgetAmount: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-budget-amount"
                />
              </div>
              <div>
                <Label htmlFor="spentAmount">Amount Spent So Far ($)</Label>
                <Input
                  id="spentAmount"
                  type="number"
                  step="0.01"
                  required
                  value={formData.spentAmount}
                  onChange={(e) => setFormData({ ...formData, spentAmount: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-spent-amount"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="month">Month</Label>
                  <Input
                    id="month"
                    required
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                    data-testid="input-budget-month"
                  />
                </div>
                <div>
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    type="number"
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    data-testid="input-budget-year"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit-budget">
                {createMutation.isPending ? "Creating..." : "Create Budget"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Budgets</CardTitle>
          <CardDescription>Track your spending against budget limits</CardDescription>
        </CardHeader>
        <CardContent>
          {budgetsLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading budgets...</div>
          ) : !budgets || budgets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No budgets created yet. Click "Create Budget" to set spending limits.
            </div>
          ) : (
            <div className="space-y-4">
              {budgets.map((budget) => {
                const budgetAmount = parseFloat(budget.budgetAmount);
                const spentAmount = parseFloat(budget.spentAmount);
                const remaining = budgetAmount - spentAmount;
                const percentage = (spentAmount / budgetAmount) * 100;
                
                return (
                  <div
                    key={budget.id}
                    className="p-6 border rounded-lg hover-elevate"
                    data-testid={`budget-item-${budget.id}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <PiggyBank className="h-5 w-5 text-primary" />
                          <h3 className="text-lg font-semibold">{budget.category}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {budget.month} {budget.year}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Remaining</p>
                        <p className={`text-xl font-mono font-bold ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          ${remaining.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          ${spentAmount.toFixed(2)} / ${budgetAmount.toFixed(2)}
                        </span>
                        <span className="font-medium">{percentage.toFixed(1)}%</span>
                      </div>
                      <Progress value={Math.min(percentage, 100)} className="h-3" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
