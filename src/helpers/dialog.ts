import type {
  Attributes,
  AttributesResult,
} from '../elements/dialogs/attributes';
import type {
  CustomZoom,
  CustomZoomResult,
} from '../elements/dialogs/custom-zoom';
import type { FlipRotateResult } from '../elements/dialogs/flip-and-rotate';
import type { StretchSkewResult } from '../elements/dialogs/stretch-skew';
import type {
  MessageBox,
  MessageBoxResult,
} from '../elements/dialogs/message-box';
import { notifyActivity } from './active-window';

/**
 * How many dialogs are shown at the moment: a dialog can show a message box.
 */
let openDialogs = 0;

/**
 * Returns whether a dialog is shown. It lies in front of the application
 * then, and what is done in it must not change the picture behind it.
 */
export function isDialogOpen(): boolean {
  return openDialogs > 0;
}

export function showDialog(selector: 'paint-dialog-about'): Promise<void>;
export function showDialog(
  selector: 'paint-dialog-attributes',
  propertyBag: Partial<Attributes>,
): Promise<AttributesResult | undefined>;
export function showDialog(
  selector: 'paint-dialog-custom-zoom',
  propertyBag: Partial<CustomZoom>,
): Promise<CustomZoomResult | undefined>;
export function showDialog(
  selector: 'paint-dialog-message-box',
  propertyBag: Partial<MessageBox>,
): Promise<MessageBoxResult | undefined>;
export function showDialog(
  selector: 'paint-dialog-flip-and-rotate',
): Promise<FlipRotateResult | undefined>;
export function showDialog(
  selector: 'paint-dialog-stretch-skew',
): Promise<StretchSkewResult | undefined>;
export function showDialog(
  selector: string,
  propertyBag: Record<string, unknown> = {},
): Promise<unknown> {
  return new Promise((res) => {
    const app = document.querySelector('paint-app')?.shadowRoot;
    const dialog = document.createElement(selector);
    openDialogs++;

    Object.entries(propertyBag).forEach(
      ([key, value]) =>
        ((dialog as unknown as Record<string, unknown>)[key] = value),
    );

    dialog.addEventListener('close', (event: unknown) => {
      openDialogs--;
      app?.removeChild(dialog);
      notifyActivity();
      res((event as CustomEvent).detail);
    });
    app?.appendChild(dialog);
    // Paint's own window is no longer the active one, see isPaintActive().
    notifyActivity();
  });
}
