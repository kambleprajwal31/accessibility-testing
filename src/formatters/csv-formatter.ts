import type { A11yReport } from '../types.js';

export class CSVFormatter {
  format(report: A11yReport): string {
    const headers = ['Rule ID', 'Impact', 'Category', 'Message', 'Why It Matters', 'How To Fix', 'Element Tag', 'Element ID', 'XPath', 'Confidence'];
    const rows: string[] = [headers.join(',')];

    report.results.forEach(result => {
      const row = [
        this.escapeCSV(result.ruleId),
        this.escapeCSV(result.impact),
        this.escapeCSV(result.category),
        this.escapeCSV(result.message),
        this.escapeCSV(result.whyItMatters),
        this.escapeCSV(result.howToFix),
        this.escapeCSV(result.element.tagName),
        this.escapeCSV(result.element.id || ''),
        this.escapeCSV(result.element.xpath || ''),
        this.escapeCSV(result.confidence)
      ];
      rows.push(row.join(','));
    });

    return rows.join('\n');
  }

  private escapeCSV(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  formatSummary(report: A11yReport): string {
    const headers = ['Impact', 'Count'];
    const rows: string[] = [headers.join(',')];

    const summary = [
      ['Critical', report.summary.critical.toString()],
      ['Serious', report.summary.serious.toString()],
      ['Moderate', report.summary.moderate.toString()],
      ['Minor', report.summary.minor.toString()],
      ['Total', report.summary.total.toString()],
      ['Pass Rate', `${report.summary.passRate}%`]
    ];

    summary.forEach(row => {
      rows.push(row.join(','));
    });

    return rows.join('\n');
  }
}

export const csvFormatter = new CSVFormatter();
