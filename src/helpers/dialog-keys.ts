import { getOwnKeyPath } from './app-presses';
import { getNextStop } from './get-next-stop';
import { getKeyLetter } from './key-letter';

/**
 * What a dialog does for the keys every dialog shares.
 */
export interface DialogKeyActions {
  cancel: () => void;
  /**
   * Whether Esc closes the dialog, see handleDialogKey(); unless told
   * otherwise, it does.
   */
  cancels?: () => boolean;
  /**
   * Returns what the underlined letter or digit that a key press stands for
   * does in the dialog, or undefined where the dialog has none, see
   * findMnemonic().
   */
  mnemonic?: (event: KeyboardEvent) => (() => void) | undefined;
  /**
   * Lets what a key does (an underlined letter, or Cancel for Esc) act
   * after the key pressed the push button that the space bar was held on,
   * as far as the dialog is still there; by default it acts at once.
   */
  afterPress?: (action: () => void) => void;
}

/**
 * The parts of an element that decide whether Tab stops at it.
 */
type TabStopCandidate = Pick<HTMLElement, 'tagName'> &
  Partial<
    Pick<HTMLInputElement, 'disabled' | 'type' | 'checked' | 'hasAttribute'>
  >;

/**
 * A push button of a dialog, as far as the keys need it (`paint-button`).
 */
interface PushButton {
  readonly spaceHeld?: boolean;
  click(): void;
  forgetSpace(): void;
  toggleAttribute(name: string, force: boolean): boolean;
}

/**
 * The parts of a dialog that Tab can stop at: fields, option buttons and
 * push buttons, the groups of cells of Options > Edit Colors (each one
 * stop), and the links that the application's own About dialog has.
 */
const STOPS = 'input, paint-button, a[href], [role="listbox"]';

/**
 * Returns whether Tab stops at a part of a dialog: at a button that is not
 * greyed (a push button greyed has the attribute "aria-disabled"), at a
 * field that can be changed, and at the chosen radio button of a group,
 * not at the others.
 *
 * Measured in Windows 95 Paint: Tab skipped Define Custom Colors of Options
 * > Edit Colors while it was grey.
 */
export function isTabStop(element: TabStopCandidate): boolean {
  if (element.tagName !== 'INPUT') {
    return !element.hasAttribute?.('aria-disabled');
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
 * else the one that is the default while no push button has the focus,
 * `idle`, by default the dialog's first one (OK, or the first button of a
 * message box).
 *
 * Measured in Windows 95 Paint, in Image > Attributes, Stretch and Skew,
 * Flip and Rotate and View > Zoom > Custom: OK is the default button as the
 * dialog opens and while a field or an option button has the focus; the
 * default line goes to Cancel or Default while it has the focus. In
 * Options > Edit Colors, OK is the default button while the cells have
 * the focus, though Define Custom Colors comes before it, and the line
 * goes to Define Custom Colors, OK and Cancel while each has the focus.
 */
export function getDefaultButton<T>(
  buttons: readonly T[],
  focused: unknown,
  idle: T | undefined = buttons[0],
): T | undefined {
  return buttons.includes(focused as T) ? (focused as T) : idle;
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
 * A push button with the attribute "default-button" is the default while
 * no push button has the focus (the attribute "default" marks the one
 * that is the default now); without one, the first one is.
 */
export function findDefaultButton(
  root: Pick<ShadowRoot, 'activeElement' | 'querySelectorAll'> | null,
  focused: unknown = root?.activeElement,
): (PushButton & Element) | undefined {
  const buttons = getButtons(root);
  return getDefaultButton(
    buttons,
    focused,
    buttons.find((button) => button.hasAttribute('default-button')),
  );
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
 * Returns the push button of a dialog that has the focus while the space
 * bar is held on it, if any.
 */
export function getHeldButton(
  root: Pick<ShadowRoot, 'activeElement'> | null | undefined,
): PushButton | undefined {
  const button = root?.activeElement as Partial<PushButton> | null | undefined;
  return button?.spaceHeld ? (button as PushButton) : undefined;
}

/**
 * The keys that let go of a held push button when pressed, see
 * dropsHeldButton().
 */
const DROPPING_KEYS = new Set(['Shift', 'Control', 'Meta']);

/**
 * The arrows that let go of a held push button with Alt, see
 * dropsHeldButton().
 */
const DROPPING_ALT_ARROWS = new Set(['ArrowUp', 'ArrowDown']);

/**
 * Returns whether a key-down lets go of the push button that the space bar
 * holds down: it shows at rest at once, and the release of the space bar
 * presses nothing. Shift and Ctrl pressed (not their repeats, while they
 * were down before), and Alt+Up and Alt+Down.
 *
 * Measured in Windows 95 Paint, with the space bar held on No of the
 * question to save: Shift pressed alone showed No at rest at the press, and
 * the release of the space bar pressed nothing; Ctrl the same, and so did
 * Alt+Up and Alt+Down. Shift held down before the space bar did not let go
 * of it: Right pressed No. With the space bar held on OK of Image >
 * Attributes, Shift showed OK at rest at once and the releases pressed
 * nothing; Shift+Left and Ctrl+Left showed OK at rest and moved the focus to
 * Default (see DialogKeys), and the release pressed nothing. Not measured:
 * the Command key, taken as Ctrl; Ctrl alone and Alt+Up and Alt+Down in the
 * dialogs; Shift and Ctrl in the other dialogs (Flip and Rotate, Stretch and
 * Skew, Custom Zoom, Edit Colors, About Paint), which let go of the held
 * button here as in Image > Attributes; Alt+Left and Alt+Right, which keep
 * the hold here.
 */
export function dropsHeldButton({
  key,
  altKey,
  repeat,
}: Pick<KeyboardEvent, 'key' | 'altKey' | 'repeat'>): boolean {
  if (DROPPING_KEYS.has(key)) {
    return !repeat;
  }
  return altKey && DROPPING_ALT_ARROWS.has(key);
}

/**
 * Returns whether a press of the mouse on a push button or an option button
 * is refused because the space bar is held on another push button of the
 * dialog: it chooses and presses nothing.
 *
 * Measured in Windows 95 Paint: with the space bar held on Cancel of Image
 * > Attributes, a click on Default did not press Default; Cancel showed at
 * rest, kept the focus and the default line, and the release of the space
 * bar did nothing (see keepFocus()). The same click without the space bar
 * pressed Default. With the space bar held on OK of View > Zoom > Custom, a
 * click on the option button 200 % did not choose it.
 */
export function isPressRefused(
  root: Pick<ShadowRoot, 'activeElement'> | null | undefined,
  button: unknown,
): boolean {
  const held = getHeldButton(root);
  return held !== undefined && held !== button;
}

/**
 * Returns whether a key is one of the two Alt keys: the browser names the
 * right one AltGraph where the keyboard's layout makes it AltGr, and Alt
 * elsewhere.
 *
 * Measured in Windows 95 Paint, with the right Alt key of a US keyboard:
 * with the space bar held on Default of Image > Attributes or on OK of Flip
 * and Rotate, AltGr pressed and released did what Alt alone does (the
 * button at rest and not pressed, the first Esc afterwards eaten). Not
 * measured: other layouts, where the key is AltGr.
 */
export function isAltKey(key: string): boolean {
  return key === 'Alt' || key === 'AltGraph';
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
 * Returns whether a part takes Enter itself: a push button presses itself,
 * a link of the application's own About dialog opens.
 */
function takesEnter(target: Partial<Element> | undefined): boolean {
  return target?.tagName === 'PAINT-BUTTON' || target?.tagName === 'A';
}

/**
 * Presses the push button that the space bar is held on, if any, and
 * returns whether there was one: its release then does nothing more.
 */
function pressHeldButton(root: ShadowRoot | null): boolean {
  const held = getHeldButton(root);
  held?.forgetSpace();
  held?.click();
  return held !== undefined;
}

function swallow(event: KeyboardEvent): void {
  event.preventDefault();
  event.stopImmediatePropagation();
}

/**
 * Handles the keys every dialog shares, and returns whether it did: Esc is
 * Cancel, after it pressed the push button that the space bar is held on,
 * as far as the dialog is still there (see DialogKeyActions.afterPress);
 * Enter presses the default button, see getDefaultButton() (a push button
 * that has the focus takes Enter itself, also while the space bar is held
 * on it, see Button); Tab and Shift+Tab go from part to part; the
 * underlined letters and digits do what the dialog says, see
 * isMnemonicPress(). Any other key is left to the dialog.
 *
 * Enter held down presses again at every repeat.
 *
 * Measured in Windows 95 Paint: every key-down of a held Enter acts, its
 * repeats included, also in a dialog or message box that opened while the
 * key was down. Help > About Paint chosen with Enter in the menu opened at
 * the key-down and closed at the first repeat; Image > Attributes, Stretch
 * and Skew and Flip and Rotate likewise, also Image > Attributes opened by
 * the mouse with Enter held; the question about black and white was
 * answered Yes by the first repeat. Where OK brings one message, the
 * key-downs bring it and close it in turn; where it brings two, the second
 * key-down closes the first and brings the second.
 *
 * Measured in Windows 95 Paint, with the space bar held on a push button:
 * Esc and Enter both press that button, not Cancel and not the default
 * button: OK held and Esc applied the dialog's change in Image > Attributes
 * (the new width), Stretch and Skew (50 %), Flip and Rotate (the flip) and
 * View > Zoom > Custom (400 %); Cancel held and Enter closed Flip and
 * Rotate without the flip; in the question to enlarge the picture for a
 * paste, Yes held and Esc enlarged it, No held and Enter or Esc did not.
 * The release afterwards does nothing more. With the space bar held on
 * Default of Image > Attributes, Esc closed the dialog: whether Default
 * was pressed before could not be seen; here it is, as Esc presses the
 * held button everywhere else. In the message box that Esc does not
 * close, the question about black and white, Esc lets go of the held
 * button without pressing it (see DialogKeyActions.cancels): the button
 * shows at rest, the question stays, and the release of the space bar does
 * nothing (Yes held and Esc; No held, Esc, then Enter, which answered No;
 * two rounds each). In a message box with OK only (the one of a width of
 * 0), OK held and Esc closed it at once, before the space bar came up;
 * whether Esc pressed OK or closed the box cannot be told apart, both close
 * it (2 of 2). OK of Image > Attributes held with a text of more than five
 * characters and Esc: the two messages of the refused OK came, and after
 * them the dialog closed, as a letter acts after them (2 of 2).
 * Tab presses that button, and the focus goes on (Cancel closed View > Zoom
 * > Custom without a change, OK closed it with the zoom chosen, Default of
 * Image > Attributes filled in its size; Tab in a message box answered with
 * the held button). Shift+Tab does not press it: the focus and the default
 * line go to the part before, and the release does nothing. Alt with an
 * underlined letter presses it, and then the letter moves the focus (Alt+W
 * with Default held gave the default size and the caret at the start of
 * Width; Alt+H with Cancel held closed the dialog); the letter alone does
 * not press it. Alt with a letter or digit that no control has, or that
 * stands for a disabled one, does not press it either: the button shows at
 * rest, and the release of the space bar does nothing (Alt+X with Default
 * of Image > Attributes held; Alt+9 and Alt+1 with OK of Flip and Rotate
 * held while the angles were disabled). Alt pressed and released alone
 * does the same, see Button. A press of the mouse elsewhere takes no focus
 * from it, see keepFocus().
 */
export function handleDialogKey(
  event: KeyboardEvent,
  root: ShadowRoot | null,
  actions: DialogKeyActions,
): boolean {
  if (event.key === 'Escape') {
    swallow(event);
    if (actions.cancels?.() === false) {
      getHeldButton(root)?.forgetSpace();
    } else if (pressHeldButton(root) && actions.afterPress) {
      actions.afterPress(actions.cancel);
    } else {
      actions.cancel();
    }
    return true;
  }
  // In a closed shadow root the page sees only its host: the key goes to
  // what has the focus in the dialog, see getOwnKeyPath().
  const target = getOwnKeyPath(root?.host, event)[0] as
    Partial<Element> | undefined;
  if (event.key === 'Enter') {
    if (!takesEnter(target)) {
      event.preventDefault();
      findDefaultButton(root)?.click();
    }
    return true;
  }
  if (event.key === 'Tab') {
    swallow(event);
    const held = event.shiftKey ? undefined : getHeldButton(root);
    focusNextStop(root, event.shiftKey ? -1 : 1);
    held?.click();
    return true;
  }
  return handleMnemonic(event, root, target, actions);
}

/**
 * Does what the underlined letter or digit of a key press does, see
 * handleDialogKey(), and returns whether it had one.
 */
function handleMnemonic(
  event: KeyboardEvent,
  root: ShadowRoot | null,
  target: unknown,
  { mnemonic, afterPress }: DialogKeyActions,
): boolean {
  if (!isMnemonicPress(event, target)) {
    return false;
  }
  const action = mnemonic?.(event);
  if (!action) {
    if (event.altKey && getMnemonicKey(event) !== undefined) {
      getHeldButton(root)?.forgetSpace();
    }
    return false;
  }
  swallow(event);
  if (event.altKey && pressHeldButton(root) && afterPress) {
    afterPress(action);
  } else {
    action();
  }
  return true;
}
