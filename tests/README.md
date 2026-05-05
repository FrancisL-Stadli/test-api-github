# Playwright Tests

This directory contains end-to-end tests using Playwright.

## Running Tests

```bash
# Run all tests
bun test

# Run tests with UI mode (interactive)
bun run test:ui

# Run tests in headed mode (see browser)
bun run test:headed

# Run tests in debug mode
bun run test:debug
```

## Test Structure

- `example.spec.ts` - Basic example tests
- `components.spec.ts` - UI component tests

## Writing Tests

Create new test files with the `.spec.ts` extension in this directory. Playwright will automatically discover and run them.

Example test:
```typescript
import { test, expect } from '@playwright/test';

test('example test', async ({ page }) => {
  await page.goto('http://localhost:3000');
  const title = await page.title();
  expect(title).toBeTruthy();
});
```

## Configuration

See `playwright.config.ts` in the project root for configuration options:
- Browser selection (Chrome, Firefox, Safari)
- Base URL for tests
- Retry logic
- Web server setup

## Reports

After running tests, view the HTML report:
```bash
bunx playwright show-report
```
