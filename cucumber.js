module.exports = {
  default: {
    require: ['dist/**/*.js'],
    format: ['@cucumber/pretty-formatter', 'html:reports/cucumber-report.html'],
    formatOptions: { snippetInterface: 'async-await' },
    timeout: 30000,
  },
};
