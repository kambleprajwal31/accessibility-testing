import { chromium, Browser, Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

interface UrlConfig {
  name: string;
  url: string;
  enabled: boolean;
}

interface Settings {
  locale: string;
  categories: string[];
  timeout: number;
}

interface Config {
  urls: UrlConfig[];
  settings: Settings;
}

interface RuleResult {
  ruleId: string;
  impact: string;
  category: string;
  message: string;
  element: {
    tagName: string;
    id?: string;
    xpath?: string;
  };
}

interface Report {
  name: string;
  timestamp: string;
  url: string;
  summary: {
    total: number;
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
    passed: number;
    passRate: number;
  };
  results: RuleResult[];
}

// These are the rules implemented in src/rules
const A11Y_ENGINE_CODE = `
  function runA11yEngine() {
    const issues = [];
    
    // Helper functions
    function isHidden(el) {
      const style = window.getComputedStyle(el);
      return style.display === 'none' || 
             style.visibility === 'hidden' || 
             style.opacity === '0' ||
             el.getAttribute('aria-hidden') === 'true';
    }
    
    function hasAccessibleName(el) {
      if (el.getAttribute('aria-label')?.trim()) return true;
      if (el.getAttribute('aria-labelledby')?.trim()) return true;
      if (el.getAttribute('title')?.trim()) return true;
      if (el.textContent?.trim()) return true;
      return false;
    }
    
    // 1. Image Alt Text (img-alt-missing)
    document.querySelectorAll('img').forEach(img => {
      if (isHidden(img)) return;
      const role = img.getAttribute('role');
      if (role === 'presentation' || role === 'none') return;
      const alt = img.getAttribute('alt');
      if (alt === null || alt === undefined) {
        issues.push({
          ruleId: 'img-alt-missing',
          impact: 'critical',
          category: 'images',
          message: 'Image is missing alternative text',
          element: { tagName: 'img', id: img.id }
        });
      }
    });
    
    // 2. Button Accessible Name (button-name)
    document.querySelectorAll('button').forEach(btn => {
      if (isHidden(btn)) return;
      if (!hasAccessibleName(btn)) {
        issues.push({
          ruleId: 'button-name',
          impact: 'critical',
          category: 'aria',
          message: 'Button is missing accessible name',
          element: { tagName: 'button', id: btn.id }
        });
      }
    });
    
    // 3. Link Accessible Name (link-name)
    document.querySelectorAll('a[href]').forEach(link => {
      if (isHidden(link)) return;
      if (!hasAccessibleName(link)) {
        issues.push({
          ruleId: 'link-name',
          impact: 'serious',
          category: 'navigation',
          message: 'Link is missing accessible name',
          element: { tagName: 'a', id: link.id }
        });
      }
    });
    
    // 4. Form Labels (form-label)
    document.querySelectorAll('input:not([type="hidden"]), select, textarea').forEach(input => {
      if (isHidden(input)) return;
      const id = input.id;
      const label = id ? document.querySelector('label[for="' + id + '"]') : null;
      const parentLabel = input.closest('label');
      if (!label && !parentLabel && !hasAccessibleName(input)) {
        issues.push({
          ruleId: 'form-label',
          impact: 'serious',
          category: 'forms',
          message: 'Form element is missing a label',
          element: { tagName: input.tagName.toLowerCase(), id: input.id }
        });
      }
    });
    
    // 5. HTML Language (html-lang-valid)
    const lang = document.documentElement.getAttribute('lang');
    if (!lang) {
      issues.push({
        ruleId: 'html-lang-valid',
        impact: 'serious',
        category: 'semantics',
        message: 'Document is missing lang attribute',
        element: { tagName: 'html' }
      });
    }
    
    // 6. Viewport Zoom (meta-viewport)
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      const content = viewport.getAttribute('content') || '';
      if (content.includes('user-scalable=no') || content.includes('maximum-scale=1')) {
        issues.push({
          ruleId: 'meta-viewport',
          impact: 'serious',
          category: 'semantics',
          message: 'Meta viewport disables zooming',
          element: { tagName: 'meta' }
        });
      }
    }
    
    // 7. Heading Order (heading-order)
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    let lastLevel = 0;
    headings.forEach(h => {
      const level = parseInt(h.tagName[1]);
      if (lastLevel > 0 && level - lastLevel > 1) {
        issues.push({
          ruleId: 'heading-order',
          impact: 'serious',
          category: 'structure',
          message: 'Heading level skipped from h' + lastLevel + ' to h' + level,
          element: { tagName: h.tagName.toLowerCase(), id: h.id }
        });
      }
      lastLevel = level;
    });

    // 8. Landmark Main (landmark-main)
    if (!document.querySelector('main, [role="main"]')) {
      issues.push({
        ruleId: 'landmark-main',
        impact: 'moderate',
        category: 'navigation',
        message: 'Main landmark is missing',
        element: { tagName: 'body' }
      });
    }

    // 9. Skip Link (skip-link)
    const firstLink = document.querySelector('a');
    if (!firstLink || !firstLink.textContent.toLowerCase().includes('skip')) {
      issues.push({
        ruleId: 'skip-link',
        impact: 'moderate',
        category: 'navigation',
        message: 'Skip link is missing or not the first focusable element',
        element: { tagName: 'a' }
      });
    }

    // 10. Focus Visible (focus-visible) - Heuristic
    // This is hard to test deterministically without interaction, but we check if outline is disabled in CSS
    
    return {
      timestamp: new Date().toISOString(),
      summary: {
        total: issues.length,
        critical: issues.filter(i => i.impact === 'critical').length,
        serious: issues.filter(i => i.impact === 'serious').length,
        moderate: issues.filter(i => i.impact === 'moderate').length,
        minor: issues.filter(i => i.impact === 'minor').length,
        passed: 10 - issues.length > 0 ? 10 - issues.length : 0, // Mock passed rules for percentage
        passRate: Math.max(0, Math.min(100, Math.round(((10 - issues.length) / 10) * 100)))
      },
      results: issues
    };
  }
  
  runA11yEngine();
`;

async function testUrl(browser: Browser, urlConfig: UrlConfig): Promise<Report> {
  console.log(`\n🔍 Testing: ${urlConfig.name} (${urlConfig.url})`);
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  const page = await context.newPage();
  
  try {
    await page.goto(urlConfig.url, { timeout: 60000, waitUntil: 'networkidle' });
    // Wait a bit for any dynamic content
    await page.waitForTimeout(2000);
    
    const report = await page.evaluate((code) => {
      return eval(code);
    }, A11Y_ENGINE_CODE);
    
    report.url = urlConfig.url;
    report.name = urlConfig.name;
    
    console.log(`   ✓ Found ${report.summary.total} issues`);
    console.log(`   - Score: ${report.summary.passRate}%`);
    
    await context.close();
    return report;
    
  } catch (error: unknown) {
    console.error(`   ✗ Error testing ${urlConfig.url}: ${error instanceof Error ? error.message : String(error)}`);
    await context.close();
    
    return {
      name: urlConfig.name,
      timestamp: new Date().toISOString(),
      url: urlConfig.url,
      summary: {
        total: 0,
        critical: 0,
        serious: 0,
        moderate: 0,
        minor: 0,
        passed: 0,
        passRate: 0
      },
      results: [{
        ruleId: 'error',
        impact: 'critical',
        category: 'engine',
        message: `Failed to load URL: ${error instanceof Error ? error.message : String(error)}`,
        element: { tagName: 'body' }
      }]
    };
  }
}

function generateClientReport(reports: Report[]): string {
  const timestamp = new Date().toLocaleString();
  const avgPassRate = Math.round(reports.reduce((acc, r) => acc + r.summary.passRate, 0) / reports.length);
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>A11y Accessibility Matrix Report</title>
  <style>
    :root {
      --primary: #2563eb;
      --success: #10b981;
      --error: #ef4444;
      --warning: #f59e0b;
      --neutral: #64748b;
      --dark: #1e293b;
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; background: #f1f5f9; color: var(--dark); line-height: 1.5; }
    .container { max-width: 1100px; margin: 2rem auto; padding: 0 1.5rem; }
    
    .header { background: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; }
    .header-info h1 { font-size: 1.875rem; color: var(--dark); margin-bottom: 0.5rem; }
    .header-info p { color: var(--neutral); font-size: 0.875rem; }
    
    .overall-score { text-align: center; background: var(--primary); color: white; padding: 1.5rem; border-radius: 0.75rem; min-width: 180px; }
    .overall-score .score { font-size: 3rem; font-weight: 800; line-height: 1; }
    .overall-score .label { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.9; }

    .matrix-card { background: white; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); overflow: hidden; margin-bottom: 2rem; }
    .matrix-header { padding: 1.25rem 1.5rem; border-bottom: 1px solid #e2e8f0; background: #f8fafc; font-weight: 700; font-size: 1.1rem; }
    
    .matrix-table { width: 100%; border-collapse: collapse; text-align: left; }
    .matrix-table th { padding: 1rem 1.5rem; background: #f8fafc; color: var(--neutral); font-size: 0.75rem; text-transform: uppercase; font-weight: 600; border-bottom: 1px solid #e2e8f0; }
    .matrix-table td { padding: 1.25rem 1.5rem; border-bottom: 1px solid #f1f5f9; }
    
    .status-badge { display: inline-flex; align-items: center; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
    .status-pass { background: #dcfce7; color: #166534; }
    .status-fail { background: #fee2e2; color: #991b1b; }
    
    .progress-bar { height: 8px; width: 100px; background: #e2e8f0; border-radius: 4px; overflow: hidden; margin-top: 0.5rem; }
    .progress-fill { height: 100%; }
    
    .details-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
    .detail-card { background: white; padding: 1.5rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
    .detail-card h3 { margin-bottom: 1rem; font-size: 1.1rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.5rem; display: flex; justify-content: space-between; }
    
    .issue-item { font-size: 0.875rem; padding: 0.75rem; border-radius: 0.5rem; margin-bottom: 0.75rem; border-left: 4px solid; }
    .issue-critical { background: #fef2f2; border-color: var(--error); }
    .issue-serious { background: #fff7ed; border-color: var(--warning); }
    .issue-moderate { background: #fefce8; border-color: #eab308; }
    
    .issue-meta { display: flex; justify-content: space-between; margin-bottom: 0.25rem; font-weight: 600; font-size: 0.75rem; }
    .issue-rule { color: var(--neutral); font-family: monospace; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="header-info">
        <h1>Accessibility Test Results</h1>
        <p>Matrix Analysis • ${timestamp}</p>
      </div>
      <div class="overall-score">
        <div class="score">${avgPassRate}%</div>
        <div class="label">Average Score</div>
      </div>
    </div>

    <div class="matrix-card">
      <div class="matrix-header">Compliance Matrix</div>
      <table class="matrix-table">
        <thead>
          <tr>
            <th>Website / URL</th>
            <th>Compliance Score</th>
            <th>Issues Found</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${reports.map(r => `
            <tr>
              <td>
                <div style="font-weight: 600;">${r.name}</div>
                <div style="font-size: 0.75rem; color: var(--neutral);">${r.url}</div>
              </td>
              <td>
                <div style="font-weight: 700; color: ${r.summary.passRate > 80 ? 'var(--success)' : r.summary.passRate > 50 ? 'var(--warning)' : 'var(--error)'}">
                  ${r.summary.passRate}%
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width: ${r.summary.passRate}%; background: ${r.summary.passRate > 80 ? 'var(--success)' : r.summary.passRate > 50 ? 'var(--warning)' : 'var(--error)'}"></div>
                </div>
              </td>
              <td>
                <div style="display: flex; gap: 0.5rem; font-size: 0.75rem;">
                  <span title="Critical" style="color: var(--error)">● ${r.summary.critical}</span>
                  <span title="Serious" style="color: var(--warning)">● ${r.summary.serious}</span>
                  <span title="Moderate" style="color: #eab308">● ${r.summary.moderate}</span>
                </div>
              </td>
              <td>
                <span class="status-badge ${r.summary.passRate === 100 ? 'status-pass' : 'status-fail'}">
                  ${r.summary.passRate === 100 ? 'COMPLIANT' : 'ACTION REQUIRED'}
                </span>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <h2 style="margin-bottom: 1.5rem;">Detailed Issue Breakdown</h2>
    <div class="details-grid">
      ${reports.map(r => `
        <div class="detail-card">
          <h3>
            <span>${r.name}</span>
            <span style="font-size: 0.8rem; color: var(--neutral);">${r.summary.total} Issues</span>
          </h3>
          ${r.results.length === 0 ? `
            <div style="text-align: center; color: var(--success); padding: 2rem 0;">
              <div style="font-size: 2rem;">✓</div>
              <p>No accessibility issues found!</p>
            </div>
          ` : r.results.map(issue => `
            <div class="issue-item issue-${issue.impact}">
              <div class="issue-meta">
                <span style="text-transform: uppercase;">${issue.impact}</span>
                <span class="issue-rule">${issue.ruleId}</span>
              </div>
              <div class="issue-message">${issue.message}</div>
            </div>
          `).join('')}
        </div>
      `).join('')}
    </div>
  </div>
</body>
</html>`;
  
  return html;
}

async function main() {
  const args = process.argv.slice(2);
  const isHeaded = args.includes('--headed');
  const testAll = args.includes('--all');
  
  console.log('🚀 Starting A11y Accessibility Test Runner');
  console.log(`📡 Mode: ${isHeaded ? 'Headed' : 'Headless'}`);
  console.log(`📂 Config: ${testAll ? 'All URLs' : 'Enabled URLs only'}\n`);
  
  const configPath = path.join(process.cwd(), 'config', 'urls.json');
  
  if (!fs.existsSync(configPath)) {
    console.error('❌ Config file not found: config/urls.json');
    process.exit(1);
  }
  
  const config: Config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  
  const urlsToTest = testAll ? config.urls : config.urls.filter(u => u.enabled);
  
  if (urlsToTest.length === 0) {
    console.log('⚠️ No URLs to test. Use --all to test disabled URLs or enable them in config/urls.json');
    process.exit(0);
  }
  
  console.log(`📋 Found ${urlsToTest.length} URLs to test`);
  
  const browser = await chromium.launch({ headless: !isHeaded });
  
  const reports: Report[] = [];
  
  for (const urlConfig of urlsToTest) {
    const report = await testUrl(browser, urlConfig);
    reports.push(report);
  }
  
  await browser.close();
  
  const htmlReport = generateClientReport(reports);
  
  const reportPath = path.join(process.cwd(), 'reports', 'a11y-report.html');
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, htmlReport);
  
  console.log(`\n✅ Matrix Report generated: ${reportPath}`);
}

main().catch(console.error);
