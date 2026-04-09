import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

interface ExtendedCSSStyleDeclaration {
  color?: string;
  backgroundColor?: string;
  background?: string;
  fontSize?: string;
  fontWeight?: string;
  display?: string;
  visibility?: string;
  opacity?: string;
  outline?: string;
  outlineWidth?: string;
  outlineColor?: string;
}

const metadata: RuleMetadata = {
  id: 'focus-visible',
  wcagCriteria: ['2.4.7', '2.4.11'],
  impact: 'serious',
  category: 'keyboard',
  description: 'Focus indicator missing',
  whyItMatters: 'Without visible focus indicators, keyboard users cannot see which element has focus.',
  howToFix: 'Ensure all interactive elements have visible focus styles using :focus-visible or :focus.'
};

export class FocusVisibleRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    if (!this.isFocusable(element)) {
      return null;
    }

    if (this.isHiddenFromAT(element, context)) {
      return null;
    }

    const style = context.window.getComputedStyle(element) as unknown as ExtendedCSSStyleDeclaration;
    
    const hasOutline = style.outline && style.outline !== 'none' && style.outline !== 'auto';
    const outlineWidth = parseInt(style.outlineWidth || '0', 10);
    const hasOutlineColor = style.outlineColor && style.outlineColor !== 'rgba(0, 0, 0, 0)';
    
    const hasVisibleFocus = hasOutline && outlineWidth > 0 && hasOutlineColor;
    
    const backgroundColor = style.backgroundColor || 'rgba(0, 0, 0, 0)';
    const hasBackgroundChange = backgroundColor !== 'rgba(0, 0, 0, 0)' && backgroundColor !== 'transparent';

    if (!hasVisibleFocus && !hasBackgroundChange) {
      return this.createResult(
        element,
        `Focus indicator is missing or not visible. Add visible focus styles (outline, background-color).`,
        'medium'
      );
    }

    return null;
  }

  private isFocusable(element: Element): boolean {
    const tagName = element.tagName?.toLowerCase();
    
    if (tagName === 'a') {
      return element.hasAttribute?.('href') || element.getAttribute?.('tabindex') !== null;
    }
    
    if (tagName === 'button' || tagName === 'input' || tagName === 'select' || tagName === 'textarea') {
      return true;
    }
    
    const tabindex = element.getAttribute?.('tabindex');
    if (tabindex !== null && tabindex !== undefined) {
      return true;
    }
    
    const contenteditable = element.getAttribute?.('contenteditable');
    if (contenteditable === 'true') {
      return true;
    }
    
    return false;
  }
}
