import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const metadata: RuleMetadata = {
  id: 'button-name',
  wcagCriteria: ['4.1.2', '2.4.4', '2.4.9'],
  impact: 'critical',
  category: 'aria',
  description: 'Button is missing accessible name',
  whyItMatters: 'Buttons without accessible names are unusable for screen reader users.',
  howToFix: 'Provide visible text, aria-label, aria-labelledby, or title.'
};

export class ButtonNameRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (tagName !== 'button' && tagName !== 'input') {
      return null;
    }

    if (tagName === 'input') {
      const type = element.getAttribute?.('type')?.toLowerCase();
      if (type !== 'submit' && type !== 'button' && type !== 'image' && type !== 'reset') {
        return null;
      }
    }

    if (this.isHiddenFromAT(element, context)) {
      return null;
    }

    const hasName = this.hasAccessibleName(element);

    if (!hasName) {
      return this.createResult(
        element,
        `Button is missing accessible name. Add text content, aria-label, aria-labelledby, or title.`,
        'high'
      );
    }

    return null;
  }

  private hasAccessibleName(element: Element): boolean {
    const ariaLabel = element.getAttribute?.('aria-label');
    if (ariaLabel && ariaLabel.trim().length > 0) return true;

    const ariaLabelledby = element.getAttribute?.('aria-labelledby');
    if (ariaLabelledby && ariaLabelledby.trim().length > 0) return true;

    const title = element.getAttribute?.('title');
    if (title && title.trim().length > 0) return true;

    const textContent = element.textContent?.trim();
    if (textContent && textContent.length > 0) return true;

    const alt = element.getAttribute?.('alt');
    if (alt && alt.trim().length > 0) return true;

    const value = element.getAttribute?.('value');
    const inputType = element.getAttribute?.('type')?.toLowerCase();
    if (inputType === 'submit' || inputType === 'image' || inputType === 'reset') {
      if (value && value.trim().length > 0) return true;
    }

    return false;
  }
}
