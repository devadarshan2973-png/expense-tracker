import { randomUUID } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { Expense } from './types.js';

export const dataFile = resolve(process.env.EXPENSES_FILE ?? 'expenses.json');

function isExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return Number.isSafeInteger(item.id) && Number(item.id) > 0
    && typeof item.amount === 'number' && Number.isFinite(item.amount) && item.amount > 0
    && typeof item.category === 'string' && item.category.trim().length > 0
    && typeof item.description === 'string' && item.description.trim().length > 0
    && typeof item.createdAt === 'string';
}

export async function loadExpenses(): Promise<Expense[]> {
  let contents: string;
  try {
    contents = await readFile(dataFile, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw new Error(`Could not read ${dataFile}: ${(error as Error).message}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new Error(`Could not read ${dataFile}: the file contains invalid JSON.`);
  }
  if (!Array.isArray(parsed) || !parsed.every(isExpense)) {
    throw new Error(`Could not read ${dataFile}: expected an array of valid expenses.`);
  }
  return parsed;
}

export async function saveExpenses(expenses: Expense[]): Promise<void> {
  const temporaryFile = `${dataFile}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporaryFile, `${JSON.stringify(expenses, null, 2)}\n`, 'utf8');
    await rename(temporaryFile, dataFile);
  } catch (error) {
    throw new Error(`Could not save expenses: ${(error as Error).message}`);
  }
}
