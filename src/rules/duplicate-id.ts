import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

export class DuplicateIdRule extends BaseRule {
  metadata: RuleMetadata = {
    id: 'duplicate-id',
    wcagCriteria: ['4.1.1'],
    impact: 'serious',
    category: 'semantics',
    description: 'Duplicate ID attribute found',
    whyItMatters: 'Duplicate IDs break label associations, ARIA references, and CSS targeting.',
    howToFix: 'Ensure all id attributes are unique within the document.'
  };

  check(element: Element, context: DOMContext): RuleResult | null {
    const id = element.id;
    
    if (!id || id.trim() === '') {
      return null;
    }

    const selector = `#${CSS.escape(id)}`;
    const duplicates = context.document.querySelectorAll(selector);
    
    if (duplicates.length > 1) {
      return this.createResult(
        element,
        `Duplicate ID "${id}" found. IDs must be unique in the document.`,
        'high'
      );
    }

    return null;
  }
}
