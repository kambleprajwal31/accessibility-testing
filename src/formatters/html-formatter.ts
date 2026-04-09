import type { A11yReport, RuleResult, ImpactLevel } from '../types.js';

const impactColors: Record<ImpactLevel, string> = {
  critical: '#d32f2f',
  serious: '#f57c00',
  moderate: '#fbc02d',
  minor: '#7cb342'
};

export class HTMLFormatter {
  format(report: A11yReport): string {
    const { summary, results, timestamp } = report;
    
    const html = `
<!DOCTYPE html>
<html lang="${report.locale}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>A11y Accessibility Report</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; background: #f5f5f5; }
    .container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
    h1 { font-size: 2rem; margin-bottom: 0.5rem; }
    .timestamp { color: #666; font-size: 0.9rem; margin-bottom: 2rem; }
    .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .summary-card { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center; }
    .summary-card.critical { border-top: 4px solid ${impactColors.critical}; }
    .summary-card.serious { border-top: 4px solid ${impactColors.serious}; }
    .summary-card.moderate { border-top: 4px solid ${impactColors.moderate}; }
    .summary-card.minor { border-top: 4px solid ${impactColors.minor}; }
    .summary-card.total { border-top: 4px solid #1976d2; }
    .summary-card .count { font-size: 2.5rem; font-weight: bold; }
    .summary-card .label { color: #666; font-size: 0.9rem; }
    .results { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .result-item { padding: 1.5rem; border-bottom: 1px solid #eee; }
    .result-item:last-child { border-bottom: none; }
    .result-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem; }
    .badge { padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.8rem; font-weight: 600; color: white; }
    .badge.critical { background: ${impactColors.critical}; }
    .badge.serious { background: ${impactColors.serious}; }
    .badge.moderate { background: ${impactColors.moderate}; }
    .badge.minor { background: ${impactColors.minor}; }
    .rule-id { font-family: monospace; background: #f0f0f0; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.85rem; }
    .result-message { margin-bottom: 1rem; }
    .result-details { font-size: 0.9rem; color: #666; }
    .result-details h4 { color: #333; margin: 0.5rem 0; }
    .result-details ul { margin-left: 1.5rem; }
    .pass-rate { text-align: center; padding: 1rem; background: #e3f2fd; border-radius: 8px; margin-bottom: 2rem; }
    .pass-rate .rate { font-size: 2rem; font-weight: bold; color: #1976d2; }
    .no-issues { text-align: center; padding: 3rem; background: #e8f5e9; border-radius: 8px; color: #2e7d32; }
  </style>
</head>
<body>
  <div class="container">
    <h1>A11y Accessibility Report</h1>
    <p class="timestamp">Generated: ${new Date(timestamp).toLocaleString()}</p>
    
    <div class="summary">
      <div class="summary-card total">
        <div class="count">${summary.total}</div>
        <div class="label">Total Issues</div>
      </div>
      <div class="summary-card critical">
        <div class="count">${summary.critical}</div>
        <div class="label">Critical</div>
      </div>
      <div class="summary-card serious">
        <div class="count">${summary.serious}</div>
        <div class="label">Serious</div>
      </div>
      <div class="summary-card moderate">
        <div class="count">${summary.moderate}</div>
        <div class="label">Moderate</div>
      </div>
      <div class="summary-card minor">
        <div class="count">${summary.minor}</div>
        <div class="label">Minor</div>
      </div>
    </div>
    
    <div class="pass-rate">
      <div class="rate">${summary.passRate}%</div>
      <div>Pass Rate</div>
    </div>
    
    ${results.length === 0 
      ? '<div class="no-issues">✓ No accessibility issues found</div>'
      : `<div class="results">
          ${results.map(result => this.formatResultItem(result)).join('')}
        </div>`
    }
  </div>
</body>
</html>`;
    
    return html;
  }

  private formatResultItem(result: RuleResult): string {
    return `
    <div class="result-item">
      <div class="result-header">
        <span class="badge ${result.impact}">${result.impact.toUpperCase()}</span>
        <span class="rule-id">${result.ruleId}</span>
        <span>${result.category}</span>
      </div>
      <div class="result-message">${result.message}</div>
      <div class="result-details">
        <h4>Why it matters:</h4>
        <p>${result.whyItMatters}</p>
        <h4>How to fix:</h4>
        <p>${result.howToFix}</p>
        ${result.element.xpath ? `<p><strong>Element:</strong> ${result.element.xpath}</p>` : ''}
      </div>
    </div>`;
  }
}

export const htmlFormatter = new HTMLFormatter();
