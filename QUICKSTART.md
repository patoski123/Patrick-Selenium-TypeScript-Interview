# QuickStart Guide – QA Automation Framework

Get the framework running in **under 60 seconds** ⏱️

---

## ✅ What This Framework Tests

The main scenario implements the Mercator Digital pre-interview exercise:

✅ Navigate to `https://www.saucedemo.com/`  
✅ Login with a standard user  
✅ Find the highest-priced item **without using** the "Sort By" dropdown  
✅ Add that item to the cart  
✅ Verify that the item is present in the cart

---

## 🧩 Prerequisites

Install the following:

- **Node.js** 18+ ([Download](https://nodejs.org/)) - includes npm
- **Git** ([Download](https://git-scm.com/))
- **At least one browser:**
  - Chrome
  - Firefox
  - Edge
  - Safari (macOS, with Remote Automation enabled)

---

## 🚀 Installation

### 1. Clone and Install

```bash
git clone <repository-url>
cd qa-automation-framework
npm install
```

### 2. Create Environment File

```bash
cp .env.example .env
```

Update `.env` as required:

```env
BASE_URL=https://www.saucedemo.com/
BROWSER=chrome
HEADLESS=true
TEST_USERNAME=standard_user
TEST_PASSWORD=secret_sauce
WINDOW_WIDTH=1920
WINDOW_HEIGHT=1080
IMPLICIT_WAIT=10000
EXPLICIT_WAIT=30000
PAGE_LOAD_TIMEOUT=30000
```

---

## ▶️ Running Tests

### Quick Test (Chrome by default)

```bash
npm test
```

### Cross-Browser Runs

```bash
npm run test:chrome        # Chrome headed
npm run test:firefox       # Firefox headed
npm run test:edge          # Edge headed
npm run test:safari        # Safari headed (macOS only)
```

### Headless Runs (CI/CD)

```bash
npm run test:chrome:headless
npm run test:firefox:headless
npm run test:edge:headless
```

### HTML Report

```bash
npm run test:report
```

The report is written to:

```
reports/cucumber-report.html
```

Open this file in a browser to view formatted test results.

---

## 🎯 How the "Highest Price" Algorithm Works

The framework implements a custom price-selection strategy in `ProductsPage`:

### Algorithm Steps

1. **Retrieve** all product elements from the products page
2. **For each item:**

- Locate the price element
- Extract text (for example, `$29.99`)
- Strip non-numeric characters and parse as a number

3. **Sort** the collected items in memory by price
4. **Use a `PricePosition` strategy** to choose an index:

- `"highest"` – highest price
- `"lowest"` – lowest price
- `"second-highest"`
- `"second-lowest"`
- numeric index (supports negatives, such as `-1` for last item)

5. **Store** the selected item name on the page instance
6. **Click** the selected product's image to go to the detail page
7. **Add** the item to the cart and later assert that the stored name appears in the cart

### Key Advantages

This approach:

- ✅ Does not rely on the UI "Sort By" dropdown
- ✅ Works regardless of how many items are present
- ✅ Can be reused with different selection strategies

### Implementation Example

```typescript
// Simplified pseudocode
const prices = await this.getAllPrices();
const sorted = prices.sort((a, b) => b.price - a.price);
const selectedItem = this.selectByPosition(sorted, 'highest');
```

---

## 📊 What You See When Tests Run

### Console Output

You will see progress similar to:

```
Feature: Sauce Demo Shopping Cart

  Scenario: Add highest price item to cart
    ✔ I login as a "standard_user" user
    ✔ I select the "highest" priced item on the page
    ✔ I add the selected highest priced item to the cart
    ✔ The item should be displayed in the cart

1 scenario (1 passed)
4 steps (4 passed)
```

For the legacy scenario, you will also see log lines like:

```
Highest price found (legacy helper): $49.99
```

### HTML Report

After `npm run test:report`, open:

```
reports/cucumber-report.html
```

This includes:

- ✅ Features and scenarios
- ✅ Step-level status and timings
- ✅ Failure details if any scenario fails
- ✅ Embedded screenshots (on failure)

---

## 📸 Screenshots on Failure

If any scenario fails:

1. An `After` hook captures a screenshot from the active WebDriver
2. The screenshot is saved under the `screenshots/` directory with a timestamped name
3. The screenshot is also attached to the scenario via `this.attach`, so it can be surfaced in reports that support Cucumber attachments

**Example screenshot filename:**

```
screenshots/FAILED_Add_highest_price_item_to_cart_2025-12-11T12-30-45-123Z.png
```

This makes it easy to diagnose UI issues by viewing the browser state at the time of failure.

---

## 🧹 Code Quality Commands

```bash
npm run lint         # ESLint (with type-aware rules)
npm run lint:fix     # ESLint with auto-fix
npm run format       # Prettier formatting
npm run typecheck    # TypeScript compilation with no emit
npm run build        # Compile TypeScript to JavaScript
npm run clean        # Remove built artifacts
```

### Husky Pre-Commit Hooks

Automatically runs on every commit:

- ✅ Run ESLint (via `lint-staged`) on staged TypeScript/JavaScript files
- ✅ Run Prettier on staged TypeScript, JavaScript, JSON, Markdown, and feature files
- ✅ Block commits when errors remain

No extra setup is needed beyond `npm install`.

---

## 🔧 Troubleshooting

### WebDriver / Browser Issues

**Problem**: Driver not found or browser not launching  
**Solution**:

- Ensure the browser is installed and up to date
- Selenium Manager handles driver resolution; you should not need to manage binaries manually
- **If Safari is used**, ensure:
  - Develop menu is enabled
  - "Allow Remote Automation" is checked
  - `safaridriver --enable` has been run once

### Timeouts

**Problem**: Tests fail with timeout errors  
**Solution**:

- Increase `IMPLICIT_WAIT`, `EXPLICIT_WAIT`, or `PAGE_LOAD_TIMEOUT` in `.env` if your environment is slow or the site is temporarily sluggish
- Check network connectivity to the base URL
- Try running with longer timeouts:
  ```env
  IMPLICIT_WAIT=15000
  EXPLICIT_WAIT=45000
  PAGE_LOAD_TIMEOUT=45000
  ```

### Element Not Found

**Problem**: "Element not found" or "NoSuchElementError"  
**Solution**:

- Confirm that locators in the page objects still match the live application
- Use the waits in `SeleniumWaits` instead of adding arbitrary sleeps
- Re-run tests headed (non-headless) to observe the behaviour
- Inspect elements in browser DevTools to verify selectors

### Headless Only Failures

**Problem**: Tests pass in headed mode but fail in headless  
**Solution**:

- Try headed mode to visually debug
- Slightly increase explicit timeouts (headless rendering can be slower)
- Ensure viewport (window size) is configured correctly in `.env`
- Check if JavaScript animations or transitions need more time

### Husky Not Triggering

**Problem**: Pre-commit hooks are not running  
**Solution**:

```bash
npx husky install
```

This re-links Husky hooks after cloning the repository.

### Environment Variables Not Loading

**Problem**: Tests use wrong values or throw errors  
**Solution**:

- Ensure `.env` file exists in project root (not `.env.txt` or similar)
- Verify no spaces around `=` signs in `.env`
- Restart terminal/IDE after creating `.env`
- Check that `.env` is not accidentally committed to git

---

## 🧱 Project Structure Overview

```
src/
 ├── pages/              # Page Object Model classes
 │   ├── BasePage.ts    # Base page with shared utilities
 │   ├── LoginPage.ts   # Login page actions
 │   └── ProductsPage.ts # Product selection & cart logic
 ├── utils/              # Utility classes
 │   ├── WebDriverManager.ts  # Browser lifecycle
 │   ├── SeleniumActions.ts   # Safe click, type, etc.
 │   ├── SeleniumWaits.ts     # Explicit wait strategies
 │   ├── PageFactory.ts       # Page object creation
 │   └── config.ts            # Environment configuration
 ├── step-definitions/   # Cucumber step implementations
 ├── hooks/              # Before/After scenario hooks
 └── world/              # Custom Cucumber world
```

## 🎉 You're Ready!

The framework is now set up and ready for:

- ✅ Running existing tests
- ✅ Adding new test scenarios
- ✅ Extending page objects
- ✅ Integrating into CI/CD pipelines
- ✅ Cross-browser testing
- ✅ Headless execution

---

## 📚 Next Steps

1. **Run your first test**: `npm test`
2. **View the HTML report**: Open `reports/cucumber-report.html`
3. **Review the main README**: [README.md](README.md) for detailed documentation
4. **Explore the code**: Start with `features/shopping-cart.feature`
5. **Add new scenarios**: Follow the existing pattern in step definitions

---

## 🆘 Need Help?

**Documentation**:

- [Main README](README.md) - Complete framework documentation
- [Cucumber Docs](https://cucumber.io/docs/cucumber/) - BDD reference
- [Selenium Docs](https://www.selenium.dev/documentation/) - WebDriver guide
- [TypeScript Docs](https://www.typescriptlang.org/docs/) - Language reference

**Common Files**:

- Feature files: `features/*.feature`
- Page objects: `src/pages/*.ts`
- Step definitions: `src/step-definitions/*.ts`
- Configuration: `.env` and `src/utils/config.ts`
- Hooks: `src/hooks/hooks.ts`

---

<div align="center">

**CI/CD Ready** 🚀 | **Cross-Browser** 🌐 | **BDD-Driven** 📝 | **Type-Safe** 💎

**Questions?** Review the main [README.md](README.md) for detailed documentation.

**Built with ❤️ By PATRICK for Technical Interview Exercise**

</div>
