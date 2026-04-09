import { BaseRule } from './rule-engine.js';
import type { RuleMetadata, RuleResult, Element, DOMContext } from '../types.js';

const VALID_ROLES = new Set([
  'alert', 'alertdialog', 'application', 'article', 'banner', 'button', 'cell',
  'checkbox', 'columnheader', 'combobox', 'complementary', 'contentinfo', 'definition',
  'dialog', 'directory', 'document', 'feed', 'figure', 'form', 'grid', 'gridcell',
  'group', 'heading', 'img', 'link', 'list', 'listbox', 'listitem', 'log', 'main',
  'marquee', 'math', 'menu', 'menubar', 'menuitem', 'menuitemcheckbox', 'menuitemradio',
  'navigation', 'none', 'note', 'option', 'presentation', 'progressbar', 'radio',
  'radiogroup', 'region', 'row', 'rowgroup', 'rowheader', 'scrollbar', 'search',
  'searchbox', 'separator', 'slider', 'spinbutton', 'status', 'switch', 'tab',
  'table', 'tablist', 'tabpanel', 'term', 'textbox', 'timer', 'toolbar', 'tooltip',
  'tree', 'treegrid', 'treeitem'
]);

const metadata: RuleMetadata = {
  id: 'aria-role-valid',
  wcagCriteria: ['4.1.2'],
  impact: 'serious',
  category: 'aria',
  description: 'Element has invalid ARIA role',
  whyItMatters: 'Invalid ARIA roles confuse assistive technologies.',
  howToFix: 'Use a valid ARIA role from the WAI-ARIA specification.'
};

export class AriaRoleValidRule extends BaseRule {
  metadata = metadata;

  check(element: Element, _context: DOMContext): RuleResult | null {
    const role = element.getAttribute?.('role');

    if (!role) {
      return null;
    }

    const roleValue = role.trim().toLowerCase();

    if (roleValue === '' || roleValue === 'none') {
      return null;
    }

    if (!VALID_ROLES.has(roleValue)) {
      return this.createResult(
        element,
        `Invalid ARIA role "${role}". Use a valid role from WAI-ARIA specification.`,
        'high'
      );
    }

    return null;
  }
}
