import type { A11yReport, RuleResult, ImpactLevel } from '../types.js';

interface SarifLocation {
  physicalLocation: {
    artifactLocation: {
      uri: string;
    };
    region: {
      startLine: number;
      startColumn: number;
    };
  };
}

interface SarifRule {
  id: string;
  name: string;
  shortDescription: { text: string };
  helpUri: string;
}

interface SarifResult {
  ruleId: string;
  level: string;
  message: { text: string };
  locations: SarifLocation[];
}

interface SarifRun {
  tool: {
    driver: {
      name: string;
      version: string;
      rules: SarifRule[];
    };
  };
  results: SarifResult[];
}

interface SarifLog {
  version: '2.1.0';
  schemaUri: string;
  runs: SarifRun[];
}

export class SarifFormatter {
  private toolName: string = 'A11y Engine';
  private toolVersion: string = '1.0.0';

  format(report: A11yReport, uri: string = 'document.html'): string {
    const rules = this.extractRules(report.results);
    const results = this.convertResults(report.results, uri);

    const sarif: SarifLog = {
      version: '2.1.0',
      schemaUri: 'https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json',
      runs: [{
        tool: {
          driver: {
            name: this.toolName,
            version: this.toolVersion,
            rules
          }
        },
        results
      }]
    };

    return JSON.stringify(sarif, null, 2);
  }

  private extractRules(results: RuleResult[]): SarifRule[] {
    const ruleMap = new Map<string, RuleResult>();
    
    results.forEach(result => {
      if (!ruleMap.has(result.ruleId)) {
        ruleMap.set(result.ruleId, result);
      }
    });

    return Array.from(ruleMap.values()).map(result => ({
      id: result.ruleId,
      name: result.ruleId,
      shortDescription: { text: result.message },
      helpUri: `https://wcag.org/${result.ruleId}`
    }));
  }

  private convertResults(results: RuleResult[], uri: string): SarifResult[] {
    return results.map(result => ({
      ruleId: result.ruleId,
      level: this.mapImpactToLevel(result.impact),
      message: { text: result.message },
      locations: [{
        physicalLocation: {
          artifactLocation: { uri },
          region: {
            startLine: 1,
            startColumn: 1
          }
        }
      }]
    }));
  }

  private mapImpactToLevel(impact: ImpactLevel): string {
    const mapping: Record<ImpactLevel, string> = {
      critical: 'error',
      serious: 'error',
      moderate: 'warning',
      minor: 'note'
    };
    return mapping[impact];
  }
}

export const sarifFormatter = new SarifFormatter();
