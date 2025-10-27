# Mock Gmail Login Cypress Demo

This repository contains a mock Gmail-like login UI and a Cypress test suite that demonstrates QA engineer skills (validation, error handling, accessibility, responsiveness, network stubbing).

Prerequisites
- Node 16+ and npm
- macOS (instructions assume zsh)

Install
```bash
npm install
```

Run the mock server
```bash
npm start
# Server will be at http://localhost:3000
```

Open Cypress UI
```bash
npm run cypress:open
```

Run tests headless
```bash
npm run cypress:run
```

Notes
- This is a local mock to demonstrate testing techniques. Do not automate real Google sign-in pages.
- To extend: add visual regression tests with Percy, or add axe-core for accessibility checks.
