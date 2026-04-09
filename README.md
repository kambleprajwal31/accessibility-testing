# A11y Engine - High-Performance Accessibility Testing

A professional-grade, lightweight, and high-performance JavaScript accessibility testing engine for websites and HTML-based applications. 

## 🎯 Purpose
The **A11y Engine** is designed to automate the detection of accessibility issues with **zero or near-zero false positives**. It follows modern accessibility standards such as **WCAG 2.1 / 2.2 (A & AA)** and is built to be framework-agnostic, extensible, and easy to integrate into any developer workflow (CI/CD, Unit Tests, E2E Tests).

## 🚀 Key Features
- **Deterministic Checks**: Focuses on high-confidence accessibility violations to eliminate noise.
- **Environment Agnostic**: Works in real browsers (Playwright/Puppeteer), Node.js (JSDOM), or directly in the DOM.
- **Localization**: Supports multiple languages including EN, ES, FR, DE, ZH, and JA.
- **Comprehensive Reporting**: Generates client-friendly HTML reports, machine-readable JSON/SARIF, and developer-friendly terminal output.
- **High Performance**: Optimized with parallel processing and result caching.

## 🏗️ Architecture

### 1. The Brain: [Rules](./src/rules)
Standard-based logic for accessibility validation:
- `img-alt-missing`: Ensures images have meaningful descriptions.
- `aria-role-valid`: Validates WAI-ARIA roles.
- `button-name` & `link-name`: Ensures interactive elements are properly labeled.
- `color-contrast`: Checks text readability against background colors.
- `heading-order`: Validates logical document structure.
- `form-label`: Ensures form inputs are accessible to screen readers.

### 2. The Bridge: [Adapters](./src/adapters)
Enables execution across different environments:
- **Playwright/Puppeteer**: For testing live URLs in headless or headed browsers.
- **JSDOM**: For lightweight Node.js testing.

### 3. The Reporter: [Formatters](./src/formatters)
Transforms raw analysis into actionable insights:
- **HTML**: Visual "Compliance Matrix" for clients and stakeholders.
- **JSON/SARIF**: For integration with automated tools and security dashboards.
- **CSV**: Spreadsheet-ready data for accessibility auditing.

## 📦 Installation

```bash
# Install dependencies
npm install

# Install Playwright browser binaries
npx playwright install chromium
```

## 🛠️ Usage & Commands

### 📋 Running Tests
The engine uses `config/urls.json` to manage target websites.

```bash
# Build the engine
npm run build

# Run accessibility tests on ENABLED URLs (headless)
npm run test

# Run accessibility tests on ALL URLs in config (headless)
npm run test:all

# Run tests in HEADED mode (Visible Browser)
npm run test:headed
npm run test:all:headed

# Development mode (watch)
npm run dev
```

### ⚙️ Configuration
Edit `config/urls.json` to add your websites:
```json
{
  "urls": [
    {
      "name": "My Website",
      "url": "https://example.com",
      "enabled": true
    }
  ]
}
```

## 📊 Reports
After running a test, a comprehensive report is generated in the `reports/` folder:
- **HTML Report**: `reports/a11y-report.html` (View in your browser)
- **JSON Data**: Detailed machine-readable results.

## 👥 Target Audience
- **Developers**: Catch issues early during coding.
- **QA Engineers**: Automate accessibility in CI/CD pipelines.
- **Accessibility Auditors**: Generate structured data for professional audits.
- **Product Owners**: Monitor compliance across a portfolio of sites.

## ⚖️ License
MIT
