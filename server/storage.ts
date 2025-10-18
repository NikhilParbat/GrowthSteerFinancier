// Reference: javascript_log_in_with_replit blueprint and javascript_database blueprint
import {
  users,
  expenses,
  income,
  invoices,
  payroll,
  budgets,
  organizations,
  type User,
  type UpsertUser,
  type Expense,
  type InsertExpense,
  type Income,
  type InsertIncome,
  type Invoice,
  type InsertInvoice,
  type Payroll,
  type InsertPayroll,
  type Budget,
  type InsertBudget,
  type Organization,
  type InsertOrganization,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserSubscription(userId: string, plan: string, expiresAt: Date): Promise<User>;
  
  // Expense operations
  getExpenses(userId: string): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: number, userId: string, expense: Partial<InsertExpense>): Promise<Expense | null>;
  deleteExpense(id: number, userId: string): Promise<boolean>;
  
  // Income operations
  getIncome(userId: string): Promise<Income[]>;
  createIncome(income: InsertIncome): Promise<Income>;
  updateIncome(id: number, userId: string, income: Partial<InsertIncome>): Promise<Income | null>;
  deleteIncome(id: number, userId: string): Promise<boolean>;
  
  // Invoice operations
  getInvoices(userId: string): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: number, userId: string, invoice: Partial<InsertInvoice>): Promise<Invoice | null>;
  deleteInvoice(id: number, userId: string): Promise<boolean>;
  
  // Payroll operations
  getPayroll(userId: string): Promise<Payroll[]>;
  createPayroll(payroll: InsertPayroll): Promise<Payroll>;
  updatePayroll(id: number, userId: string, payroll: Partial<InsertPayroll>): Promise<Payroll | null>;
  deletePayroll(id: number, userId: string): Promise<boolean>;
  
  // Budget operations
  getBudgets(userId: string): Promise<Budget[]>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(id: number, userId: string, budget: Partial<InsertBudget>): Promise<Budget | null>;
  deleteBudget(id: number, userId: string): Promise<boolean>;
  
  // Organization operations
  getAllOrganizations(): Promise<Organization[]>;
  createOrganization(org: InsertOrganization): Promise<Organization>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserSubscription(userId: string, plan: string, expiresAt: Date): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        subscriptionPlan: plan,
        subscriptionStatus: "active",
        subscriptionExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Expense operations
  async getExpenses(userId: string): Promise<Expense[]> {
    return await db
      .select()
      .from(expenses)
      .where(eq(expenses.userId, userId))
      .orderBy(desc(expenses.date));
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [newExpense] = await db
      .insert(expenses)
      .values(expense)
      .returning();
    return newExpense;
  }

  async updateExpense(id: number, userId: string, expense: Partial<InsertExpense>): Promise<Expense | null> {
    const [updated] = await db
      .update(expenses)
      .set(expense)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
      .returning();
    return updated || null;
  }

  async deleteExpense(id: number, userId: string): Promise<boolean> {
    const result = await db
      .delete(expenses)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Income operations
  async getIncome(userId: string): Promise<Income[]> {
    return await db
      .select()
      .from(income)
      .where(eq(income.userId, userId))
      .orderBy(desc(income.date));
  }

  async createIncome(incomeData: InsertIncome): Promise<Income> {
    const [newIncome] = await db
      .insert(income)
      .values(incomeData)
      .returning();
    return newIncome;
  }

  async updateIncome(id: number, userId: string, incomeData: Partial<InsertIncome>): Promise<Income | null> {
    const [updated] = await db
      .update(income)
      .set(incomeData)
      .where(and(eq(income.id, id), eq(income.userId, userId)))
      .returning();
    return updated || null;
  }

  async deleteIncome(id: number, userId: string): Promise<boolean> {
    const result = await db
      .delete(income)
      .where(and(eq(income.id, id), eq(income.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Invoice operations
  async getInvoices(userId: string): Promise<Invoice[]> {
    return await db
      .select()
      .from(invoices)
      .where(eq(invoices.userId, userId))
      .orderBy(desc(invoices.issueDate));
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const [newInvoice] = await db
      .insert(invoices)
      .values(invoice)
      .returning();
    return newInvoice;
  }

  async updateInvoice(id: number, userId: string, invoice: Partial<InsertInvoice>): Promise<Invoice | null> {
    const [updated] = await db
      .update(invoices)
      .set(invoice)
      .where(and(eq(invoices.id, id), eq(invoices.userId, userId)))
      .returning();
    return updated || null;
  }

  async deleteInvoice(id: number, userId: string): Promise<boolean> {
    const result = await db
      .delete(invoices)
      .where(and(eq(invoices.id, id), eq(invoices.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Payroll operations
  async getPayroll(userId: string): Promise<Payroll[]> {
    return await db
      .select()
      .from(payroll)
      .where(eq(payroll.userId, userId))
      .orderBy(desc(payroll.paymentDate));
  }

  async createPayroll(payrollData: InsertPayroll): Promise<Payroll> {
    const [newPayroll] = await db
      .insert(payroll)
      .values(payrollData)
      .returning();
    return newPayroll;
  }

  async updatePayroll(id: number, userId: string, payrollData: Partial<InsertPayroll>): Promise<Payroll | null> {
    const [updated] = await db
      .update(payroll)
      .set(payrollData)
      .where(and(eq(payroll.id, id), eq(payroll.userId, userId)))
      .returning();
    return updated || null;
  }

  async deletePayroll(id: number, userId: string): Promise<boolean> {
    const result = await db
      .delete(payroll)
      .where(and(eq(payroll.id, id), eq(payroll.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Budget operations
  async getBudgets(userId: string): Promise<Budget[]> {
    return await db
      .select()
      .from(budgets)
      .where(eq(budgets.userId, userId))
      .orderBy(desc(budgets.year), desc(budgets.month));
  }

  async createBudget(budget: InsertBudget): Promise<Budget> {
    const [newBudget] = await db
      .insert(budgets)
      .values(budget)
      .returning();
    return newBudget;
  }

  async updateBudget(id: number, userId: string, budget: Partial<InsertBudget>): Promise<Budget | null> {
    const [updated] = await db
      .update(budgets)
      .set(budget)
      .where(and(eq(budgets.id, id), eq(budgets.userId, userId)))
      .returning();
    return updated || null;
  }

  async deleteBudget(id: number, userId: string): Promise<boolean> {
    const result = await db
      .delete(budgets)
      .where(and(eq(budgets.id, id), eq(budgets.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Organization operations
  async getAllOrganizations(): Promise<Organization[]> {
    return await db
      .select()
      .from(organizations)
      .orderBy(desc(organizations.createdAt));
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const [newOrg] = await db
      .insert(organizations)
      .values(org)
      .returning();
    return newOrg;
  }
}

export const storage = new DatabaseStorage();
