#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const reportPath = path.join(__dirname, '../reports/cucumber-report.json');

if (!fs.existsSync(reportPath)) {
  console.log('No test results found');
  process.exit(0);
}

const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));

let totalScenarios = 0;
let passedScenarios = 0;
let failedScenarios = 0;
let totalSteps = 0;
let passedSteps = 0;
let failedSteps = 0;
let duration = 0;

report.forEach((feature) => {
  feature.elements.forEach((scenario) => {
    totalScenarios++;
    const allPassed = scenario.steps.every((s) => s.result.status === 'passed');
    if (allPassed) {
      passedScenarios++;
    } else {
      failedScenarios++;
    }

    scenario.steps.forEach((step) => {
      totalSteps++;
      if (step.result.status === 'passed') {
        passedSteps++;
      } else if (step.result.status === 'failed') {
        failedSteps++;
      }
      duration += step.result.duration || 0;
    });
  });
});

// Convert nanoseconds to seconds
const totalSeconds = (duration / 1000000000).toFixed(3);

// Print summary
console.log('');
const scenarioSummary =
  failedScenarios > 0
    ? `${totalScenarios} scenarios (${passedScenarios} passed, ${failedScenarios} failed)`
    : `${totalScenarios} scenarios (${passedScenarios} passed)`;

const stepSummary =
  failedSteps > 0 ? `${totalSteps} steps (${passedSteps} passed, ${failedSteps} failed)` : `${totalSteps} steps (${passedSteps} passed)`;

console.log(scenarioSummary);
console.log(stepSummary);
console.log(`0m${totalSeconds}s`);
console.log('');
