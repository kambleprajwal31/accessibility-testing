import type { DOMContext, Element, Window, Document } from '../types.js';

export interface PuppeteerPage {
  evaluate<T>(fn: () => T): Promise<T>;
  $: (selector: string) => Promise<Element | null>;
  $$: (selector: string) => Promise<Element[]>;
}

export interface PuppeteerContext {
  page: PuppeteerPage;
}

export function createPuppeteerContext(_context: PuppeteerContext): DOMContext {
  const mockWindow = {
    getComputedStyle: () => ({})
  } as unknown as Window;
  
  return {
    window: mockWindow,
    document: {} as unknown as Document
  };
}

export function isPuppeteerContext(context: unknown): boolean {
  return !!(context as { page?: { evaluate?: () => void } })?.page?.evaluate;
}
