import type {
  Attributes,
  AttributesResult,
} from '../elements/dialogs/attributes';
import type {
  CustomZoom,
  CustomZoomResult,
} from '../elements/dialogs/custom-zoom';
import type {
  EditColors,
  EditColorsResult,
} from '../elements/dialogs/edit-colors';
import type { FlipRotateResult } from '../elements/dialogs/flip-and-rotate';
import type { StretchSkewResult } from '../elements/dialogs/stretch-skew';
import type {
  MessageBox,
  MessageBoxResult,
} from '../elements/dialogs/message-box';
import { notifyActivity } from './active-window';
import { getOwnApp } from './own-app';

/**
 * The dialogs that are shown at the moment: a dialog can show a message box.
 * A dialog that was open when its application was taken off the page stays
 * here until it is closed, also if the application is never put back: it
 * does not count meanwhile, see isDialogOpen(), and dropping it would keep
 * it from counting again once the application is back.
 */
const openDialogs = new Set<HTMLElement>();

/**
 * Returns whether a dialog is shown in the application of the given node,
 * or, without a node, in any application. It lies in front of its
 * application then, and what is done in it must not change the picture
 * behind it. A dialog keeps nothing from the other applications of the
 * page, as each is a window of its own. The dialog of an application that
 * was taken off the page is shown nowhere and keeps nothing from the
 * others.
 */
export function isDialogOpen(owner?: Node | null): boolean {
  const app = owner === undefined ? undefined : getOwnApp(owner);
  return [...openDialogs].some(
    (dialog) =>
      dialog.isConnected && (owner === undefined || getOwnApp(dialog) === app),
  );
}

/**
 * Shows a dialog in the application of the given node, the owner, and
 * resolves with what the dialog closes with. The owner is any element of
 * the application that asks, such as its canvas.
 */
export function showDialog(
  owner: Node | null,
  selector: 'paint-dialog-about',
): Promise<void>;
export function showDialog(
  owner: Node | null,
  selector: 'paint-dialog-attributes',
  propertyBag: Partial<Attributes>,
): Promise<AttributesResult | undefined>;
export function showDialog(
  owner: Node | null,
  selector: 'paint-dialog-custom-zoom',
  propertyBag: Partial<CustomZoom>,
): Promise<CustomZoomResult | undefined>;
export function showDialog(
  owner: Node | null,
  selector: 'paint-dialog-edit-colors',
  propertyBag: Partial<EditColors>,
): Promise<EditColorsResult | undefined>;
export function showDialog(
  owner: Node | null,
  selector: 'paint-dialog-message-box',
  propertyBag: Partial<MessageBox>,
): Promise<MessageBoxResult | undefined>;
export function showDialog(
  owner: Node | null,
  selector: 'paint-dialog-flip-and-rotate',
): Promise<FlipRotateResult | undefined>;
export function showDialog(
  owner: Node | null,
  selector: 'paint-dialog-stretch-skew',
): Promise<StretchSkewResult | undefined>;
export function showDialog(
  owner: Node | null,
  selector: string,
  propertyBag: Record<string, unknown> = {},
): Promise<unknown> {
  const app = getOwnApp(owner)?.shadowRoot;
  if (!app) {
    // Without an application on the page there is nowhere to show it: it is
    // not counted as open either, as nothing could close it.
    return Promise.resolve(undefined);
  }
  return new Promise((res) => {
    const dialog = document.createElement(selector);

    Object.entries(propertyBag).forEach(
      ([key, value]) =>
        ((dialog as unknown as Record<string, unknown>)[key] = value),
    );

    dialog.addEventListener('close', (event: unknown) => {
      openDialogs.delete(dialog);
      dialog.remove();
      notifyActivity();
      res((event as CustomEvent).detail);
    });
    app.appendChild(dialog);
    openDialogs.add(dialog);
    // Paint's own window is no longer the active one, see isPaintActive().
    notifyActivity();
  });
}
