# Expense Tracker CLI

## Requirements analysis

- Record an expense with a positive amount, category, and description.
- Display all saved expenses with their IDs so they can be deleted later.
- Add amounts across each category and display the totals.
- Delete one expense by its ID and report when that ID does not exist.
- Persist data between runs in a local JSON file.

## Development plan

1. Define the expense record and local JSON storage format.
2. Implement argument parsing, validation, and the add/list/summary/delete commands.
3. Add clear help text and user-facing errors.
4. Run the commands against an isolated data file, check persistence and edge cases, and correct any failures.

## Requirements

- Node.js 22 or newer (the CLI runs TypeScript using Node's built-in type stripping).
- npm, for the optional TypeScript type check.

## Usage

```sh
npm start -- add --amount 12.50 --category Food --description "Lunch"
npm start -- list
npm start -- summary
npm start -- delete 1
npm start -- help
```

Amounts must be positive numbers with at most two decimal places. The default data file is `data/expenses.json`; set `EXPENSES_FILE` to use a different path.

## Implementation files

- `src/index.ts` defines the expense data model, JSON persistence, validation, formatting, and CLI commands.
- `test/cli.test.mjs` exercises each command and validation behavior using a temporary data file.
- `package.json` defines the project metadata and start, type-check, and test scripts.
- `tsconfig.json` enables strict TypeScript checking for the source and tests.
- `.gitignore` keeps dependencies and local expense data out of version control.
- `README.md` records the requirement analysis, plan, prerequisites, and command examples.
