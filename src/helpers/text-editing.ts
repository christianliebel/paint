import type { DrawingContext } from '../models/drawing-context';
import { getOwnApp } from './own-app';

/**
 * The commands of the Edit menu as an open box for a text carries them out
 * on its text instead of on the picture.
 */
export interface TextEditing {
  hasSelection(): boolean;
  undo(): void;
  cut(): Promise<void>;
  copy(): Promise<void>;
  paste(): Promise<void>;
  clearSelection(): void;
  selectAll(): void;
  releaseKeys(): void;
  blockKeys(): void;
  selectAllWithoutKeys(): void;
  keepsShortcuts(): boolean;
  takeKeysToFontsWindow(): void;
}

/**
 * The box for a text of each application on the page.
 */
const textEditings = new WeakMap<HTMLElement, TextEditing>();

/**
 * Tells the commands of the given node's application where its box for a
 * text is.
 */
export function setTextEditing(owner: Node, editing: TextEditing): void {
  const app = getOwnApp(owner);
  if (app) {
    textEditings.set(app, editing);
  }
}

/**
 * Returns the box for a text of the drawing context's application if one is
 * open, so that the commands of the Edit menu act on its text.
 *
 * Measured in Windows 95 Paint: with a
 * box open, Undo, Cut, Copy, Paste, Clear Selection and Select All of the
 * Edit menu act on the text like their keys.
 */
export function getTextEditing({
  text,
  element,
}: Partial<Pick<DrawingContext, 'text' | 'element'>>): TextEditing | undefined {
  const app = text?.active ? getOwnApp(element) : null;
  return app ? textEditings.get(app) : undefined;
}
