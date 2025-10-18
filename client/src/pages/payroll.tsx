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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Users } from "lucide-react";
import type { Payroll, InsertPayroll } from "@shared/schema";

export default function PayrollPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<InsertPayroll>>({
    employeeName: "",
    position: "",
    grossSalary: "",
    deductions: "0",
    netSalary: "",
    paymentDate: new Date().toISOString().split("T")[0],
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

  const { data: payroll, isLoading: payrollLoading } = useQuery<Payroll[]>({
    queryKey: ["/api/payroll"],
    enabled: isAuthenticated,
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertPayroll) => {
      await apiRequest("POST", "/api/payroll", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payroll"] });
      toast({
        title: "Success",
        description: "Payroll entry added successfully",
      });
      setOpen(false);
      setFormData({
        employeeName: "",
        position: "",
        grossSalary: "",
        deductions: "0",
        netSalary: "",
        paymentDate: new Date().toISOString().split("T")[0],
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
        description: "Failed to add payroll entry",
        variant: "destructive",
      });
    },
  });

  const calculateNet = (gross: string, deductions: string) => {
    const g = parseFloat(gross) || 0;
    const d = parseFloat(deductions) || 0;
    return (g - d).toFixed(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    
    const netSalary = calculateNet(formData.grossSalary || "0", formData.deductions || "0");
    
    createMutation.mutate({
      userId: user.id,
      employeeName: formData.employeeName as string,
      position: formData.position as string,
      grossSalary: formData.grossSalary as string,
      deductions: formData.deductions as string,
      netSalary,
      paymentDate: formData.paymentDate as string,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Payroll</h1>
          <p className="text-muted-foreground">Manage employee salaries and payments</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-payroll">
              <Plus className="h-5 w-5 mr-2" />
              Add Payment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Payroll Entry</DialogTitle>
              <DialogDescription>Record employee payment details</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="employeeName">Employee Name</Label>
                <Input
                  id="employeeName"
                  required
                  value={formData.employeeName}
                  onChange={(e) => setFormData({ ...formData, employeeName: e.target.value })}
                  data-testid="input-employee-name"
                />
              </div>
              <div>
                <Label htmlFor="position">Position</Label>
                <Input
                  id="position"
                  required
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  data-testid="input-employee-position"
                />
              </div>
              <div>
                <Label htmlFor="grossSalary">Gross Salary ($)</Label>
                <Input
                  id="grossSalary"
                  type="number"
                  step="0.01"
                  required
                  value={formData.grossSalary}
                  onChange={(e) => setFormData({ ...formData, grossSalary: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-gross-salary"
                />
              </div>
              <div>
                <Label htmlFor="deductions">Deductions ($)</Label>
                <Input
                  id="deductions"
                  type="number"
                  step="0.01"
                  required
                  value={formData.deductions}
                  onChange={(e) => setFormData({ ...formData, deductions: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-deductions"
                />
              </div>
              <div>
                <Label>Net Salary</Label>
                <div className="text-2xl font-mono font-bold text-primary">
                  ${calculateNet(formData.grossSalary || "0", formData.deductions || "0")}
                </div>
              </div>
              <div>
                <Label htmlFor="paymentDate">Payment Date</Label>
                <Input
                  id="paymentDate"
                  type="date"
                  required
                  value={formData.paymentDate}
                  onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                  data-testid="input-payment-date"
                />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit-payroll">
                {createMutation.isPending ? "Adding..." : "Add Payment"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payroll Records</CardTitle>
          <CardDescription>All employee payments</CardDescription>
        </CardHeader>
        <CardContent>
          {payrollLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading payroll...</div>
          ) : !payroll || payroll.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No payroll entries yet. Click "Add Payment" to record employee payments.
            </div>
          ) : (
            <div className="space-y-3">
              {payroll.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 border rounded-lg hover-elevate"
                  data-testid={`payroll-item-${entry.id}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <Users className="h-5 w-5 text-muted-foreground" />
                        <p className="font-medium">{entry.employeeName}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">{entry.position}</p>
                      <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Gross Salary</p>
                          <p className="font-mono">${parseFloat(entry.grossSalary).toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Deductions</p>
                          <p className="font-mono text-red-600">-${parseFloat(entry.deductions).toFixed(2)}</p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">Payment Date: {entry.paymentDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Net Salary</p>
                      <p className="text-xl font-mono font-bold text-primary">
                        ${parseFloat(entry.netSalary).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
