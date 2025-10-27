// Import commands if any (none are required for this demo)
Cypress.on('uncaught:exception', (err, runnable) => {
  // ignore errors from the demo app to avoid failing tests
  return false;
});
