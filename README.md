# QA Automation Framework – Sauce Demo

A modern, scalable UI automation framework built with **Selenium WebDriver**, **Cucumber BDD**, and **TypeScript**, designed for enterprise-level automation and the Mercator Digital QA Engineer technical exercise.

---

## 📋 Prerequisites

Before running this framework, ensure you have the following installed:

- **Node.js** v18 or higher – [Download here](https://nodejs.org/)
- **npm** v9 or higher – comes with Node.js
- **Git** – [Download here](https://git-scm.com/)
- **Browser(s)** – Chrome, Firefox, Edge, or Safari (macOS)
- **WebDriver binaries** – managed automatically by Selenium Manager (no manual driver download required)

---

## 🛠 Technologies Used

| Technology               | Purpose                                     |
| ------------------------ | ------------------------------------------- |
| **Selenium WebDriver**   | Browser automation and interaction          |
| **Cucumber**             | BDD framework for writing test scenarios    |
| **TypeScript**           | Strongly typed programming language         |
| **Chai**                 | Assertion library for test validations      |
| **Husky**                | Git hooks for automated code quality checks |
| **ESLint (flat config)** | TypeScript-aware linting with type-checking |
| **Prettier**             | Code formatting and style enforcement       |
| **dotenv**               | Environment variable management             |

---

## 📁 Project Structure

```text
qa-automation-framework/
├── features/                      # Cucumber feature files
│   └── shopping-cart.feature      # BDD test scenarios in Gherkin
├── src/
│   ├── hooks/                     # Global Cucumber hooks (Before/After)
│   │   └── hooks.ts
│   ├── pages/                     # Page Object Model classes
│   │   ├── BasePage.ts            # Base page with shared Selenium plumbing
│   │   ├── LoginPage.ts           # Login page interactions
│   │   └── ProductsPage.ts        # Products page interactions
│   ├── step-definitions/          # Cucumber step implementations
│   │   └── shopping-cart.steps.ts
│   ├── utils/                     # Utility classes
│   │   ├── WebDriverManager.ts    # WebDriver lifecycle & cross-browser config
│   │   ├── SeleniumActions.ts     # Reusable Selenium actions (safe click, etc.)
│   │   ├── SeleniumWaits.ts       # Centralised explicit wait strategies
│   │   ├── PageFactory.ts         # Factory for creating Page Objects from driver
│   │   └── config.ts              # Environment/config handling
│   └── world/                     # Cucumber World implementation
│       └── custom-world.ts        # Scenario context (driver, pages, shared state)
├── reports/                       # Test execution reports (HTML)
├── screenshots/                   # Screenshots captured on failure
├── dist/                          # Compiled JavaScript output
├── cucumber.js                    # Cucumber configuration
├── eslint.config.mjs              # ESLint flat config
├── .prettierrc.json               # Prettier configuration
├── tsconfig.json                  # TypeScript configuration
├── .env.example                   # Example environment variables
├── .env                           # Local environment variables (git-ignored)
└── package.json                   # NPM dependencies and scripts
```

---

## 🚀 Key Features

### 🔹 Cross-Browser Support

Run the same tests across multiple browsers with environment-driven configuration:

- **Chrome** (headed and headless)
- **Firefox** (headed and headless)
- **Edge** (headed and headless)
- **Safari** (headed only, macOS, remote automation enabled)

**Available Scripts:**

```bash
npm run test:chrome
npm run test:firefox
npm run test:edge
npm run test:safari
npm run test:chrome:headless
npm run test:firefox:headless
npm run test:edge:headless
```

The selected browser and headless mode are driven by:

- `BROWSER` (chrome | firefox | edge | safari)
- `HEADLESS` (true | false)

in combination with the npm scripts.

### 🔹 Page Object Model (POM) with BasePage

All page classes extend a shared **BasePage** which provides:

- A strongly typed `WebDriver` instance
- A shared `SeleniumWaits` instance
- A shared `SeleniumActions` instance

This avoids duplication and centralises WebDriver-related plumbing:

- **LoginPage** – login and navigation to the application
- **ProductsPage** – product list, price-based selection, cart actions

New pages simply extend `BasePage` and gain consistent waits and actions.

### 🔹 Selenium Utility Layer

**SeleniumActions**

A dedicated action layer that wraps Selenium calls:

- Safe, cross-browser click with:
  - Normal `element.click()`
  - Fallback to `scrollIntoView` + JavaScript click
  - Optional `ensureVisible` flag to enforce visibility prior to click
- Designed to reduce flakiness in Safari/Firefox and during headless runs

**SeleniumWaits**

A centralised wait abstraction:

- `waitForLocated(locator, timeout)`
- `waitForVisibleElement(element, timeout)`
- Timeouts driven by configuration in `config.ts`
- Replaces arbitrary sleeps and hard-coded timeouts
- Improves stability and readability of tests

### 🔹 WebDriverManager

`WebDriverManager.ts` is responsible for:

- Creating a single WebDriver instance per test run
- Reading browser and headless configuration from the environment
- Constructing appropriate options for:
  - Chrome
  - Firefox
  - Edge
  - Safari
- Setting implicit and page load timeouts from `config.ts`
- Handling window size and maximise behaviour

**Selenium Manager** is used behind the scenes to resolve the correct driver binary for the chosen browser, so you do not need to download or manage driver executables manually.

### 🔹 PageFactory + CustomWorld

The framework uses a clear layering:

**PageFactory**

An instance-based factory that receives WebDriver once.

Exposes factory methods such as:

- `login(): LoginPage`
- `products(): ProductsPage`
- Future methods (e.g. `checkout(): CheckoutPage`)

Single source of truth for how page objects are constructed.

**CustomWorld**

Cucumber World implementation, one per scenario.

Holds:

- `driver` – created via `WebDriverManager`
- `pages` – a `PageFactory` instance bound to that driver
- Generic scenario state – a simple `Map` for key/value sharing

Steps use `this.pages.login()`, `this.pages.products()` to obtain POMs.

Driver is initialised once in the `Before` hook and torn down in `After`.

This pattern keeps step-definitions clean while avoiding duplication or scattering of page creation logic.

### 🔹 Cucumber BDD

- Feature files written in **Gherkin** (`.feature` files under `features/`)
- Step definitions implemented in TypeScript using `@cucumber/cucumber`
- Async/await used throughout for readability and reliability
- HTML reports generated via Cucumber's formatters (see `cucumber.js`)

**Example scenario:**

```gherkin
Scenario: Add the highest priced item into the cart
  Given I login as a "standard_user" user
  And I select the "highest" priced item on the page
  When I add the selected highest priced item to the cart
  Then The item should be displayed in the cart
```

### 🔹 Dynamic Price-Based Item Selection

The `ProductsPage` implements a Cypress-equivalent algorithm to select products by price, **without using the "Sort" dropdown**:

1. Retrieve all inventory item elements
2. Extract and parse each item's price as a number
3. Sort items in ascending order based on price
4. Compute an index based on a `PricePosition` strategy:
   - `'highest'`
   - `'lowest'`
   - `'second-highest'`
   - `'second-lowest'`
   - numeric index (supports negative indexing from the end)
5. Store the selected item's name on the page instance (or in world state)
6. Click the product image to navigate to the detail page
7. Use the stored name later to assert presence in the cart

This approach:

- ✅ Does not use the "Sort By" dropdown (matching exercise requirements)
- ✅ Works for any number of products
- ✅ Allows flexible selection strategies across multiple tests

### 🔹 Screenshot Capture on Failure

The `After` hook in `src/hooks/hooks.ts` captures a screenshot whenever a scenario fails:

- Screenshot is taken from the active WebDriver instance
- Files are written into the `screenshots/` directory with a time-stamped, scenario-specific name
- In addition, screenshots are attached to the Cucumber scenario via `this.attach(...)` so that reporting tools (HTML report, CI plugins) can display them

This gives you immediate visual evidence of the application state at the time of failure.

### 🔹 Quality Gate: Husky, ESLint, Prettier

The framework ships with:

**ESLint** (flat config with `@typescript-eslint` and `eslint-plugin-import`) for:

- Type-aware linting
- Import ordering
- Code-style rules

**Prettier** for formatting

**Husky pre-commit hook:**

- Runs `lint-staged` on staged files
- Applies ESLint with `--fix` on TypeScript/JavaScript files
- Applies Prettier on TypeScript, JavaScript, JSON, Markdown, and feature files
- Blocks commits if linting or formatting fail

You get consistent formatting and static analysis enforced automatically on each commit.

---

## 🧪 Main Test Scenario – Business Flow

The primary scenario demonstrates the requested workflow:

1. Navigate to https://www.saucedemo.com/
2. Login using credentials from environment variables:
   - `TEST_USERNAME`
   - `TEST_PASSWORD`
3. On the products page, dynamically determine the highest-priced item **without using the sort dropdown**
4. Click into that item and add it to the cart
5. Open the cart and verify that the selected item is present

**Legacy steps** are also available that:

- Select the highest-priced item from the list using a simpler helper
- Add the item to the cart and assert that the cart badge count is 1

---

## ⚙️ Configuration

### Environment Variables (.env)

Create a `.env` file in the project root (you can copy from `.env.example`):

```env
# Application Settings
BASE_URL=https://www.saucedemo.com/
TEST_USERNAME=standard_user
TEST_PASSWORD=secret_sauce

# Browser Settings
BROWSER=chrome             # chrome | firefox | edge | safari
HEADLESS=true              # true | false

# Window Dimensions
WINDOW_WIDTH=1920
WINDOW_HEIGHT=1080

# Timeout Settings (milliseconds)
IMPLICIT_WAIT=10000
EXPLICIT_WAIT=30000
PAGE_LOAD_TIMEOUT=30000
```

`config.ts` reads and normalises these values, providing a strongly typed configuration object for the rest of the framework.

---

## 🔧 Scripts and Usage

### Installation

```bash
# Install dependencies
npm install

# (Optional) Create your .env from template
cp .env.example .env
```

### Build

```bash
npm run build       # Compile TypeScript to dist/
npm run clean       # Remove dist and reports
```

### Run Tests

```bash
npm test                        # Default flow: build + cucumber-js (Chrome by default)

npm run test:chrome             # Chrome headed
npm run test:firefox            # Firefox headed
npm run test:edge               # Edge headed
npm run test:safari             # Safari headed (macOS, remote automation enabled)

npm run test:chrome:headless    # Chrome headless
npm run test:firefox:headless   # Firefox headless
npm run test:edge:headless      # Edge headless

npm run test:report             # Run default tests + open HTML report
npm run test:reportUsingSafari  # Run Safari tests + open HTML report
```

### Code Quality

```bash
npm run lint       # ESLint analysis
npm run lint:fix   # ESLint with auto-fix
npm run format     # Prettier formatting
npm run typecheck  # TypeScript type checking (tsc --noEmit)
```

---

## 🏗 Architecture Summary

The framework follows these core principles:

**Strong typing**: TypeScript across pages, utilities, and step-definitions.

**Layered architecture**:

- `WebDriverManager` – browser lifecycle and configuration
- `BasePage` – shared Selenium abstractions
- `SeleniumActions` / `SeleniumWaits` – interaction and timing utilities
- `PageFactory` – single source of page construction
- `CustomWorld` – scenario context (driver, pages, state)
- Step-definitions – business-readable test logic

**BDD style**: Gherkin feature files coupled with clear step implementations.

**Cross-browser**: Same tests running against multiple browsers with environment-driven selection.

**CI/CD friendly**: Headless mode, deterministic exit codes, HTML reports, and no manual WebDriver installation.

---

---

## 📊 Test Results

After execution, view results in:

### Console Output

Real-time test progress with step-by-step details:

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

### HTML Report

Detailed report with timing and status:

- **Location**: `reports/cucumber-report.html`
- **Open in browser** to view formatted results
- **Includes**: Scenario status, step timing, failure details, embedded screenshots

### Screenshots on Failure

- **Location**: `screenshots/FAILED_*.png`
- **Automatically captured** when scenarios fail
- **Embedded in HTML report** for visual debugging

---

## 🔧 Troubleshooting

### WebDriver Issues

**Problem**: Driver not found or version mismatch  
**Solution**:

- Selenium Manager handles driver installation automatically
- Ensure your browser is up to date
- Check browser version compatibility

### Timeout Errors

**Problem**: Tests fail with timeout messages  
**Solution**:

- Adjust timeout values in `.env` file
- Check network connectivity to test site
- Verify page load times manually

### Element Not Found

**Problem**: "Element not found" or "NoSuchElementError"  
**Solution**:

- Verify page loads completely before test runs
- Check browser console for JavaScript errors
- Add explicit waits in `SeleniumWaits` utility
- Inspect element locators in browser DevTools

### Headless Mode Failures

**Problem**: Tests pass in headed mode but fail in headless  
**Solution**:

- Try headed mode first to diagnose visually
- Some browsers have different headless rendering
- Add longer waits for headless environments
- Check viewport size configuration

---

## 📌 Future Enhancements

Planned improvements for production readiness:

- 🎥 **Video recording** - Capture test execution videos
- 🔄 **Parallel execution** - Run tests concurrently for faster feedback
- 🌍 **Multiple test environments** - Dev, staging, production configs
- 📊 **Reporting dashboard** - Centralized test results visualization
- 🔁 **Retry logic** - Automatic retry for flaky tests
- ☁️ **Cloud grid execution** - BrowserStack / Sauce Labs integration
- 📧 **Email notifications** - Alert on test failures
- 🔐 **Secure credential management** - Vault/secrets manager integration
- 🧪 **API test support** - Combine UI and API testing
- 📈 **Performance monitoring** - Track test execution times

---

## 🏁 Summary

This framework demonstrates:

✅ **Clean Architecture** - Well-organized, maintainable codebase  
✅ **Extensibility** - Easy to add new tests and features  
✅ **Enterprise-Grade** - Production-ready quality standards  
✅ **BDD-Driven** - Business-readable test scenarios  
✅ **Real QA Practices** - Designed for actual QA teams  
✅ **Strong Engineering** - Type safety, linting, formatting  
✅ **CI/CD Ready** - Automated testing in pipelines  
✅ **Cross-Browser** - Multi-browser support out of the box

**Built for:**

- Scalable test automation
- Team collaboration
- Continuous integration
- Long-term maintainability

---

<div align="center">

**Built with ❤️ by PATRICK for Technical Interview Exercise**

**CI/CD Ready** 🚀 | **Cross-Browser** 🌐 | **BDD-Driven** 📝 | **Type-Safe** 💎

</div>
