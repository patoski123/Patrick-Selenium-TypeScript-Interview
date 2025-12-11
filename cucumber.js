module.exports = {
  default: {
    require: ['dist/**/*.js'],
    format: ['progress', 'html:reports/cucumber-report.html'],
    formatOptions: { snippetInterface: 'async-await' },
    timeout: 30000,
  },
};
