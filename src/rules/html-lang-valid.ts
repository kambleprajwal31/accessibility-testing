import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const VALID_LANGUAGES = new Set([
  'en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar', 'hi', 'nl',
  'pl', 'tr', 'vi', 'th', 'sv', 'da', 'fi', 'no', 'cs', 'el', 'he', 'hu', 'id',
  'ms', 'ro', 'sk', 'uk', 'bg', 'ca', 'et', 'lv', 'lt', 'sl', 'sr', 'hr', 'bn',
  'gu', 'kn', 'ml', 'mr', 'pa', 'ta', 'te', 'ur', 'en-us', 'en-gb', 'pt-br',
  'pt-pt', 'zh-cn', 'zh-tw', 'zh-hk', 'fr-ca', 'es-mx', 'es-es'
]);

const metadata: RuleMetadata = {
  id: 'html-lang-valid',
  wcagCriteria: ['3.1.1', '3.1.2'],
  impact: 'serious',
  category: 'semantics',
  description: 'Document is missing lang attribute',
  whyItMatters: 'Without lang attribute, screen readers use wrong voice profile.',
  howToFix: 'Add a lang attribute to the <html> element with a valid language code.'
};

export class HtmlLangValidRule extends BaseRule {
  metadata = metadata;

  check(element: Element, _context: DOMContext): RuleResult | null {
    const tagName = element.tagName?.toLowerCase();
    
    if (tagName !== 'html') {
      return null;
    }

    const lang = element.getAttribute?.('lang') || element.lang;

    if (!lang || lang.trim() === '') {
      return this.createResult(
        element,
        'Document is missing lang attribute. Add a lang attribute to the <html> element.',
        'high'
      );
    }

    const langCode = lang.trim().split('-')[0].toLowerCase();
    
    if (!VALID_LANGUAGES.has(langCode)) {
      return this.createResult(
        element,
        `Invalid language code "${lang}". Use a valid ISO 639-1 language code.`,
        'medium'
      );
    }

    return null;
  }
}
