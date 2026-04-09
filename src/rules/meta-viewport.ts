import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const metadata: RuleMetadata = {
  id: 'meta-viewport',
  wcagCriteria: ['1.4.4', '1.4.10'],
  impact: 'serious',
  category: 'semantics',
  description: 'Meta viewport disables zooming',
  whyItMatters: 'Disabling zoom prevents users with low vision from enlarging content.',
  howToFix: 'Remove user-scalable=no from the viewport meta tag, or set maximum-scale to at least 2.'
};

export class MetaViewportRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (tagName !== 'head') {
      return null;
    }

    const meta = context.document.querySelector?.('meta[name="viewport"]');
    
    if (!meta) {
      return null;
    }

    const content = meta.getAttribute?.('content');
    
    if (!content) {
      return null;
    }

    const hasUserScalableNo = content.toLowerCase().includes('user-scalable=no') || 
                             content.toLowerCase().includes('user-scalable=0');
    
    const maxScaleMatch = content.toLowerCase().match(/maximum-scale=(\d+)/);
    const hasLowMaxScale = maxScaleMatch && parseFloat(maxScaleMatch[1]) < 2;

    if (hasUserScalableNo || hasLowMaxScale) {
      return this.createResult(
        element,
        'Viewport meta tag disables zooming. Set user-scalable=yes or maximum-scale >= 2.',
        'high'
      );
    }

    return null;
  }
}
