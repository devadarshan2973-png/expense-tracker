import { loadExpenses, saveExpenses } from './storage.js';
import type { Expense } from './types.js';

function showHelp(): void {
  console.log(`Expense Tracker

Commands:
  add <amount> <category> <description>
  list
  summary
  delete <id>
  help

Examples:
  npm start -- add 12.50 Food "Lunch at the cafe"
  npm start -- list
  npm start -- summary
  npm start -- delete 1

Set EXPENSES_FILE to choose a data file (default: expenses.json).`);
}

function parseAmount(value: string | undefined): number {
  if (!value || !/^\d+(\.\d{1,2})?$/.test(value)) {
    throw new Error('Amount must be a positive number with at most two decimal places.');
  }
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Amount must be greater than zero.');
  return amount;
}

async function main(args: string[]): Promise<void> {
  const [command, ...rest] = args;
  if (!command || ['help', '--help', '-h'].includes(command)) {
    showHelp();
    return;
  }

  if (command === 'add') {
    const [amountText, categoryText, ...descriptionParts] = rest;
    const amount = parseAmount(amountText);
    const category = categoryText?.trim();
    const description = descriptionParts.join(' ').trim();
    if (!category) throw new Error('Provide a category.');
    if (!description) throw new Error('Provide a description.');
    const expenses = await loadExpenses();
    const id = expenses.reduce((max, expense) => Math.max(max, expense.id), 0) + 1;
    const expense: Expense = { id, amount, category, description, createdAt: new Date().toISOString() };
    expenses.push(expense);
    await saveExpenses(expenses);
    console.log(`Added expense #${id}: ${amount.toFixed(2)} (${category})`);
    return;
  }

  const expenses = await loadExpenses();
  if (command === 'list') {
    if (expenses.length === 0) {
      console.log('No expenses found.');
      return;
    }
    console.log('ID  Amount   Category     Description');
    for (const expense of expenses) {
      console.log(`${String(expense.id).padEnd(3)} ${expense.amount.toFixed(2).padEnd(8)} ${expense.category.padEnd(12)} ${expense.description}`);
    }
    return;
  }

  if (command === 'summary') {
    const totals = new Map<string, number>();
    for (const expense of expenses) totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount);
    if (totals.size === 0) {
      console.log('No expenses found.');
      return;
    }
    console.log('Category totals:');
    for (const [category, total] of [...totals].sort(([a], [b]) => a.localeCompare(b))) {
      console.log(`${category}: ${total.toFixed(2)}`);
    }
    return;
  }

  if (command === 'delete') {
    const idText = rest[0];
    if (rest.length !== 1 || !idText || !/^\d+$/.test(idText) || !Number.isSafeInteger(Number(idText)) || Number(idText) < 1) {
      throw new Error('Provide a positive numeric expense ID to delete.');
    }
    const id = Number(idText);
    const remaining = expenses.filter((expense) => expense.id !== id);
    if (remaining.length === expenses.length) {
      console.log(`No expense found with ID ${id}.`);
      process.exitCode = 1;
      return;
    }
    await saveExpenses(remaining);
    console.log(`Deleted expense #${id}.`);
    return;
  }

  throw new Error(`Unknown command: ${command}. Run "help" to see available commands.`);
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(`Error: ${(error as Error).message}`);
  process.exitCode = 1;
});
