import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const metadata: RuleMetadata = {
  id: 'skip-link',
  wcagCriteria: ['2.4.1', '2.4.4'],
  impact: 'serious',
  category: 'navigation',
  description: 'Skip navigation link missing',
  whyItMatters: 'Without a skip link, keyboard users must tab through all navigation items.',
  howToFix: 'Add a skip navigation link as the first focusable element that links to the main content.'
};

export class SkipLinkRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (tagName !== 'body') {
      return null;
    }

    const html = context.document.documentElement;
    const links = html.querySelectorAll?.('a') || [];
    
    const hasSkipLink = Array.from(links).some(link => {
      const href = link.getAttribute?.('href');
      const text = link.textContent?.toLowerCase().trim() || '';
      const ariaLabel = link.getAttribute?.('aria-label')?.toLowerCase().trim() || '';
      
      return href && (
        href === '#main' || 
        href === '#content' || 
        href === '#main-content' ||
        text.includes('skip') ||
        ariaLabel.includes('skip') ||
        text.includes('skip to main') ||
        ariaLabel.includes('skip to main')
      );
    });

    if (!hasSkipLink) {
      return this.createResult(
        element,
        'Skip navigation link is missing. Add a link that allows keyboard users to skip to main content.',
        'medium'
      );
    }

    return null;
  }
}
