// Reference: javascript_log_in_with_replit blueprint
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertExpenseSchema,
  insertIncomeSchema,
  insertInvoiceSchema,
  insertPayrollSchema,
  insertBudgetSchema,
  insertOrganizationSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware setup
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats endpoint
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const expenses = await storage.getExpenses(userId);
      const income = await storage.getIncome(userId);
      const invoices = await storage.getInvoices(userId);

      const totalIncome = income.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const totalExpenses = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const pendingInvoices = invoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue').length;
      const netProfit = totalIncome - totalExpenses;

      res.json({
        totalIncome: Math.round(totalIncome),
        totalExpenses: Math.round(totalExpenses),
        pendingInvoices,
        netProfit: Math.round(netProfit),
        incomeChange: 12.5, // Mock percentage change
        expensesChange: -5.2, // Mock percentage change
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Dashboard income trend endpoint
  app.get('/api/dashboard/income-trend', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const expenses = await storage.getExpenses(userId);
      const income = await storage.getIncome(userId);

      // Get last 6 months
      const now = new Date();
      const last6Months = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        last6Months.push({
          month: date.toLocaleString('default', { month: 'short' }),
          year: date.getFullYear(),
          monthNum: date.getMonth(),
        });
      }

      // Aggregate real data by month
      const trend = last6Months.map(({ month, year, monthNum }) => {
        const monthIncome = income
          .filter(item => {
            const itemDate = new Date(item.date);
            return itemDate.getMonth() === monthNum && itemDate.getFullYear() === year;
          })
          .reduce((sum, item) => sum + parseFloat(item.amount), 0);

        const monthExpenses = expenses
          .filter(item => {
            const itemDate = new Date(item.date);
            return itemDate.getMonth() === monthNum && itemDate.getFullYear() === year;
          })
          .reduce((sum, item) => sum + parseFloat(item.amount), 0);
        
        return {
          month,
          income: Math.round(monthIncome),
          expenses: Math.round(monthExpenses),
        };
      });

      res.json(trend);
    } catch (error) {
      console.error("Error fetching income trend:", error);
      res.status(500).json({ message: "Failed to fetch income trend" });
    }
  });

  // Dashboard expenses by category endpoint
  app.get('/api/dashboard/expenses-by-category', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const expenses = await storage.getExpenses(userId);

      // Group by category
      const categoryMap = new Map<string, number>();
      expenses.forEach(exp => {
        const current = categoryMap.get(exp.category) || 0;
        categoryMap.set(exp.category, current + parseFloat(exp.amount));
      });

      const data = Array.from(categoryMap.entries()).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: Math.round(value),
      }));

      res.json(data);
    } catch (error) {
      console.error("Error fetching expenses by category:", error);
      res.status(500).json({ message: "Failed to fetch expenses by category" });
    }
  });

  // Expenses routes
  app.get('/api/expenses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const expenses = await storage.getExpenses(userId);
      res.json(expenses);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.post('/api/expenses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertExpenseSchema.parse({ ...req.body, userId });
      const expense = await storage.createExpense(validatedData);
      res.json(expense);
    } catch (error: any) {
      console.error("Error creating expense:", error);
      res.status(400).json({ message: error.message || "Failed to create expense" });
    }
  });

  app.patch('/api/expenses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const { userId: _, ...bodyWithoutUserId } = req.body;
      const validatedData = insertExpenseSchema.partial().parse(bodyWithoutUserId);
      const expense = await storage.updateExpense(id, userId, validatedData);
      if (!expense) {
        return res.status(404).json({ message: "Expense not found or unauthorized" });
      }
      res.json(expense);
    } catch (error: any) {
      console.error("Error updating expense:", error);
      res.status(400).json({ message: error.message || "Failed to update expense" });
    }
  });

  app.delete('/api/expenses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteExpense(id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Expense not found or unauthorized" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting expense:", error);
      res.status(400).json({ message: error.message || "Failed to delete expense" });
    }
  });

  // Income routes
  app.get('/api/income', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const income = await storage.getIncome(userId);
      res.json(income);
    } catch (error) {
      console.error("Error fetching income:", error);
      res.status(500).json({ message: "Failed to fetch income" });
    }
  });

  app.post('/api/income', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertIncomeSchema.parse({ ...req.body, userId });
      const income = await storage.createIncome(validatedData);
      res.json(income);
    } catch (error: any) {
      console.error("Error creating income:", error);
      res.status(400).json({ message: error.message || "Failed to create income" });
    }
  });

  app.patch('/api/income/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const { userId: _, ...bodyWithoutUserId } = req.body;
      const validatedData = insertIncomeSchema.partial().parse(bodyWithoutUserId);
      const income = await storage.updateIncome(id, userId, validatedData);
      if (!income) {
        return res.status(404).json({ message: "Income not found or unauthorized" });
      }
      res.json(income);
    } catch (error: any) {
      console.error("Error updating income:", error);
      res.status(400).json({ message: error.message || "Failed to update income" });
    }
  });

  app.delete('/api/income/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteIncome(id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Income not found or unauthorized" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting income:", error);
      res.status(400).json({ message: error.message || "Failed to delete income" });
    }
  });

  // Invoice routes
  app.get('/api/invoices', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const invoices = await storage.getInvoices(userId);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.post('/api/invoices', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertInvoiceSchema.parse({ ...req.body, userId });
      const invoice = await storage.createInvoice(validatedData);
      res.json(invoice);
    } catch (error: any) {
      console.error("Error creating invoice:", error);
      res.status(400).json({ message: error.message || "Failed to create invoice" });
    }
  });

  app.patch('/api/invoices/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const { userId: _, ...bodyWithoutUserId } = req.body;
      const validatedData = insertInvoiceSchema.partial().parse(bodyWithoutUserId);
      const invoice = await storage.updateInvoice(id, userId, validatedData);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found or unauthorized" });
      }
      res.json(invoice);
    } catch (error: any) {
      console.error("Error updating invoice:", error);
      res.status(400).json({ message: error.message || "Failed to update invoice" });
    }
  });

  app.delete('/api/invoices/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteInvoice(id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Invoice not found or unauthorized" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting invoice:", error);
      res.status(400).json({ message: error.message || "Failed to delete invoice" });
    }
  });

  // Payroll routes
  app.get('/api/payroll', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const payroll = await storage.getPayroll(userId);
      res.json(payroll);
    } catch (error) {
      console.error("Error fetching payroll:", error);
      res.status(500).json({ message: "Failed to fetch payroll" });
    }
  });

  app.post('/api/payroll', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPayrollSchema.parse({ ...req.body, userId });
      const payroll = await storage.createPayroll(validatedData);
      res.json(payroll);
    } catch (error: any) {
      console.error("Error creating payroll:", error);
      res.status(400).json({ message: error.message || "Failed to create payroll" });
    }
  });

  app.patch('/api/payroll/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const { userId: _, ...bodyWithoutUserId } = req.body;
      const validatedData = insertPayrollSchema.partial().parse(bodyWithoutUserId);
      const payroll = await storage.updatePayroll(id, userId, validatedData);
      if (!payroll) {
        return res.status(404).json({ message: "Payroll not found or unauthorized" });
      }
      res.json(payroll);
    } catch (error: any) {
      console.error("Error updating payroll:", error);
      res.status(400).json({ message: error.message || "Failed to update payroll" });
    }
  });

  app.delete('/api/payroll/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const deleted = await storage.deletePayroll(id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Payroll not found or unauthorized" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting payroll:", error);
      res.status(400).json({ message: error.message || "Failed to delete payroll" });
    }
  });

  // Budget routes
  app.get('/api/budgets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const budgets = await storage.getBudgets(userId);
      res.json(budgets);
    } catch (error) {
      console.error("Error fetching budgets:", error);
      res.status(500).json({ message: "Failed to fetch budgets" });
    }
  });

  app.post('/api/budgets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertBudgetSchema.parse({ ...req.body, userId });
      const budget = await storage.createBudget(validatedData);
      res.json(budget);
    } catch (error: any) {
      console.error("Error creating budget:", error);
      res.status(400).json({ message: error.message || "Failed to create budget" });
    }
  });

  app.patch('/api/budgets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const { userId: _, ...bodyWithoutUserId } = req.body;
      const validatedData = insertBudgetSchema.partial().parse(bodyWithoutUserId);
      const budget = await storage.updateBudget(id, userId, validatedData);
      if (!budget) {
        return res.status(404).json({ message: "Budget not found or unauthorized" });
      }
      res.json(budget);
    } catch (error: any) {
      console.error("Error updating budget:", error);
      res.status(400).json({ message: error.message || "Failed to update budget" });
    }
  });

  app.delete('/api/budgets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteBudget(id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Budget not found or unauthorized" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting budget:", error);
      res.status(400).json({ message: error.message || "Failed to delete budget" });
    }
  });

  // Organization routes
  app.get('/api/organizations', isAuthenticated, async (req: any, res) => {
    try {
      const organizations = await storage.getAllOrganizations();
      res.json(organizations);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      res.status(500).json({ message: "Failed to fetch organizations" });
    }
  });

  app.post('/api/organizations', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertOrganizationSchema.parse(req.body);
      const organization = await storage.createOrganization(validatedData);
      res.json(organization);
    } catch (error: any) {
      console.error("Error creating organization:", error);
      res.status(400).json({ message: error.message || "Failed to create organization" });
    }
  });

  // Subscription routes (mocked payments)
  app.post('/api/subscription/subscribe', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { plan } = req.body;

      // Mock subscription activation
      const durationMap: Record<string, number> = {
        bronze: 90, // 3 months
        silver: 180, // 6 months
        gold: 365, // 1 year
        platinum: 30, // 1 month (custom)
      };

      const days = durationMap[plan] || 30;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + days);

      const user = await storage.updateUserSubscription(userId, plan, expiresAt);
      res.json({ success: true, user });
    } catch (error: any) {
      console.error("Error subscribing:", error);
      res.status(400).json({ message: error.message || "Failed to subscribe" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
