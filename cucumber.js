// cucumber.js
module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    require: ['dist/world/custom-world.js', 'dist/hooks/**/*.js', 'dist/step-definitions/**/*.js'],
    format: [
      '@cucumber/pretty-formatter', // Official Cucumber formatter
      'html:reports/cucumber-report.html',
      'json:reports/cucumber-report.json', // Required for summary script
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true,
    },
    timeout: 30000,
  },
};
