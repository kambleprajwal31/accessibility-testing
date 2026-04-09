import type { DOMContext, Element, Window, Document } from '../types.js';

export interface PlaywrightPage {
  evaluate<T>(fn: () => T): Promise<T>;
  $: (selector: string) => Promise<Element | null>;
  $$: (selector: string) => Promise<Element[]>;
}

export interface PlaywrightContext {
  page: PlaywrightPage;
}

export function createPlaywrightContext(_context: PlaywrightContext): DOMContext {
  const mockWindow = {
    getComputedStyle: () => ({})
  } as unknown as Window;
  
  return {
    window: mockWindow,
    document: {} as unknown as Document
  };
}

export function isPlaywrightContext(context: unknown): boolean {
  return !!(context as { page?: { evaluate?: () => void } })?.page?.evaluate;
}
