import type { DrawingContext } from '../models/drawing-context';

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

let textEditing: TextEditing | undefined;

/**
 * Tells the commands where the box for a text is.
 */
export function setTextEditing(editing: TextEditing | undefined): void {
  textEditing = editing;
}

/**
 * Returns the box for a text if one is open, so that the commands of the
 * Edit menu act on its text.
 *
 * Measured in Windows 95 Paint: with a
 * box open, Undo, Cut, Copy, Paste, Clear Selection and Select All of the
 * Edit menu act on the text like their keys.
 */
export function getTextEditing({
  text,
}: Partial<Pick<DrawingContext, 'text'>>): TextEditing | undefined {
  return text?.active ? textEditing : undefined;
}
