export interface Element {
  tagName: string;
  id?: string;
  className?: string;
  lang?: string;
  title?: string;
  alt?: string;
  src?: string;
  href?: string;
  role?: string;
  ariaLabel?: string;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  ariaHidden?: boolean;
  ariaDisabled?: boolean;
  ariaExpanded?: boolean;
  ariaChecked?: boolean;
  tabIndex?: number;
  disabled?: boolean;
  autocomplete?: string;
  inputMode?: string;
  readonly getAttribute: (name: string) => string | null;
  readonly hasAttribute: (name: string) => boolean;
  readonly querySelectorAll: (selector: string) => Element[];
  readonly closest: (selector: string) => Element | null;
  readonly querySelector: (selector: string) => Element | null;
  readonly parentElement: Element | null;
  readonly children: Element[];
  readonly textContent: string;
  readonly innerHTML: string;
  readonly style?: CSSStyleDeclaration;
}

export interface Document {
  documentElement: Element;
  body: Element;
  querySelectorAll: (selector: string) => Element[];
  querySelector: (selector: string) => Element | null;
  createElement: (tag: string) => Element;
}

export interface Window {
  document: Document;
  getComputedStyle: (element: Element) => CSSStyleDeclaration;
}

export interface CSSStyleDeclaration {
  color?: string;
  backgroundColor?: string;
  background?: string;
  fontSize?: string;
  fontWeight?: string;
  display?: string;
  visibility?: string;
  opacity?: string;
}

export interface DOMContext {
  window: Window;
  document: Document;
}

export type ImpactLevel = 'critical' | 'serious' | 'moderate' | 'minor';

export type RuleCategory = 'aria' | 'contrast' | 'semantics' | 'keyboard' | 'forms' | 'images' | 'navigation' | 'structure';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface RuleMetadata {
  id: string;
  wcagCriteria: string[];
  impact: ImpactLevel;
  category: RuleCategory;
  description: string;
  whyItMatters: string;
  howToFix: string;
}

export interface RuleResult {
  ruleId: string;
  impact: ImpactLevel;
  category: RuleCategory;
  element: ElementInfo;
  message: string;
  whyItMatters: string;
  confidence: ConfidenceLevel;
  howToFix: string;
}

export interface ElementInfo {
  tagName: string;
  id?: string;
  xpath?: string;
  cssSelector?: string;
  outerHTML?: string;
  ariaRole?: string;
  accessibleName?: string;
}

export interface A11yConfig {
  context: DOMContext;
  locale?: string;
  rules?: string[];
  categories?: RuleCategory[];
  excludePatterns?: RegExp[];
  includePatterns?: RegExp[];
  runOptionalChecks?: boolean;
  getMessageFunction?: (ruleId: string, params?: Record<string, string>) => string;
}

export interface A11yReport {
  timestamp: string;
  url?: string;
  summary: ReportSummary;
  results: RuleResult[];
  passed: RuleResult[];
  locale: string;
}

export interface ReportSummary {
  total: number;
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
  passed: number;
  passRate: number;
}

export interface Rule {
  metadata: RuleMetadata;
  check: (element: Element, context: DOMContext) => Promise<RuleResult | null> | RuleResult | null;
}
