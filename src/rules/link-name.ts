import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const metadata: RuleMetadata = {
  id: 'link-name',
  wcagCriteria: ['2.4.4', '4.1.2'],
  impact: 'serious',
  category: 'navigation',
  description: 'Link is missing accessible name',
  whyItMatters: 'Links without accessible names are unusable for screen reader users.',
  howToFix: 'Provide visible text, aria-label, or aria-labelledby.'
};

export class LinkNameRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (tagName !== 'a') {
      return null;
    }

    const href = element.getAttribute?.('href');
    if (!href || href === '#' || href.startsWith('javascript:')) {
      return null;
    }

    if (this.isHiddenFromAT(element, context)) {
      return null;
    }

    const hasName = this.hasAccessibleName(element);

    if (!hasName) {
      return this.createResult(
        element,
        `Link is missing accessible name. Add text content, aria-label, or aria-labelledby.`,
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

    const img = element.querySelector?.('img');
    if (img) {
      const imgAlt = img.getAttribute?.('alt');
      if (imgAlt && imgAlt.trim().length > 0) return true;
    }

    return false;
  }
}
