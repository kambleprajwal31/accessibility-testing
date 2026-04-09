import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const metadata: RuleMetadata = {
  id: 'img-alt-missing',
  wcagCriteria: ['1.1.1'],
  impact: 'critical',
  category: 'images',
  description: 'Image is missing alternative text',
  whyItMatters: 'Screen readers cannot convey the meaning of images without alternative text.',
  howToFix: 'Add an alt attribute to the image.'
};

export class ImgAltMissingRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    if (element.tagName?.toLowerCase() !== 'img') {
      return null;
    }

    if (this.isHiddenFromAT(element, context)) {
      return null;
    }

    const alt = element.getAttribute?.('alt');
    const role = element.getAttribute?.('role');

    if (role === 'presentation' || role === 'none') {
      return null;
    }

    if (alt === null || alt === undefined) {
      return this.createResult(
        element,
        `Image is missing alternative text. Add an alt attribute to describe the image.`,
        'high'
      );
    }

    if (typeof alt === 'string' && alt.trim() === '') {
      return null;
    }

    if (alt && alt.length > 150) {
      return this.createResult(
        element,
        `Image alternative text is too long (${alt.length} characters). Keep it under 150 characters.`,
        'medium'
      );
    }

    return null;
  }
}
