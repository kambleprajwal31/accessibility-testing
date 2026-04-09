import type { A11yReport } from '../types.js';

export interface JSONFormatterOptions {
  pretty?: boolean;
  includePassed?: boolean;
  filterByImpact?: string[];
}

export class JSONFormatter {
  format(report: A11yReport, options: JSONFormatterOptions = {}): string {
    const { pretty = true, includePassed = false, filterByImpact = [] } = options;

    let results = report.results;

    if (filterByImpact.length > 0) {
      results = results.filter(r => filterByImpact.includes(r.impact));
    }

    const output: Record<string, unknown> = {
      timestamp: report.timestamp,
      summary: report.summary,
      results: results
    };

    if (includePassed) {
      output.passed = report.passed;
    }

    if (pretty) {
      return JSON.stringify(output, null, 2);
    }

    return JSON.stringify(output);
  }

  formatSummary(report: A11yReport): string {
    return JSON.stringify(report.summary, null, 2);
  }
}

export const jsonFormatter = new JSONFormatter();
