import type { Rule, RuleMetadata, RuleResult, Element, DOMContext, ElementInfo, ConfidenceLevel, ImpactLevel, RuleCategory } from '../types.js';
import { localizationManager } from '../localization.js';

export abstract class BaseRule implements Rule {
  abstract metadata: RuleMetadata;

  abstract check(element: Element, context: DOMContext): Promise<RuleResult | null> | RuleResult | null;

  protected createResult(element: Element, message: string, confidence: ConfidenceLevel = 'high'): RuleResult {
    const elementInfo = this.extractElementInfo(element);
    
    return {
      ruleId: this.metadata.id,
      impact: this.metadata.impact,
      category: this.metadata.category,
      element: elementInfo,
      message,
      whyItMatters: localizationManager.tWhy(`rule/${this.metadata.id}`),
      confidence,
      howToFix: localizationManager.tHowToFix(`rule/${this.metadata.id}`)
    };
  }

  protected extractElementInfo(element: Element): ElementInfo {
    return {
      tagName: element.tagName?.toLowerCase() || 'unknown',
      id: element.id,
      xpath: this.generateXPath(element),
      cssSelector: this.generateCSSSelector(element),
      outerHTML: element.innerHTML ? `<${element.tagName.toLowerCase()}>...</${element.tagName.toLowerCase()}>` : undefined,
      ariaRole: element.role || element.getAttribute?.('role') || undefined,
      accessibleName: this.getAccessibleName(element)
    };
  }

  private generateXPath(element: Element): string {
    if (element.id) {
      return `//*[@id="${element.id}"]`;
    }
    
    const parts: string[] = [];
    let current: Element | null = element;
    
    while (current && current.tagName) {
      let index = 1;
      const siblings: Element[] = current.parentElement?.children || [];
      
      for (let i = 0; i < siblings.length; i++) {
        if (siblings[i].tagName === current.tagName) {
          if (siblings[i] === current) {
            break;
          }
          index++;
        }
      }
      
      parts.unshift(`${current.tagName.toLowerCase()}[${index}]`);
      current = current.parentElement;
    }
    
    return `/${parts.join('/')}`;
  }

  private generateCSSSelector(element: Element): string {
    if (element.id) {
      return `#${element.id}`;
    }
    
    const parts: string[] = [];
    let current: Element | null = element;
    
    while (current && current.tagName) {
      let selector = current.tagName.toLowerCase();
      
      if (element.id) {
        selector += `#${element.id}`;
      }
      
      parts.unshift(selector);
      current = current.parentElement;
    }
    
    return parts.join(' > ');
  }

  protected getAccessibleName(element: Element): string | undefined {
    const ariaLabel = element.getAttribute?.('aria-label');
    if (ariaLabel) return ariaLabel;
    
    const ariaLabelledby = element.getAttribute?.('aria-labelledby');
    if (ariaLabelledby) return `aria-labelledby="${ariaLabelledby}"`;
    
    const title = element.title;
    if (title) return title;
    
    const alt = element.getAttribute?.('alt');
    if (alt) return alt;
    
    return element.textContent?.trim() || undefined;
  }

  protected isHiddenFromAT(element: Element, context: DOMContext): boolean {
    const style = context.window.getComputedStyle(element);
    
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return true;
    }
    
    if (element.getAttribute?.('aria-hidden') === 'true') {
      return true;
    }
    
    return false;
  }

  protected isElementVisible(element: Element, context: DOMContext): boolean {
    const style = context.window.getComputedStyle(element);
    
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    
    return true;
  }
}

export class RuleEngine {
  private rules: Map<string, BaseRule> = new Map();
  private enabledRules: Set<string> = new Set();

  constructor() {}

  registerRule(rule: BaseRule): void {
    this.rules.set(rule.metadata.id, rule);
    this.enabledRules.add(rule.metadata.id);
  }

  unregisterRule(ruleId: string): void {
    this.rules.delete(ruleId);
    this.enabledRules.delete(ruleId);
  }

  enableRule(ruleId: string): void {
    if (this.rules.has(ruleId)) {
      this.enabledRules.add(ruleId);
    }
  }

  disableRule(ruleId: string): void {
    this.enabledRules.delete(ruleId);
  }

  enableAllRules(): void {
    this.rules.forEach((_, ruleId) => {
      this.enabledRules.add(ruleId);
    });
  }

  disableAllRules(): void {
    this.enabledRules.clear();
  }

  getRule(ruleId: string): BaseRule | undefined {
    return this.rules.get(ruleId);
  }

  getAllRules(): BaseRule[] {
    return Array.from(this.rules.values());
  }

  getEnabledRules(): BaseRule[] {
    return Array.from(this.enabledRules).map(id => this.rules.get(id)!).filter(Boolean);
  }

  isRuleEnabled(ruleId: string): boolean {
    return this.enabledRules.has(ruleId);
  }

  getRulesByCategory(category: RuleCategory): BaseRule[] {
    return this.getEnabledRules().filter(rule => rule.metadata.category === category);
  }

  getRulesByImpact(impact: ImpactLevel): BaseRule[] {
    return this.getEnabledRules().filter(rule => rule.metadata.impact === impact);
  }
}

export const ruleEngine = new RuleEngine();
