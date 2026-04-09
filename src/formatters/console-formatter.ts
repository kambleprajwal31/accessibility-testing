import type { A11yReport, RuleResult, ImpactLevel } from '../types.js';

const impactColors: Record<ImpactLevel, string> = {
  critical: '\x1b[31m',
  serious: '\x1b[33m',
  moderate: '\x1b[36m',
  minor: '\x1b[90m'
};

const reset = '\x1b[0m';
const bold = '\x1b[1m';

export interface ConsoleFormatterOptions {
  useColors?: boolean;
  verbose?: boolean;
  groupBy?: 'impact' | 'category' | 'rule';
}

export class ConsoleFormatter {
  format(report: A11yReport, options: ConsoleFormatterOptions = {}): string {
    const { useColors = true, verbose = false, groupBy = 'impact' } = options;

    const lines: string[] = [];

    lines.push(this.formatHeader(report));
    lines.push('');
    lines.push(this.formatSummary(report, useColors));
    lines.push('');

    if (report.results.length > 0) {
      lines.push(this.formatResults(report.results, { useColors, verbose, groupBy }));
    } else {
      lines.push(useColors ? '\x1b[32m✓ No accessibility issues found\x1b[0m' : '✓ No accessibility issues found');
    }

    return lines.join('\n');
  }

  private formatHeader(report: A11yReport): string {
    return `${bold}A11y Accessibility Report${reset}\nGenerated: ${new Date(report.timestamp).toLocaleString()}\nLocale: ${report.locale}`;
  }

  private formatSummary(report: A11yReport, useColors: boolean): string {
    const { summary } = report;
    const lines: string[] = [];

    lines.push(`${bold}Summary:${reset}`);
    lines.push(`  Total Issues: ${summary.total}`);
    
    if (useColors) {
      lines.push(`  ${impactColors.critical}Critical: ${summary.critical}${reset}`);
      lines.push(`  ${impactColors.serious}Serious: ${summary.serious}${reset}`);
      lines.push(`  ${impactColors.moderate}Moderate: ${summary.moderate}${reset}`);
      lines.push(`  ${impactColors.minor}Minor: ${summary.minor}${reset}`);
    } else {
      lines.push(`  Critical: ${summary.critical}`);
      lines.push(`  Serious: ${summary.serious}`);
      lines.push(`  Moderate: ${summary.moderate}`);
      lines.push(`  Minor: ${summary.minor}`);
    }

    lines.push(`  Pass Rate: ${summary.passRate}%`);

    return lines.join('\n');
  }

  private formatResults(results: RuleResult[], options: ConsoleFormatterOptions): string {
    const { useColors, verbose, groupBy = 'impact' } = options;
    const lines: string[] = [];

    const grouped = this.groupResults(results, groupBy);

    for (const [group, items] of Object.entries(grouped)) {
      const impact = items[0].impact;
      const color = useColors ? impactColors[impact] : '';
      
      lines.push(`${color}${bold}${group}${reset} (${items.length})`);
      
      items.forEach((result, index) => {
        lines.push(this.formatResultItem(result, index + 1, { useColors, verbose }));
      });
      
      lines.push('');
    }

    return lines.join('\n');
  }

  private groupResults(results: RuleResult[], groupBy: string): Record<string, RuleResult[]> {
    const groups: Record<string, RuleResult[]> = {};

    results.forEach(result => {
      let key: string;
      
      switch (groupBy) {
        case 'category':
          key = result.category;
          break;
        case 'rule':
          key = result.ruleId;
          break;
        case 'impact':
        default:
          key = result.impact;
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(result);
    });

    return groups;
  }

  private formatResultItem(result: RuleResult, index: number, options: ConsoleFormatterOptions): string {
    const { useColors, verbose } = options;
    const color = useColors ? impactColors[result.impact] : '';
    
    const lines: string[] = [];
    const prefix = `  ${index}.`;
    
    lines.push(`${prefix} ${color}[${result.ruleId}]${reset} (${result.category})`);
    lines.push(`${prefix} ${result.message}`);
    
    if (verbose) {
      lines.push(`${prefix} Why: ${result.whyItMatters}`);
      lines.push(`${prefix} Fix: ${result.howToFix}`);
      if (result.element.xpath) {
        lines.push(`${prefix} Element: ${result.element.xpath}`);
      }
    }

    return lines.join('\n');
  }
}

export const consoleFormatter = new ConsoleFormatter();
