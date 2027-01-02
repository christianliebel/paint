import { getActiveApp } from './active-app';
import { getOwnKeyPath } from './app-presses';
import { EDIT_CONTROL_CLASS } from './edit-control';

/**
 * The parts of an element that tell whether a key pressed in it is meant
 * for a field.
 */
interface KeyTarget {
  readonly tagName?: string;
  readonly type?: string;
  readonly readOnly?: boolean;
  readonly isContentEditable?: boolean;
  readonly classList?: { contains(token: string): boolean };
}

/**
 * What the shortcuts look at of a key's event.
 */
export interface HotkeyEvent {
  readonly target: unknown;
  readonly srcElement?: unknown;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
  composedPath?(): unknown[];
}

/**
 * The types of input elements that take no text: keys pressed in them still
 * count as shortcuts.
 */
const INPUTS_WITHOUT_TEXT = new Set([
  'checkbox',
  'radio',
  'range',
  'button',
  'file',
  'reset',
  'submit',
  'color',
]);

/**
 * Returns whether a key pressed in the given element is meant for it as a
 * field that takes text.
 */
function isTextField(target: KeyTarget): boolean {
  const { tagName } = target;
  const isTextInput =
    tagName === 'INPUT' && !INPUTS_WITHOUT_TEXT.has(target.type ?? '');
  const isField = isTextInput || tagName === 'TEXTAREA' || tagName === 'SELECT';
  return !!target.isContentEditable || (isField && !target.readOnly);
}

/**
 * Returns whether a key belongs to a composition of an input method: it is
 * the method's. Such a key is known by `isComposing` or by the key code
 * 229, which browsers give a key the method takes; Safari sends the key
 * that ends a composition with `isComposing` false but code 229.
 */
export function isComposingKey(
  event: Pick<HotkeyEvent, 'isComposing' | 'keyCode'>,
): boolean {
  return !!event.isComposing || event.keyCode === 229;
}

/**
 * Returns the element where a key was really pressed: the start of its
 * composed path, which in a closed shadow root around the active
 * application leads from what has the focus there, see getOwnKeyPath().
 * Only the active application acts on keys.
 */
function getPressedIn(event: HotkeyEvent): KeyTarget | undefined {
  if (!event.composedPath) {
    return undefined;
  }
  const path = getOwnKeyPath(getActiveApp(), {
    composedPath: () => (event.composedPath?.() ?? []) as EventTarget[],
  });
  return path[0] as KeyTarget | undefined;
}

/**
 * Returns whether the shortcuts hear a key, see hotkeys.filter.
 *
 * - A key pressed in an edit control of a dialog stays with the control:
 *   there Del, Ctrl+Z, Ctrl+X, Ctrl+C, Ctrl+V and the browser's keys edit
 *   the field, as they do in Windows 95, and no shortcut acts or keeps the
 *   key from it. The control is the element where the key was really
 *   pressed, at the start of the composed path, see getPressedIn().
 * - Otherwise the target of the event decides, as the document sees it,
 *   where the shortcuts listen: a field of the page outside of every
 *   application keeps the keys. For a key pressed inside an application
 *   that is the application's element itself (or the outermost host of a
 *   shadow root that the page put it into), never a field of its own: the
 *   box for a text and the fields of the Fonts window leave the shortcuts
 *   to the application. The box takes its own keys before them, see
 *   getTextKeyCommand(), and so does the Fonts window, see TextToolbar;
 *   for the rest the application decides what they do, see
 *   App.registerHotkeys().
 * - A key that belongs to a composition of an input method is not heard,
 *   see isComposingKey().
 *
 * Known limits: the library also sets `window.hotkeys`, so a page that
 * uses that global for its own shortcuts gets this filter as well; its
 * fields inside open shadow roots are then heard, as they were before
 * hotkeys-js 4.1. A field of a dialog is known by the class of the edit
 * controls, EDIT_CONTROL_CLASS.
 */
export function isHotkeyHeard(event: HotkeyEvent): boolean {
  if (isComposingKey(event)) {
    return false;
  }
  const pressedIn = getPressedIn(event);
  if (pressedIn?.classList?.contains(EDIT_CONTROL_CLASS)) {
    return false;
  }
  const target = (event.target ?? event.srcElement ?? {}) as KeyTarget;
  return !isTextField(target);
}
