import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const metadata: RuleMetadata = {
  id: 'landmark-main',
  wcagCriteria: ['1.3.1', '2.4.1'],
  impact: 'moderate',
  category: 'navigation',
  description: 'Main landmark missing',
  whyItMatters: 'Without a main landmark, screen reader users cannot easily navigate to main content.',
  howToFix: 'Add role="main" to the main content container or use a <main> element.'
};

export class LandmarkMainRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (tagName !== 'body') {
      return null;
    }

    const mainElement = context.document.querySelector?.('main');
    const mainRole = context.document.querySelector?.('[role="main"]');
    const mainRegion = context.document.querySelector?.('[role="region"]');

    if (!mainElement && !mainRole && !mainRegion) {
      return this.createResult(
        element,
        'Main landmark is missing. Use <main> element or role="main" to identify main content.',
        'medium'
      );
    }

    return null;
  }
}
