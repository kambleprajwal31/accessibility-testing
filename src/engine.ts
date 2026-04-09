import type { A11yConfig, A11yReport, RuleResult, DOMContext, RuleCategory, ReportSummary } from './types.js';
import { ruleEngine, BaseRule } from './rules/rule-engine.js';
import { localizationManager } from './localization.js';
import { ImgAltMissingRule } from './rules/img-alt-missing.js';
import { AriaRoleValidRule } from './rules/aria-role-valid.js';
import { ButtonNameRule } from './rules/button-name.js';
import { FormLabelRule } from './rules/form-label.js';
import { LinkNameRule } from './rules/link-name.js';
import { ColorContrastRule } from './rules/color-contrast.js';
import { HtmlLangValidRule } from './rules/html-lang-valid.js';
import { DuplicateIdRule } from './rules/duplicate-id.js';
import { HeadingOrderRule } from './rules/heading-order.js';
import { SkipLinkRule } from './rules/skip-link.js';
import { FocusVisibleRule } from './rules/focus-visible.js';
import { LandmarkMainRule } from './rules/landmark-main.js';
import { MetaViewportRule } from './rules/meta-viewport.js';
import { loadAllTranslations } from './localizations.js';

export class A11yEngine {
  private context: DOMContext;
  private locale: string = 'en';
  private enabledCategories: Set<RuleCategory> = new Set();

  constructor(config: A11yConfig) {
    this.context = config.context;
    this.locale = config.locale || 'en';
    localizationManager.setLocale(this.locale);
    loadAllTranslations();
    this.registerDefaultRules();
    this.applyConfig(config);
  }

  private registerDefaultRules(): void {
    const defaultRules: BaseRule[] = [
      new ImgAltMissingRule(),
      new AriaRoleValidRule(),
      new ButtonNameRule(),
      new FormLabelRule(),
      new LinkNameRule(),
      new ColorContrastRule(),
      new HtmlLangValidRule(),
      new DuplicateIdRule(),
      new HeadingOrderRule(),
      new SkipLinkRule(),
      new FocusVisibleRule(),
      new LandmarkMainRule(),
      new MetaViewportRule()
    ];

    defaultRules.forEach(rule => {
      ruleEngine.registerRule(rule);
    });
  }

  private applyConfig(config: A11yConfig): void {
    if (config.rules && config.rules.length > 0) {
      ruleEngine.disableAllRules();
      config.rules.forEach(ruleId => {
        ruleEngine.enableRule(ruleId);
      });
    }

    if (config.categories && config.categories.length > 0) {
      this.enabledCategories = new Set(config.categories);
    }
  }

  async run(): Promise<A11yReport> {
    const allElements = this.context.document.querySelectorAll('*');
    const results: RuleResult[] = [];
    const passed: RuleResult[] = [];

    const rulesToRun = this.getRulesToRun();

    for (const element of allElements) {
      for (const rule of rulesToRun) {
        try {
          const result = await rule.check(element, this.context);
          
          if (result) {
            if (this.shouldIncludeResult(result)) {
              results.push(result);
            }
          }
        } catch (error) {
          console.warn(`Error running rule ${rule.metadata.id}:`, error);
        }
      }
    }

    const summary = this.calculateSummary(results, passed);

    return {
      timestamp: new Date().toISOString(),
      summary,
      results,
      passed,
      locale: this.locale
    };
  }

  private getRulesToRun(): BaseRule[] {
    let rules = ruleEngine.getEnabledRules();

    if (this.enabledCategories.size > 0) {
      rules = rules.filter(rule => 
        this.enabledCategories.has(rule.metadata.category)
      );
    }

    return rules;
  }

  private shouldIncludeResult(result: RuleResult): boolean {
    if (this.enabledCategories.size > 0 && 
        !this.enabledCategories.has(result.category)) {
      return false;
    }

    return true;
  }

  private calculateSummary(results: RuleResult[], passed: RuleResult[]): ReportSummary {
    const counts = {
      critical: 0,
      serious: 0,
      moderate: 0,
      minor: 0
    };

    results.forEach(result => {
      counts[result.impact]++;
    });

    const total = results.length;
    const passedCount = passed.length;

    return {
      total,
      ...counts,
      passed: passedCount,
      passRate: total > 0 ? Math.round((passedCount / total) * 100) : 100
    };
  }

  enableRule(ruleId: string): void {
    ruleEngine.enableRule(ruleId);
  }

  disableRule(ruleId: string): void {
    ruleEngine.disableRule(ruleId);
  }

  registerRule(rule: BaseRule): void {
    ruleEngine.registerRule(rule);
  }

  getAvailableRules(): string[] {
    return ruleEngine.getAllRules().map(r => r.metadata.id);
  }

  setLocale(locale: string): void {
    this.locale = locale;
    localizationManager.setLocale(locale);
  }
}

export function createA11yEngine(config: A11yConfig): A11yEngine {
  return new A11yEngine(config);
}
