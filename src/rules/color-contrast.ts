import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    return {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    };
  }
  
  const shortResult = /^#?([a-f\d])([a-f\d])([a-f\d])$/i.exec(hex);
  if (shortResult) {
    return {
      r: parseInt(shortResult[1] + shortResult[1], 16),
      g: parseInt(shortResult[2] + shortResult[2], 16),
      b: parseInt(shortResult[3] + shortResult[3], 16)
    };
  }
  
  return null;
}

function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

const metadata: RuleMetadata = {
  id: 'color-contrast',
  wcagCriteria: ['1.4.3', '1.4.6'],
  impact: 'serious',
  category: 'contrast',
  description: 'Insufficient color contrast',
  whyItMatters: 'Low contrast makes text difficult to read for users with low vision.',
  howToFix: 'Increase the contrast ratio to at least 4.5:1 (or 7:1 for AAA).'
};

export class ColorContrastRule extends BaseRule {
  metadata = metadata;

  check(element: Element, context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (!['p', 'span', 'div', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'label', 'button', 'li'].includes(tagName || '')) {
      return null;
    }

    if (this.isHiddenFromAT(element, context)) {
      return null;
    }

    const textContent = element.textContent?.trim();
    if (!textContent || textContent.length === 0) {
      return null;
    }

    const style = context.window.getComputedStyle(element);
    const color = style.color;
    const backgroundColor = style.backgroundColor;

    if (!color || !backgroundColor || backgroundColor === 'transparent' || backgroundColor === 'rgba(0, 0, 0, 0)') {
      return null;
    }

    const ratio = this.parseAndCompare(color, backgroundColor);
    
    if (ratio === null) {
      return null;
    }

    if (ratio < 4.5) {
      return this.createResult(
        element,
        `Color contrast ratio is ${ratio.toFixed(2)}:1, which is below the WCAG AA requirement of 4.5:1.`,
        ratio < 3 ? 'high' : 'medium'
      );
    }

    return null;
  }

  private parseAndCompare(color: string, backgroundColor: string): number | null {
    const fgColor = this.parseRgbString(color);
    const bgColor = this.parseRgbString(backgroundColor);
    
    if (!fgColor || !bgColor) {
      return null;
    }
    
    const fgLuminance = getLuminance(fgColor.r, fgColor.g, fgColor.b);
    const bgLuminance = getLuminance(bgColor.r, bgColor.g, bgColor.b);
    
    const lighter = Math.max(fgLuminance, bgLuminance);
    const darker = Math.min(fgLuminance, bgLuminance);
    
    return (lighter + 0.05) / (darker + 0.05);
  }

  private parseRgbString(color: string): { r: number; g: number; b: number } | null {
    const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (rgbMatch) {
      return {
        r: parseInt(rgbMatch[1], 10),
        g: parseInt(rgbMatch[2], 10),
        b: parseInt(rgbMatch[3], 10)
      };
    }
    
    if (color.startsWith('#')) {
      return hexToRgb(color);
    }
    
    return null;
  }
}
