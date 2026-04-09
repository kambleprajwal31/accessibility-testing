import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const INPUT_ELEMENTS = new Set([
  'input', 'select', 'textarea'
]);

const metadata: RuleMetadata = {
  id: 'form-label',
  wcagCriteria: ['1.3.1', '3.3.2'],
  impact: 'serious',
  category: 'forms',
  description: 'Form element is missing a label',
  whyItMatters: 'Without labels, form inputs are unusable for screen reader users.',
  howToFix: 'Associate a <label> element using for attribute or wrap the input.'
};

export class FormLabelRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (!INPUT_ELEMENTS.has(tagName || '')) {
      return null;
    }

    const type = element.getAttribute?.('type')?.toLowerCase();
    if (type === 'hidden' || type === 'submit' || type === 'button' || type === 'image' || type === 'reset') {
      return null;
    }

    if (this.isHiddenFromAT(element, context)) {
      return null;
    }

    const hasLabel = this.hasAssociatedLabel(element, context);

    if (!hasLabel) {
      return this.createResult(
        element,
        `Form element is missing a label. Associate a <label> element using for attribute or wrap the input.`,
        'high'
      );
    }

    return null;
  }

  private hasAssociatedLabel(element: Element, context: DOMContext): boolean {
    const id = element.id;
    
    if (id) {
      const label = context.document.querySelector(`label[for="${id}"]`);
      if (label) return true;
    }

    const parent = element.parentElement;
    if (parent && parent.tagName?.toLowerCase() === 'label') {
      return true;
    }

    const ariaLabel = element.getAttribute?.('aria-label');
    if (ariaLabel && ariaLabel.trim().length > 0) return true;

    const ariaLabelledby = element.getAttribute?.('aria-labelledby');
    if (ariaLabelledby && ariaLabelledby.trim().length > 0) return true;

    const title = element.getAttribute?.('title');
    if (title && title.trim().length > 0) return true;

    return false;
  }
}
