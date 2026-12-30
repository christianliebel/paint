/**
 * The bits of `PointerEvent.buttons` of the two mouse buttons that the
 * application reacts to: the left one (1) and the right one (2).
 */
const LEFT_AND_RIGHT = 1 | 2;

/**
 * What a pointer's event tells of its buttons: which one changed, -1 for
 * none, and which ones are held.
 */
type ButtonChange = Pick<PointerEvent, 'pointerType' | 'button' | 'buttons'>;

/**
 * Returns whether a press is one that the picture and the handles next to it
 * ignore: one of a mouse button other than the left and the right one.
 *
 * Measured in Windows 95 Paint: a press of the middle button alone does
 * nothing anywhere (26 places, every tool on the picture, a selected box and
 * its handle, an unfinished polygon and curve, an open box for a text, a
 * button of the tool box, a colour, the menu bar and a dialog): nothing is
 * drawn, chosen or pushed, and Undo afterwards takes the step before. Read
 * again for every tool at 100 % and 400 %, a click in the text and on the
 * frame of an open box for a text, the title bar, a menu's title and an
 * entry of an open menu, the arrows, the track and the thumb of a scroll
 * bar, a colour clicked once and twice, the tool's options, the status bar
 * and a dialog's button, option button and field: the middle button acts
 * nowhere. Measured as well: a middle press and release on the title, the
 * Line and Rectangle buttons, the options box and the Close button of a
 * floating tool box, and on the title, the fields, the arrow and Bold of
 * the Fonts window, chose and closed nothing (2 of 2 each). Not measured:
 * the fourth and the fifth button, which are ignored the same way; the
 * other buttons of a floating tool box, a bar being dragged and the
 * thumbnail.
 *
 * A pen reports its barrel button and its eraser as other buttons. Those
 * presses are left as they are.
 */
export function isIgnoredPress({
  pointerType,
  button,
}: Pick<PointerEvent, 'pointerType' | 'button'>): boolean {
  return pointerType === 'mouse' && button !== 0 && button !== 2;
}

/**
 * Returns whether a move of the pointer tells only of the press or the
 * release of a button that the application ignores, see isIgnoredPress():
 * the browser reports such a change of the buttons while another one is
 * held by a move that names the button, at the place of the pointer. It is
 * no movement, so a tool does not follow it; the Airbrush, for one, would
 * spray once more.
 */
export function isIgnoredButtonChange({
  pointerType,
  button,
}: Pick<PointerEvent, 'pointerType' | 'button'>): boolean {
  return button !== -1 && isIgnoredPress({ pointerType, button });
}

/**
 * Returns whether a pointer holds a button that counts: of a mouse, only
 * the left and the right button, see isIgnoredPress().
 *
 * Measured in Windows 95 Paint: after a drag was cancelled, the tool's
 * pointer comes back when both the left and the right button are up,
 * whether the middle button is still held or not (6 of 6).
 */
export function hasHeldButtons({
  pointerType,
  buttons,
}: Pick<PointerEvent, 'pointerType' | 'buttons'>): boolean {
  return (pointerType === 'mouse' ? buttons & LEFT_AND_RIGHT : buttons) !== 0;
}

/**
 * Returns whether the mouse button that a drag was begun with is up while
 * another button is still held. The browser tells of such a release only by
 * a move, as it sends the release of the pointer when every button is up.
 *
 * Measured in Windows 95 Paint: the release of the left or the right button
 * ends the drag there while the middle button is still held, exactly as a
 * release without the middle button would (14 kinds with the left button, 6
 * with the right one): a stroke, a line, a shape, a frame, a handle, a box
 * that is moved. What the pointer does afterwards draws nothing.
 *
 * The other one of the left and the right button cancels the drag instead,
 * see PaintCanvas.cancel(). A pen keeps its drag until it is lifted.
 */
export function hasReleasedDragButton(
  { pointerType, buttons }: Pick<PointerEvent, 'pointerType' | 'buttons'>,
  isRightButton: boolean,
): boolean {
  const dragButton = isRightButton ? 2 : 1;
  return pointerType === 'mouse' && (buttons & dragButton) === 0;
}

/**
 * Returns whether a move of the pointer tells of a press of the left or the
 * right mouse button while only buttons are held that the application
 * ignores, see isIgnoredPress(): the middle one, the fourth or the fifth.
 * The browser sends no press for a button that is pressed while another
 * one is held: the move names the button and adds it to the buttons held.
 *
 * Measured in Windows 95 Paint: with the middle button held first, a press
 * of the left or the right button starts its stroke, line, rectangle or
 * box as without the middle button, which follows the moves while the
 * middle button is held and after its release (40 of 40 equal to the same
 * drag without the middle button: Pencil, Line, Rectangle, Select, Brush,
 * with the left and the right button and both orders of the releases).
 * The same holds for every tool, each scene read twice and equal to the
 * same scene without the middle button pixel for pixel (the Airbrush
 * varies as it does without it): the drags of all tools, the three drags
 * of the Curve, the first drag, a later click and the closing double click
 * of the Polygon, the box of the Text tool, the handle of the picture and
 * of a selected box, moving a box, also with Ctrl and Shift, and a line
 * with Shift, at 100 % and at 400 %, in a picture without scroll bars.
 *
 * A press of the left or the right button while the other one of them is
 * held is not such a press: that cancels a drag, see PaintCanvas.cancel().
 * Measured in Windows 95 Paint: it cancels as without the middle button
 * also with the middle button held from the start, or pressed and released
 * during the drag (30 scenes with the middle button, each equal to its
 * reference without it: Pencil, Line, Rectangle, Select). A middle button
 * pressed over a tool or over a colour and held onto the picture chooses
 * neither, and a left drag there draws the normal stroke (both places,
 * each read twice).
 *
 * Not measured, and taken by the same rule: a view with scroll bars; the
 * fourth and the fifth button held first; a middle button pressed on the
 * page around the application or in another application. Inside an open
 * box for a text, the box's own field puts the caret and selects with the
 * left button pressed after the middle one. Measured in Windows 95 Paint
 * (2 of 2): the right button pressed after the middle one inside the box's
 * text opens the box's own menu as without the middle button, see
 * TextArea.onPointerDown(). Pens and touches are left as they are.
 */
export function isPressDuringIgnoredButton({
  pointerType,
  button,
  buttons,
}: ButtonChange): boolean {
  if (pointerType !== 'mouse' || (button !== 0 && button !== 2)) {
    return false;
  }
  const pressed = button === 0 ? 1 : 2;
  return (
    (buttons & LEFT_AND_RIGHT) === pressed && (buttons & ~LEFT_AND_RIGHT) !== 0
  );
}

/**
 * The picture, or what lies next to it, see
 * getPressDuringIgnoredButtonTarget().
 */
export type PressTarget = 'picture' | 'margin';

/**
 * Where a press that arrives as a move goes, see
 * isPressDuringIgnoredButton(): to the picture, to what lies next to it
 * (its margin, the frame of a selected box there, the handles), or nowhere
 * while a drag is going on already, so that a press the browser has
 * reported itself is not taken twice.
 */
export function getPressDuringIgnoredButtonTarget(
  event: ButtonChange,
  { isDragging, isOnPicture }: { isDragging: boolean; isOnPicture: boolean },
): PressTarget | undefined {
  if (isDragging || !isPressDuringIgnoredButton(event)) {
    return undefined;
  }
  return isOnPicture ? 'picture' : 'margin';
}

/**
 * Returns whether a move of the pointer tells of the release of the right
 * mouse button while another button is still held: the browser sends the
 * release of the pointer only when every button is up.
 *
 * Measured in Windows 95 Paint: a menu that opens with the press of the
 * right button inside of a selection chooses the entry the right button is
 * released on, see paint-menu, also while the middle button is still held,
 * and closes as without it. With the left button pressed meanwhile and
 * still held at the right release, the entry is chosen as well, and the
 * left release afterwards changes nothing. A press and release of the left
 * button meanwhile changes nothing, but the right release afterwards
 * chooses nothing, see isLeftReleaseDuringRightButton(). Not measured: the
 * fourth and the fifth button, which choose the entry the same way here.
 */
export function isRightReleaseDuringOtherButton({
  pointerType,
  button,
  buttons,
}: ButtonChange): boolean {
  return (
    pointerType === 'mouse' &&
    button === 2 &&
    (buttons & 2) === 0 &&
    buttons !== 0
  );
}

/**
 * Returns whether an event of the pointer tells of the release of the right
 * button: the release of the pointer, or a move that tells of it while
 * another button is still held, see isRightReleaseDuringOtherButton().
 */
export function isRightButtonRelease(
  event: ButtonChange & Pick<PointerEvent, 'type'>,
): boolean {
  return event.type === 'pointerup'
    ? event.button === 2
    : isRightReleaseDuringOtherButton(event);
}

/**
 * Returns whether a move of the pointer tells of the release of the left
 * mouse button while the right button is still held: the browser sends no
 * release of the pointer then.
 *
 * Measured in Windows 95 Paint, in the menu of a selection that the press
 * of the right button opened: with the left button pressed and released
 * meanwhile, at the menu's corner, the right button moved onto an entry
 * (Invert Colors, highlighted) and released there chooses nothing, and the
 * menu stays open (two runs). Without such a left click, and with the left
 * button still held at the right release, the entry is chosen.
 */
export function isLeftReleaseDuringRightButton({
  pointerType,
  button,
  buttons,
}: ButtonChange): boolean {
  return (
    pointerType === 'mouse' &&
    button === 0 &&
    (buttons & 1) === 0 &&
    (buttons & 2) !== 0
  );
}

/**
 * Returns whether a pointer's event tells of a press of the right mouse
 * button: its press, or a move that names it while it is held now, as the
 * browser tells of a press while another button is held.
 */
export function isRightPress({
  pointerType,
  button,
  buttons,
}: ButtonChange): boolean {
  return pointerType === 'mouse' && button === 2 && (buttons & 2) !== 0;
}
