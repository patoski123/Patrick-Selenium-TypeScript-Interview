# Quick Start Guide - Mercator Digital QA Assessment

## Overview
This automated test framework executes the pre-interview exercise requirements using Selenium WebDriver, Cucumber BDD, and TypeScript.

## What This Framework Tests

✅ Navigate to https://www.saucedemo.com/
✅ Login with credentials (username: standard_user, password: secret_sauce)
✅ Find the highest price item WITHOUT using the "Sort By" option
✅ Add the highest price item to cart
✅ Verify item was added successfully

## Quick Setup & Execution

### 1. Prerequisites
- Node.js installed (v14+)
- Chrome browser installed
- ChromeDriver installed and in PATH

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Tests
```bash
npm test
```

This will:
1. Compile TypeScript code
2. Execute Cucumber tests
3. Generate HTML report in `reports/cucumber-report.html`

## Project Highlights

### Architecture
- **Page Object Model (POM)**: Separates page logic from test logic
- **BDD with Cucumber**: Tests written in business-readable Gherkin
- **TypeScript**: Type-safe, maintainable code
- **Modular Design**: Easy to extend and maintain

### Key Files
```
features/shopping-cart.feature          # BDD test scenarios
src/pages/LoginPage.ts                  # Login page objects
src/pages/ProductsPage.ts               # Products page objects & logic
src/step-definitions/shopping-cart.steps.ts  # Step implementations
src/utils/WebDriverManager.ts           # Browser management
```

### Algorithm for Finding Highest Price
The framework implements a custom solution that:
1. Retrieves all product items from the DOM
2. Extracts price from each item's price element
3. Parses the price (removes $ symbol)
4. Compares all prices to find maximum
5. Returns the WebElement with highest price

**This does NOT use the dropdown sort functionality as required.**

## Test Results
After execution, check:
- Console output for test results
- `reports/cucumber-report.html` for detailed report

## CI/CD Ready
- Runs in headless mode
- No GUI dependencies
- Configurable timeouts
- Suitable for Jenkins, GitHub Actions, etc.

## Technical Decisions

### Why Selenium?
- Industry standard for web automation
- Robust and widely supported
- Cross-browser capabilities

### Why Cucumber?
- BDD approach improves collaboration
- Living documentation
- Readable test scenarios

### Why TypeScript?
- Type safety prevents bugs
- Better IDE support
- Improved code quality

### Why Page Object Model?
- Maintainability
- Reusability
- Separation of concerns
- Reduces code duplication

## Extending the Framework

### Add New Test Scenarios
1. Add scenario to `features/shopping-cart.feature`
2. Implement steps in `src/step-definitions/`
3. Create new page objects if needed

### Add New Pages
1. Create new page class in `src/pages/`
2. Define locators and methods
3. Use in step definitions

## Troubleshooting

### ChromeDriver Version Mismatch
Ensure ChromeDriver version matches your Chrome browser version.

### Timeout Issues
Adjust timeouts in `src/utils/WebDriverManager.ts` or `src/utils/config.ts`

### Element Not Found
Check if page loaded completely. May need to add explicit waits.

## Interview Discussion Points

1. **Test Design**: Why POM pattern was chosen
2. **Maintainability**: How the framework scales
3. **BDD Approach**: Benefits for team collaboration
4. **Algorithm**: How highest price item is found without sorting
5. **Future Enhancements**: What could be added next

## Contact & Questions

Feel free to ask about:
- Implementation details
- Design decisions
- Potential improvements
- Integration with your existing stack

---

**Ready for deployment and continuous integration!** 🚀
