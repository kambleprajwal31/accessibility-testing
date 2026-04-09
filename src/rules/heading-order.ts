import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const metadata: RuleMetadata = {
  id: 'heading-order',
  wcagCriteria: ['1.3.1', '2.4.6'],
  impact: 'serious',
  category: 'structure',
  description: 'Heading levels skip',
  whyItMatters: 'Skipping heading levels breaks the document outline and confuses screen reader users.',
  howToFix: 'Use headings in sequential order without skipping levels.'
};

export class HeadingOrderRule extends BaseRule {
  metadata = metadata;

  check(element: Element, _context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (!['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName || '')) {
      return null;
    }

    if (this.isHiddenFromAT(element, _context)) {
      return null;
    }

    const headingLevel = parseInt(tagName!.replace('h', ''), 10);
    const previousHeading = this.getPreviousHeading(element);
    
    if (previousHeading) {
      const prevLevel = parseInt(previousHeading.tagName!.replace('h', ''), 10);
      
      if (headingLevel - prevLevel > 1) {
        return this.createResult(
          element,
          `Heading level skips from h${prevLevel} to h${headingLevel}. Use sequential heading levels.`,
          'high'
        );
      }
    }

    return null;
  }

  private getPreviousHeading(element: Element): Element | null {
    let current: Element | null = element;
    
    while (current = this.getPreviousSibling(current)) {
      const tagName = current.tagName?.toLowerCase();
      if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName || '')) {
        return current;
      }
    }
    
    return null;
  }

  private getPreviousSibling(element: Element): Element | null {
    const parent = element.parentElement;
    if (!parent) return null;
    
    const siblings = parent.children;
    let found = false;
    
    for (let i = 0; i < siblings.length; i++) {
      if (siblings[i] === element) {
        found = true;
      } else if (found) {
        return siblings[i];
      }
    }
    
    return null;
  }
}
