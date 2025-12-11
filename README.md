# QA Automation Framework - Sauce Demo Test

This is an automated test framework built with Selenium, Cucumber, and TypeScript for the Mercator Digital QA Engineer pre-interview exercise.

## Project Structure

```
qa-automation-framework/
├── features/                    # Cucumber feature files
│   └── shopping-cart.feature   # Test scenarios in Gherkin syntax
├── src/
│   ├── pages/                  # Page Object Model classes
│   │   ├── LoginPage.ts       # Login page interactions
│   │   └── ProductsPage.ts    # Products page interactions
│   ├── step-definitions/       # Cucumber step definitions
│   │   └── shopping-cart.steps.ts
│   └── utils/                  # Utility classes
│       └── WebDriverManager.ts # WebDriver management
├── reports/                    # Test execution reports
├── cucumber.js                 # Cucumber configuration
├── tsconfig.json              # TypeScript configuration
└── package.json               # NPM dependencies and scripts
```

## Test Scenario

The automated test performs the following steps:

1. Navigate to https://www.saucedemo.com/
2. Login using username: `standard_user` and password: `secret_sauce`
3. Select the highest price item **without using the "Sort By" option**
4. Add the selected item to the cart
5. Verify the item was added successfully

## Technologies Used

- **Selenium WebDriver**: Browser automation
- **Cucumber**: BDD framework for writing test scenarios
- **TypeScript**: Strongly-typed programming language
- **Chai**: Assertion library for test validations
- **Page Object Model**: Design pattern for better code organization and maintainability

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)
- Chrome browser
- ChromeDriver (matching your Chrome version)

## Installation

```bash
# Install dependencies
npm install
```

## Running the Tests

```bash
# Build and run tests
npm test

# Build only
npm run build

# Clean build artifacts
npm run clean
```

## Key Features

### Page Object Model (POM)
- Separates test logic from page-specific code
- Makes tests more maintainable and readable
- Provides reusable methods for page interactions

### Cucumber BDD
- Tests written in Gherkin syntax (Given-When-Then)
- Easy to understand for non-technical stakeholders
- Living documentation of system behavior

### TypeScript
- Type safety reduces runtime errors
- Better IDE support and code completion
- Improved code quality and maintainability

### Headless Execution
- Tests run in headless Chrome by default
- Faster execution
- Suitable for CI/CD pipelines

## Test Approach

### Finding the Highest Price Item
The framework implements a custom algorithm to find the highest-priced item:

1. Retrieves all inventory items from the page
2. Extracts price from each item
3. Compares prices to find the maximum
4. Returns the item with the highest price

This approach **does not use** the "Sort By" dropdown as per requirements.

### Verification
- Confirms successful login by checking products page visibility
- Validates cart badge appears after adding item
- Verifies cart count equals 1

## Configuration

### WebDriver Settings
- Headless mode enabled
- Window size: 1920x1080
- Implicit wait: 10 seconds
- No sandbox mode for CI/CD compatibility

### Cucumber Settings
- HTML report generation
- Step definition discovery
- Async/await support

## Future Enhancements

- Add more test scenarios (remove from cart, checkout, etc.)
- Implement data-driven testing
- Add screenshot capture on failure
- Integration with CI/CD pipeline
- Cross-browser testing support
- Parallel test execution

## Notes for Interview

- Code follows clean code principles and SOLID design patterns
- Implements industry-standard Page Object Model
- Uses async/await for cleaner asynchronous code
- Includes proper error handling and waits
- Configurable and extensible architecture
- Ready for integration into CI/CD pipelines

## Author
Patrick C. Obiaso
