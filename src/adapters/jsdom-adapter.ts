import type { DOMContext, Window } from '../types.js';

export interface JSDOMContext {
  window: Window;
}

export function createJSDOMContext(context: JSDOMContext): DOMContext {
  return {
    window: context.window,
    document: context.window.document
  };
}

export function isJSDOMContext(context: unknown): boolean {
  return !!(context as { window?: { document?: unknown } })?.window?.document;
}
