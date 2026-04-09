export interface LocaleMessages {
  [key: string]: {
    description: string;
    whyItMatters: string;
    howToFix: string;
    [key: string]: string;
  };
}

export class LocalizationManager {
  private messages: Map<string, LocaleMessages> = new Map();
  private currentLocale: string = 'en';
  private fallbackLocale: string = 'en';

  constructor() {
    this.loadBuiltInMessages();
  }

  private loadBuiltInMessages(): void {
    this.messages.set('en', {
      'rule/img-alt-missing': {
        description: 'Image is missing alternative text',
        whyItMatters: 'Screen readers cannot convey the meaning of images without alternative text. Users relying on assistive technologies will not understand the content or purpose of the image.',
        howToFix: 'Add an alt attribute to the image. If the image is decorative, use alt="" (empty string). For informative images, provide a concise description that conveys the meaning or purpose of the image.'
      },
      'rule/img-alt-too-long': {
        description: 'Image alternative text is too long',
        whyItMatters: 'Long alternative text can be overwhelming when read by screen readers. Users may lose context or patience when encountering excessively detailed descriptions.',
        howToFix: 'Keep alt text concise and meaningful. For complex images, consider using a longer description in the surrounding text or linking to a detailed description page.'
      },
      'rule/aria-role-valid': {
        description: 'Element has invalid ARIA role',
        whyItMatters: 'Invalid ARIA roles confuse assistive technologies and can lead to incorrect announcements to users. This breaks the accessibility contract and creates unpredictable behavior.',
        howToFix: 'Use a valid ARIA role from the WAI-ARIA specification. Ensure the role matches the element\'s semantic purpose and is supported for this element type.'
      },
      'rule/button-name': {
        description: 'Button is missing accessible name',
        whyItMatters: 'Buttons without accessible names are unusable for screen reader users. They cannot determine the button\'s purpose or action.',
        howToFix: 'Provide visible text content, an aria-label, aria-labelledby, or alt attribute (for icon buttons) to give the button an accessible name.'
      },
      'rule/link-name': {
        description: 'Link is missing accessible name',
        whyItMatters: 'Links without accessible names are unusable for screen reader users. They cannot determine where the link will take them.',
        howToFix: 'Provide visible text content, an aria-label, or aria-labelledby to give the link an accessible name. Avoid using "click here" or "read more" alone.'
      },
      'rule/form-label': {
        description: 'Form element is missing a label',
        whyItMatters: 'Without labels, form inputs are unusable for screen reader users. They cannot understand what information is expected in each field.',
        howToFix: 'Associate a <label> element with the input using the for attribute, or use aria-label, aria-labelledby, or a wrapped label element.'
      },
      'rule/html-lang-valid': {
        description: 'Document is missing lang attribute',
        whyItMatters: 'Without a lang attribute, screen readers may use the wrong voice profile, making content difficult to understand for users who rely on assistive technology.',
        howToFix: 'Add a lang attribute to the <html> element with a valid language code (e.g., "en", "es", "fr-CA").'
      },
      'rule/meta-viewport': {
        description: 'Meta viewport disables zooming',
        whyItMatters: 'Disabling zoom prevents users with low vision from enlarging content to meet their needs. This violates WCAG 1.4.4 (Resize Text).',
        howToFix: 'Remove user-scalable=no from the viewport meta tag, or set maximum-scale to at least 2.'
      },
      'rule/duplicate-id': {
        description: 'Duplicate ID attribute found',
        whyItMatters: 'Duplicate IDs break label associations, ARIA references, and CSS targeting. This can cause form labels to not work and ARIA attributes to be ignored.',
        howToFix: 'Ensure all id attributes are unique within the document. Use classes or data attributes instead for repeated identifiers.'
      },
      'rule/tabindex-positive': {
        description: 'Positive tabindex used',
        whyItMatters: 'Positive tabindex values create confusing keyboard navigation that bypasses the natural tab order. This makes navigation unpredictable for keyboard users.',
        howToFix: 'Remove positive tabindex values and rely on natural DOM order for keyboard navigation. If custom ordering is needed, use 0 and manage focus programmatically.'
      },
      'rule/skip-link': {
        description: 'Skip navigation link missing',
        whyItMatters: 'Without a skip link, keyboard users must tab through all navigation items to reach main content. This is frustrating and time-consuming.',
        howToFix: 'Add a skip navigation link as the first focusable element that links to the main content area. Make it visible on focus.'
      },
      'rule/heading-order': {
        description: 'Heading levels skip',
        whyItMatters: 'Skipping heading levels (e.g., h1 to h3) breaks the document outline and confuses screen reader users who navigate by headings.',
        howToFix: 'Use headings in sequential order without skipping levels. Start with h1 and increment by one for each level.'
      },
      'rule/focus-visible': {
        description: 'Focus indicator missing',
        whyItMatters: 'Without visible focus indicators, keyboard users cannot see which element has focus. This creates confusion about where they are on the page.',
        howToFix: 'Ensure all interactive elements have visible focus styles using :focus-visible or :focus. Use outline or background-color changes that are visible in all modes.'
      },
      'rule/area-alt': {
        description: 'Area element missing alt text',
        whyItMatters: 'Area elements within image maps need alt text to be accessible. Without it, users cannot understand the purpose of each clickable region.',
        howToFix: 'Add alt attribute to each <area> element describing the destination or purpose of that region.'
      },
      'rule/object-alt': {
        description: 'Object element missing alternative text',
        whyItMatters: 'Screen readers cannot automatically convey the content of embedded objects. Without alternative text, this content is inaccessible.',
        howToFix: 'Provide inner text content or aria-label describing the object\'s purpose or content.'
      },
      'rule/landmark-main': {
        description: 'Main landmark missing',
        whyItMatters: 'Without a main landmark, screen reader users cannot easily navigate to main content. This makes it difficult to find the primary content on a page.',
        howToFix: 'Add role="main" to the main content container or use a <main> element to identify the primary content of the page.'
      }
    });
  }

  loadMessages(locale: string, messages: LocaleMessages): void {
    this.messages.set(locale, messages);
  }

  setLocale(locale: string): void {
    if (!this.messages.has(locale)) {
      console.warn(`Locale "${locale}" not found, falling back to "${this.fallbackLocale}"`);
      this.currentLocale = this.fallbackLocale;
      return;
    }
    this.currentLocale = locale;
  }

  getLocale(): string {
    return this.currentLocale;
  }

  t(key: string, params?: Record<string, string>): string {
    const localeMessages = this.messages.get(this.currentLocale) || this.messages.get(this.fallbackLocale);
    if (!localeMessages) {
      return key;
    }

    const messageEntry = localeMessages[key];
    let message: string;
    
    if (typeof messageEntry === 'string') {
      message = messageEntry;
    } else if (messageEntry && typeof messageEntry === 'object' && 'description' in messageEntry) {
      message = messageEntry.description;
    } else {
      message = key;
    }

    if (params) {
      Object.entries(params).forEach(([paramKey, value]) => {
        message = message.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), value);
      });
    }

    return message;
  }

  tWhy(key: string): string {
    const localeMessages = this.messages.get(this.currentLocale) || this.messages.get(this.fallbackLocale);
    return localeMessages?.[key]?.whyItMatters || key;
  }

  tHowToFix(key: string): string {
    const localeMessages = this.messages.get(this.currentLocale) || this.messages.get(this.fallbackLocale);
    return localeMessages?.[key]?.howToFix || key;
  }

  getAvailableLocales(): string[] {
    return Array.from(this.messages.keys());
  }
}

export const localizationManager = new LocalizationManager();
