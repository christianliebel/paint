import { getNextStop } from './get-next-stop';
import { getKeyLetter } from './key-letter';

/**
 * What a dialog does for the keys every dialog shares.
 */
export interface DialogKeyActions {
  cancel: () => void;
  /**
   * Returns what the underlined letter or digit that a key press stands for
   * does in the dialog, or undefined where the dialog has none, see
   * findMnemonic().
   */
  mnemonic?: (event: KeyboardEvent) => (() => void) | undefined;
}

/**
 * The parts of an element that decide whether Tab stops at it.
 */
type TabStopCandidate = Pick<HTMLElement, 'tagName'> &
  Partial<Pick<HTMLInputElement, 'disabled' | 'type' | 'checked'>>;

/**
 * A push button of a dialog, as far as the keys need it (`paint-button`).
 */
interface PushButton {
  click(): void;
  toggleAttribute(name: string, force: boolean): boolean;
}

/**
 * The parts of a dialog that Tab can stop at: fields, option buttons and
 * push buttons.
 */
const STOPS = 'input, paint-button';

/**
 * Returns whether Tab stops at a part of a dialog: at a button, at a field
 * that can be changed, and at the chosen radio button of a group, not at
 * the others.
 */
export function isTabStop(element: TabStopCandidate): boolean {
  if (element.tagName !== 'INPUT') {
    return true;
  }
  return !element.disabled && (element.type !== 'radio' || !!element.checked);
}

function isTextField(element: unknown): element is HTMLInputElement {
  const input = element as Partial<HTMLInputElement> | undefined;
  return input?.tagName === 'INPUT' && input.type === 'text';
}

/**
 * Gives the focus to the next part of a dialog that Tab stops at, or to the
 * one before, and goes on at the other end: the focus stays in the dialog,
 * as nothing behind it can be reached. A field that Tab reaches has its
 * text selected.
 */
export function focusNextStop(root: ShadowRoot | null, step: 1 | -1): void {
  const stops = [...(root?.querySelectorAll<HTMLElement>(STOPS) ?? [])].filter(
    isTabStop,
  );
  const stop = getNextStop(stops, root?.activeElement, step);
  stop?.focus();
  if (isTextField(stop)) {
    stop.select();
  }
}

/**
 * Returns the default button of a dialog, the one that Enter presses and
 * that shows the black outer line: the push button that has the focus, or
 * else the dialog's first one (OK, or the first button of a message box).
 *
 * Measured in Windows 95 Paint, in Image > Attributes, Stretch and Skew,
 * Flip and Rotate and View > Zoom > Custom: OK is the default button as the
 * dialog opens and while a field or an option button has the focus; the
 * default line goes to Cancel or Default while it has the focus.
 */
export function getDefaultButton<T>(
  buttons: readonly T[],
  focused: unknown,
): T | undefined {
  return buttons.includes(focused as T) ? (focused as T) : buttons[0];
}

function getButtons(
  root: Pick<ParentNode, 'querySelectorAll'> | null,
): (PushButton & Element)[] {
  return [
    ...(root?.querySelectorAll<PushButton & Element>('paint-button') ?? []),
  ];
}

/**
 * Returns the default button of a dialog as the focus stands, see
 * getDefaultButton(): the one that Enter presses and that
 * setDefaultButton() marks, so that the two cannot disagree. `focused` is
 * what has the focus, by default what has it in the dialog; where the
 * focus has gone outside the dialog, no push button of it has the focus.
 */
export function findDefaultButton(
  root: Pick<ShadowRoot, 'activeElement' | 'querySelectorAll'> | null,
  focused: unknown = root?.activeElement,
): (PushButton & Element) | undefined {
  return getDefaultButton(getButtons(root), focused);
}

/**
 * Marks the default button of a dialog with the attribute "default", see
 * findDefaultButton(), and takes it from the others.
 */
export function setDefaultButton(
  root: Pick<ShadowRoot, 'activeElement' | 'querySelectorAll'>,
  focused: unknown = root.activeElement,
): void {
  const chosen = findDefaultButton(root, focused);
  getButtons(root).forEach((button) =>
    button.toggleAttribute('default', button === chosen),
  );
}

/**
 * Takes the default line from every push button of a dialog: none shows it
 * while a message box of the dialog lies in front of it.
 *
 * Measured in Windows 95 Paint, in Image > Attributes with Default or Cancel
 * focused: while the message about a text of more than five characters was
 * in front, none of the three buttons showed the default line beside it.
 * After OK in the message box OK had it again, and no push button had the
 * focus.
 */
export function clearDefaultButton(
  root: Pick<ShadowRoot, 'querySelectorAll'>,
): void {
  getButtons(root).forEach((button) =>
    button.toggleAttribute('default', false),
  );
}

/**
 * Returns the letter or digit that a key press stands for when it chooses
 * an underlined letter or digit, in lower case, or undefined: a letter as
 * getKeyLetter() says, a digit by the key it types or by its place.
 */
export function getMnemonicKey({
  key,
  code,
}: Pick<KeyboardEvent, 'key' | 'code'>): string | undefined {
  if (/^\d$/.test(key)) {
    return key;
  }
  return getKeyLetter({ key, code }) ?? /^Digit(\d)$/.exec(code)?.[1];
}

/**
 * Returns a lookup for DialogKeyActions.mnemonic from what each underlined
 * letter or digit, in lower case, does.
 */
export function findMnemonic(
  actions: Partial<Record<string, () => void>>,
): (event: KeyboardEvent) => (() => void) | undefined {
  return (event) => {
    const key = getMnemonicKey(event);
    return key === undefined ? undefined : actions[key];
  };
}

/**
 * Returns whether a key press can choose an underlined letter or digit:
 * with Alt wherever the focus is, and alone where the focus is not in a
 * field (in a field it is typed). With Ctrl or the Command key it chooses
 * nothing.
 *
 * Measured in Windows 95 Paint, in Image > Attributes: with an option
 * button or a push button focused, every underlined letter works alone (M
 * chose Cm, W went to Width, D pressed Default, P chose Pels from Cancel);
 * in Stretch and Skew a letter alone chose across the groups (E, O), in
 * View > Zoom > Custom a digit alone (8), and in Flip and Rotate R and 2.
 */
export function isMnemonicPress(
  event: Pick<KeyboardEvent, 'altKey' | 'ctrlKey' | 'metaKey'>,
  target: unknown,
): boolean {
  if (event.ctrlKey || event.metaKey) {
    return false;
  }
  return event.altKey || !isTextField(target);
}

/**
 * Returns whether a part takes Enter itself: a push button presses itself.
 */
function takesEnter(target: Partial<Element> | undefined): boolean {
  return target?.tagName === 'PAINT-BUTTON';
}

function swallow(event: KeyboardEvent): void {
  event.preventDefault();
  event.stopImmediatePropagation();
}

/**
 * Handles the keys every dialog shares, and returns whether it did: Esc is
 * Cancel; Enter presses the default button, see getDefaultButton() (a push
 * button that has the focus takes Enter itself); Tab and Shift+Tab go from
 * part to part; the underlined letters and digits do what the dialog says,
 * see isMnemonicPress(). Any other key is left to the dialog.
 *
 * Enter held down presses again at every repeat, see DialogKeys for the
 * repeats that reach a dialog that the key opened.
 */
export function handleDialogKey(
  event: KeyboardEvent,
  root: ShadowRoot | null,
  { cancel, mnemonic }: DialogKeyActions,
): boolean {
  if (event.key === 'Escape') {
    swallow(event);
    cancel();
    return true;
  }
  const target = event.composedPath()[0] as Partial<Element> | undefined;
  if (event.key === 'Enter') {
    if (!takesEnter(target)) {
      event.preventDefault();
      findDefaultButton(root)?.click();
    }
    return true;
  }
  if (event.key === 'Tab') {
    swallow(event);
    focusNextStop(root, event.shiftKey ? -1 : 1);
    return true;
  }
  const action = isMnemonicPress(event, target) ? mnemonic?.(event) : undefined;
  if (action) {
    swallow(event);
    action();
    return true;
  }
  return false;
}
