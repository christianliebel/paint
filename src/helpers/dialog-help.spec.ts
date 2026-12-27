import type { Box } from '../models/selection';
import {
  breakHelpText,
  getKeptFieldEdit,
  getKeptText,
  getOpenMenuKeyStep,
  KeyQueue,
  SETTLE_FRAMES,
  sendKeptKey,
  type SettleView,
  waitsForActivation,
  type DialogHelpKey,
  findHelpPart,
  getHelpLineHeight,
  getHelpStep,
  getHelpWindowSize,
  type HelpInput,
  type KeyInput,
  type HelpState,
  type HelpStep,
  holdsPress,
  isMenuKey,
  joinBoxes,
  keepsFocusFromMenu,
  leavesMenuToBrowser,
  placeHelpWindow,
} from './dialog-help';

/**
 * Reads a table of lines of words.
 */
const table = (text: string): string[][] =>
  text
    .trim()
    .split('\n')
    .map((line) => line.trim().split(/\s+/));

const toBox = ([x, y, width, height]: number[]): Box => ({
  x,
  y,
  width,
  height,
});

/**
 * The controls of Image > Attributes in Windows 95 Paint on its screen of 800
 * by 600 pixels, as x, y, width and height: its dialog units turned into
 * pixels from the corner of its client area at (250, 219).
 */
const ATTRIBUTES = table(`
  attributes-width 270 234 33 16
  attributes-width 306 230 45 23
  attributes-height 361 234 33 16
  attributes-height 400 230 51 23
  attributes-inches 270 279 51 16
  attributes-cm 337 279 41 16
  attributes-pels 393 279 42 16
  attributes-black-and-white 270 334 96 17
  attributes-colors 382 334 51 17
  common-group 261 258 190 49
  common-group 261 313 190 49
  common-ok 463 230 75 23
  common-cancel 463 258 75 23
  attributes-default 463 287 75 23
`).map(([key, ...box]) => ({
  key: key as DialogHelpKey,
  elements: [toBox(box.map(Number))],
}));

/**
 * Returns whether a box holds a pixel: from its first pixel to the one
 * before its width and height.
 */
const holds = (box: Box, { x, y }: { x: number; y: number }): boolean =>
  x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height;

describe('the part of a dialog under the pointer', () => {
  // Measured in Windows 95 Paint: the places clicked with the question mark
  // in Image > Attributes and the help window that showed; "-" is the face
  // of the dialog, which has none.
  test.each(
    table(`
      286 242 attributes-width
      328 241 attributes-width
      308 232 attributes-width
      349 251 attributes-width
      377 242 attributes-height
      425 241 attributes-height
      279 264 common-group
      262 285 common-group
      300 301 common-group
      276 287 attributes-inches
      300 287 attributes-inches
      343 287 attributes-cm
      362 287 attributes-cm
      399 287 attributes-pels
      420 287 attributes-pels
      280 319 common-group
      262 340 common-group
      350 357 common-group
      276 342 attributes-black-and-white
      320 342 attributes-black-and-white
      388 342 attributes-colors
      415 342 attributes-colors
      500 241 common-ok
      500 269 common-cancel
      500 298 attributes-default
      490 340 -
      255 225 -
    `),
  )('at (%s, %s) is %s', (x, y, key) => {
    const hit = { x: Number(x), y: Number(y) };
    expect(findHelpPart(hit, ATTRIBUTES, holds)?.key ?? '-').toBe(key);
  });

  // Not measured: the first and last pixels of a part. The Width field is
  // (306, 230) to (350, 252); its first pixel and its last one belong to it,
  // the pixels just outside of it on each side do not.
  test.each(
    table(`
      306 241 attributes-width
      350 241 attributes-width
      328 230 attributes-width
      328 252 attributes-width
      305 241 -
      351 241 -
      328 229 -
      328 253 -
    `),
  )('at the edge (%s, %s) is %s', (x, y, key) => {
    const field = [ATTRIBUTES[1]];
    const hit = { x: Number(x), y: Number(y) };
    expect(findHelpPart(hit, field, holds)?.key ?? '-').toBe(key);
  });

  it('is none where nothing of the dialog lies in front', () => {
    expect(findHelpPart(undefined, ATTRIBUTES, holds)).toBeUndefined();
  });

  it('is made of all the boxes of its elements', () => {
    // Measured in Windows 95 Paint: the group Stretch of Stretch and Skew is
    // the control (11, 11, 270, 109) of its client area; the application
    // draws its frame from (11, 17) and its caption from (18, 11).
    expect(
      joinBoxes([toBox([11, 17, 270, 103]), toBox([18, 11, 42, 13])]),
    ).toEqual(toBox([11, 11, 270, 109]));
    expect(joinBoxes([])).toBeUndefined();
  });
});

describe('the lines of a help text', () => {
  /**
   * Measures a text of "words" that are their own widths in pixels, with
   * spaces of 4 pixels: the gaps between the words of the help windows.
   */
  const measure = (text: string): number =>
    text
      .split(' ')
      .map(Number)
      .reduce((sum, width) => sum + width, 0) +
    4 * (text.split(' ').length - 1);

  // Measured in Windows 95 Paint: the widths of the lines of the help
  // windows (after the bar), with the first word of each following line on
  // its own (before it).
  test.each(
    table(`
      159 | 159
      220 | 220
      224 | 224
      250 | 250
      204 53 | 204 53
      235 17 29 | 235 50
      236 23 27 | 236 54
      282 27 | 282 27
      279 17 34 | 279 55
      290 8 56 | 290 68
      295 8 56 | 295 68
      290 24 68 | 290 96
      279 25 122 | 279 151
      291 19 266 | 291 289
      286 14 256 20 171 | 286 274 195
      283 10 274 20 171 | 283 288 195
      288 33 250 11 196 | 288 287 211
      283 17 275 28 256 27 | 283 296 288 27
      294 17 275 28 256 27 | 294 296 288 27
      100 146 | 250
      100 147 | 100 147
      250 42 | 250 42
      200 92 50 | 296 50
      200 93 50 | 200 147
      400 20 | 400 20
    `).map((row) => row.join(' ').split(' | ')),
  )('of "%s" are %s pixels wide', (text, widths) => {
    expect(breakHelpText(text, measure).map(measure).join(' ')).toBe(widths);
  });

  // Not measured, but by the readings above: a text of 250 pixels is one
  // line and one of 251 two; one of 296 is broken at 250; in a longer text a
  // line of 296 stays and one of 297 is broken (as Stretch's 283 and 10); a
  // word wider than a line stands on a line of its own.

  it('are made of the words of the text with single spaces', () => {
    expect(breakHelpText('  1   2\n3 ', measure)).toEqual(['1 2 3']);
    expect(breakHelpText('', measure)).toEqual(['']);
  });
});

describe('the help window', () => {
  // Measured in Windows 95 Paint: the ink widths of the lines and the size
  // of the window. Not as measured: the three windows of one line that
  // follow were 251, 255 and 278 pixels wide, by the shape of their last
  // letter. Not measured: a line of a fraction of a pixel takes the next
  // whole pixel, and an empty text gives the smallest window.
  test.each(
    table(`
      159 | 244 30
      204 53 | 244 45
      236 54 | 266 45
      282 27 | 312 45
      290 275 82 | 320 60
      288 287 211 | 318 60
      279 151 | 309 45
      235 50 | 265 45
      283 288 195 | 318 60
      286 274 195 | 316 60
      279 55 | 309 45
      291 289 | 321 45
      290 68 | 320 45
      290 96 | 320 45
      295 68 | 325 45
      283 296 288 27 | 326 75
      220 | 250 30
      224 | 254 30
      250 | 280 30
      220.2 | 251 30
      0 | 244 30
    `).map((row) => row.join(' ').split(' | ')),
  )('for lines of %s pixels is %s', (lines, size) => {
    const { width, height } = getHelpWindowSize(
      lines.split(' ').map(Number),
      15,
    );
    expect(`${width} ${height}`).toBe(size);
  });

  // Measured in Windows 95 Paint: the lines of a help window are 15 pixels
  // apart, in its own face with capitals 9 pixels high (about 9 points; the
  // face itself was not read). Not measured (the app's own): the distances
  // for the fonts given here in pixels; a fraction of a pixel takes the next
  // whole pixel (16.2 pixels: 17 + 3).
  test.each(
    table(`
      10.67 15
      11 15
      12 15
      13 16
      16 19
      16.2 20
      20.5 24
    `),
  )('for a font of %s pixels has lines %s pixels apart', (size, apart) => {
    expect(getHelpLineHeight(Number(size))).toBe(Number(apart));
  });

  // Not measured (the app's own): a larger font makes a higher window.
  test('is higher for lines further apart', () => {
    expect(getHelpWindowSize([100, 50], 19)).toEqual({
      width: 244,
      height: 53,
    });
  });

  // Measured in Windows 95 Paint on its screen of 800 by 600 pixels: the box
  // of a part as x, y, width and height, the size of its help window, and
  // where the window's frame began, in all four dialogs and with a dialog
  // dragged to the lower right (the two after Custom Zoom's), and with
  // Image > Attributes dragged straight down until Width's field and Pels
  // lay near the bottom (the last ten): a window whose shadow fits on the
  // screen stays below the part, pushed up until its shadow ends at row
  // 597; one whose shadow would reach row 600 lies above it.
  test.each(
    table(`
      270 234 33 16 251 30 142 244
      306 230 45 23 251 30 178 240
      361 234 33 16 255 30 231 244
      400 230 51 23 255 30 270 240
      261 258 190 49 320 60 98 268
      270 279 51 16 325 45 105 289
      337 279 41 16 320 45 174 289
      393 279 42 16 320 45 230 289
      261 313 190 49 320 60 98 323
      270 334 96 17 318 60 108 344
      382 334 51 17 309 45 225 344
      463 230 75 23 266 45 327 240
      463 258 75 23 312 45 304 268
      463 287 75 23 265 45 328 297
      45 153 270 109 320 60 2 163
      57 175 27 32 318 60 2 185
      187 184 66 23 318 60 25 194
      258 188 12 13 318 60 96 198
      258 227 12 13 316 60 97 237
      186 298 66 23 326 75 20 308
      258 301 42 13 326 75 92 311
      325 155 75 23 266 45 189 165
      325 183 75 22 312 45 166 193
      75 123 115 14 244 45 2 133
      268 106 75 23 266 45 132 116
      268 134 75 23 312 45 109 144
      51 101 70 12 244 30 2 111
      244 101 75 23 266 45 108 111
      244 129 75 23 312 45 85 139
      703 450 75 23 266 45 526 460
      622 554 51 17 309 45 465 493
      306 524 45 23 251 30 178 534
      306 552 45 23 251 30 178 562
      306 553 45 23 251 30 178 562
      306 554 45 23 251 30 178 562
      306 555 45 23 251 30 178 509
      393 537 42 16 320 45 230 547
      393 538 42 16 320 45 230 547
      393 539 42 16 320 45 230 547
      393 540 42 16 320 45 230 479
      393 541 42 16 320 45 230 480
    `).map((row) => row.map(Number)),
  )('of the part at (%i, %i, %i, %i), %i by %i, lies at (%i, %i)', (...row) => {
    const [, , , , width, height, x, y] = row;
    const screen = { width: 800, height: 600 };
    expect(placeHelpWindow(toBox(row), { width, height }, screen)).toEqual({
      x,
      y,
    });
  });
});

describe('the question mark', () => {
  /**
   * Reads an input: "press left help-button", "release right part", "key
   * Escape", "key F1 shift", "key F1 ctrl", "key i alt", "key c meta", "key
   * @ altgr" (Ctrl and Alt), "key @ altgr-meta" (Ctrl, Alt and Meta), "key ContextMenu - field" (the focus in a
   * field), "key a - composing" (in a field, while an input method
   * composes), "key Space - button" (the space bar on a push button or an
   * option button), "key Space - cells" (on the colour cells of Edit
   * Colors).
   */
  const toInput = ([type, a, b, c]: string[]): HelpInput =>
    type === 'key'
      ? {
          type,
          key: a === 'Space' ? ' ' : a,
          shiftKey: b === 'shift',
          ctrlKey: ['ctrl', 'altgr', 'altgr-meta'].includes(b),
          altKey: ['alt', 'altgr', 'altgr-meta'].includes(b),
          metaKey: b === 'meta' || b === 'altgr-meta',
          inField: c === 'field' || c === 'composing',
          onButton: c === 'button',
          inCells: c === 'cells',
          isComposing: c === 'composing',
        }
      : ({ type, button: a, target: b } as HelpInput);

  /**
   * Reads a step: the state, then "show:<what>", "menu", "close" and
   * "swallow" as they apply.
   */
  const toStep = ([state, ...rest]: string[]): HelpStep => {
    const step: HelpStep = { state: state as HelpState, swallow: false };
    rest.forEach((word) => {
      const [name, value] = word.split(':');
      Object.assign(step, { [name]: value ?? true });
    });
    return step;
  };

  // Measured in Windows 95 Paint, in Image > Attributes, unless the line
  // says "not measured" or "rule". With the question mark: in Image >
  // Attributes with the focus in Width ("field"), in Stretch and Skew, Flip
  // and Rotate and Custom Zoom with the focus on an option button
  // ("button"), and in Options > Edit Colors with the focus on the basic
  // or the custom colours ("cells"): the keys reach the focused part but not
  // the dialog's keys. The lines with no word after the key's modifier are
  // the first readings, with the focus taken as on no such part. The lines
  // marked "rule" follow the rule that these readings show, the field
  // gets the keys it handles itself; the key itself was not read. With a
  // help window, shown by Shift+F1 on Width (Tab in Stretch and Skew too):
  // a key takes it away and does nothing else, or leaves it and does
  // nothing.
  // With the question mark the press of the left button acts on a part and
  // the release on the close button; the press of the right button does
  // nothing. F1 alone opens Paint's Help Topics in Windows 95; in a dialog
  // the application knowingly leaves it to the browser, see getKeyStep().
  test.each(
    table(`
      idle | press left help-button | held
      held | release left help-button | question
      idle | press left close-button | close-held
      close-held | key Escape | close-held swallow
      close-held | key Enter | close-held swallow
      close-held | release left close-button | idle
      close-held | release left face | idle
      close-held | press right part | close-held (not measured)
      held | release left face | idle
      question | press left part | shown show:pressed swallow
      question | press left face | idle swallow
      question | press left title-bar | title-held swallow
      question | press left outside | idle swallow
      question | press left help-button | held-again swallow
      question | press left close-button | closing swallow
      held-again | release left help-button | question replay swallow
      held-again | key Escape | held-again keep swallow
      held-ending | release left help-button | idle swallow
      closing | key Escape | closing swallow
      closing | release left close-button | idle close swallow
      title-held | key Escape | title-held swallow
      title-held | release left title-bar | idle swallow
      shown | press left help-window | window-held swallow
      window-held | release left help-window | idle hide lateClick swallow
      window-held | key Escape | idle hide lateClick swallow
      window-held | key Enter | idle hide swallow
      held-again | release left title-bar | idle replay swallow
      held-again | release left face | idle replay swallow (rule)
      closing | release left face | idle swallow (not measured)
      held-again | key Tab | held-again keep swallow
      held-again | key Enter | held-again keep swallow
      held-again | key x - field | held-again keep swallow
      held-ending | key Escape | held-ending swallow (not measured)
      closing | key Enter | closing swallow (not measured)
      title-held | key x | title-held (not measured)
      title-held | key F1 shift | shown show:focused swallow (not measured)
      window-held | key Tab | window-held swallow
      window-held | key F1 | window-held swallow
      window-held | key x | idle hide swallow
      window-held | key Space | idle hide swallow
      window-held | key Shift | window-held (not measured)
      closing | press right part | closing swallow (not measured)
      held-again | release right help-button | held-again swallow (not measured)
      window-held | press middle part | window-held keepFocus (not measured)
      question | release right part | question menu swallow
      question | release right face | question swallow
      question | press right title-bar | question swallow
      question | release right title-bar | idle titleMenu swallow
      shown | press middle part | idle hide keepFocus
      shown | press middle field | idle hide keepFocus
      shown | press middle face | idle hide keepFocus
      shown | press middle title-bar | idle hide keepFocus
      shown | press middle close-button | idle hide keepFocus
      shown | press middle help-button | idle hide keepFocus
      shown | press middle help-window | shown keepFocus
      shown | release middle help-window | shown
      question | press middle part | question keepFocus
      question | press middle field | question keepFocus
      question | press middle face | question keepFocus
      question | press middle title-bar | question keepFocus
      question | press middle help-button | question keepFocus
      question | press middle close-button | question keepFocus
      question | release middle part | question
      idle | press middle part | idle keepFocus
      idle | press middle field | idle keepFocus
      idle | press middle face | idle keepFocus
      idle | press middle help-button | idle keepFocus
      idle | press middle close-button | idle keepFocus
      idle | press middle title-bar | idle keepFocus
      idle | release middle part | idle
      idle | press middle outside | idle (not measured)
      question | press right face | question swallow
      question | key Escape | idle swallow
      question | key Tab | question swallow
      question | key h | question swallow
      question | key F1 | shown show:focused swallow
      idle | release right part | idle menu swallow
      idle | release right face | idle
      idle | release right title-bar | idle (rule)
      idle | key F1 shift | shown show:focused swallow
      idle | key F1 ctrl | shown show:focused swallow
      idle | key x | idle
      idle | key F10 shift | idle menu:focused swallow
      idle | key ContextMenu | idle menu:focused swallow
      idle | key F10 shift field | idle
      idle | key ContextMenu - field | idle
      idle | key F10 | idle
      idle | press right part | idle keepFocus
      idle | release right field | idle
      question | release right field | question menu swallow
      shown | key x | idle hide swallow
      shown | key Escape | idle hide lateClick swallow
      shown | key Control | shown
      shown | key Shift | shown
      shown | key Alt | shown swallow
      shown | press left part | idle hide
      shown | press right part | idle keepFocus hide
      shown | press left help-button | held hide
      question | press left field | shown show:pressed swallow
      question | release left part | question swallow (not measured)
      question | press right part | question swallow
      idle | key F1 | idle
      held | key x - field | held
      held | key Space - field | held
      held | key F1 shift | shown show:focused swallow
      held | key Escape | held-ending swallow
      held | key Enter | held swallow
      held | key Tab | held swallow
      held | key i alt | held swallow (not measured)
      held | key x | held swallow (rule)
      held-ending | release left help-button | idle swallow
      held | press right face | held (not measured)
      held | press left face | held (not measured)
      held | release right part | held (not measured)
      idle | release left help-button | idle (not measured)
      shown | release left part | shown (not measured)
      shown | key Meta | shown (not measured)
      question | key ContextMenu | question menu:focused swallow (rule)
      shown | key Tab shift | idle hide swallow (not measured)
      shown | release left help-window | shown (not measured)
      idle | press left help-window | idle (not measured)
      question | press left help-window | idle swallow (not measured)
      question | key ContextMenu - field | question swallow (not measured)
      question | key F10 shift | question menu:focused swallow
      question | key F10 shift button | question menu:focused swallow
      question | key F10 shift cells | question menu:focused swallow
      idle | key F10 shift cells | idle menu:focused swallow
      question | key Enter - composing | question (rule)
      question | key ArrowDown - field | question (rule)
      question | key ArrowRight ctrl field | question (rule)
      question | key Home ctrl field | question (rule)
      question | key End ctrl field | question (rule)
      question | key y ctrl field | question (rule)
      question | key s meta field | question swallow (rule)
      question | key p meta field | question swallow (rule)
      question | key @ altgr-meta field | question swallow (rule)
      question | key ArrowDown - cells | question
      question | key ArrowUp - cells | question
      question | key ArrowLeft - cells | question
      question | key ArrowRight - cells | question
      question | key ArrowUp - button | question swallow
      question | key ArrowLeft - button | question swallow
      question | key ArrowRight - button | question swallow
      question | key Home - button | question swallow
      question | key End - button | question swallow
      question | key PageUp - button | question swallow
      question | key PageDown - button | question swallow
      question | key F2 - button | question swallow
      question | key 5 - button | question swallow
      question | key Backspace - button | question swallow
      question | key Delete - button | question swallow
      question | key Shift shift button | question swallow
      question | key Alt alt button | question swallow
      question | key F10 - button | question swallow
      question | key Tab - cells | question swallow (rule)
      question | key ArrowRight ctrl cells | question swallow (rule)
      question | key x - field | question
      question | key 5 - field | question
      question | key Space - field | question
      question | key Backspace - field | question
      question | key Delete - field | question
      question | key ArrowLeft - field | question
      question | key c ctrl field | question
      question | key v ctrl field | question
      question | key F10 shift field | question
      question | key Tab - field | question swallow
      question | key Tab shift field | question swallow
      question | key Enter - field | question swallow
      question | key i alt field | question swallow
      question | key ArrowDown - button | question swallow
      question | key Enter - button | question swallow
      question | key x - button | question swallow
      question | key Tab - button | question swallow
      question | key Space - button | idle
      question | key Space - cells | question
      question | key Home - cells | question
      question | key End - cells | question
      question | key PageUp - cells | question swallow
      question | key PageDown - cells | question swallow
      question | key x - cells | question swallow
      question | key Enter - cells | question swallow
      question | key Escape - field | idle swallow
      question | key F1 - field | shown show:focused swallow
      question | key F1 shift field | shown show:focused swallow
      question | key . - field | question (rule)
      question | key ; - field | question (rule)
      question | key - - field | question (rule)
      question | key X shift field | question (rule)
      question | key @ altgr field | question (rule)
      question | key Dead - field | question (rule)
      question | key Process - field | question (rule)
      question | key a - composing | question (rule)
      question | key ArrowRight - field | question (rule)
      question | key ArrowUp - field | question (rule)
      question | key Home - field | question (rule)
      question | key End shift field | question (rule)
      question | key ArrowLeft ctrl field | question (rule)
      question | key x ctrl field | question (rule)
      question | key Z ctrl field | question (rule)
      question | key a ctrl field | question (rule)
      question | key c meta field | question (rule)
      question | key Insert shift field | question (rule)
      question | key Insert ctrl field | question (rule)
      question | key Space alt field | question swallow (rule)
      question | key Space ctrl field | question swallow (rule)
      question | key Space ctrl button | question swallow (rule)
      question | key Space alt button | question swallow (rule)
      question | key Space meta button | question swallow (rule)
      question | key s ctrl field | question swallow (rule)
      question | key 1 alt field | question swallow (rule)
      question | key c alt field | question swallow (rule)
      question | key PageDown - field | question swallow (rule)
      question | key F10 - field | question swallow (rule)
      shown | key 5 | idle hide swallow
      shown | key Backspace | idle hide swallow
      shown | key ArrowDown | idle hide swallow
      shown | key Space | idle hide swallow
      shown | key Enter | idle hide swallow
      shown | key F1 shift | idle hide swallow
      shown | key Tab | shown swallow
      shown | key i alt | shown swallow
      shown | key F1 | shown swallow
      shown | key F10 shift | shown swallow
      shown | key b alt | shown swallow (not measured)
      shown | key Space alt | idle hide swallow (not measured)
      shown | key 1 alt | idle hide swallow (not measured)
      shown | key Space ctrl | idle hide swallow (not measured)
      shown | key Tab ctrl | idle hide swallow (not measured)
      shown | key F1 ctrl | idle hide swallow (not measured)
      shown | key F10 | idle hide swallow (not measured)
    `).map((row) =>
      row
        .join(' ')
        .replace(/ \((not measured|rule)\)$/, '')
        .split(' | '),
    ),
  )('%s: %s gives %s', (state, input, step) => {
    expect(getHelpStep(state as HelpState, toInput(input.split(' ')))).toEqual(
      toStep(step.split(' ')),
    );
  });
});

describe('a press while the menu "What\'s This?" is open', () => {
  // Measured in Windows 95 Paint, in Image > Attributes with the menu open
  // on Pels: the right button pressed on Inches left the focus on Width,
  // and a click on Cancel acted as without the menu. Not measured: a field
  // for text and the face, which are left to the browser here.
  test.each<[HelpInput, boolean]>([
    [{ type: 'press', button: 'right', target: 'part' }, true],
    [{ type: 'release', button: 'right', target: 'part' }, false],
    [{ type: 'press', button: 'left', target: 'part' }, false],
    [{ type: 'press', button: 'right', target: 'field' }, false],
    [{ type: 'press', button: 'right', target: 'face' }, false],
  ])('%j keeps the focus: %s', (input, keeps) => {
    expect(keepsFocusFromMenu(input)).toBe(keeps);
  });
});

describe('holdsPress', () => {
  // The application's own: a press that the browser cancels ends as a
  // release outside of the dialog.
  test.each(
    table(`
      held-again true
      held-ending true
      closing true
      title-held true
      window-held true
      held true
      close-held true
      idle false
      question false
      shown false
    `),
  )('%s: %s', (state, holds) => {
    expect(holdsPress(state as HelpState)).toBe(holds === 'true');
  });
});

/**
 * Returns a key with the given modifiers: "shift", "ctrl", "alt", "meta",
 * "altgr" (Ctrl and Alt), "altgr-meta" (Ctrl, Alt and Meta), "ctrl-meta"
 * (Ctrl and Meta) or "composing" (while an input method composes).
 */
const keyWith = (key: string, modifiers = ''): KeyInput => ({
  type: 'key',
  key,
  shiftKey: modifiers === 'shift',
  ctrlKey: ['ctrl', 'altgr', 'altgr-meta', 'ctrl-meta'].includes(modifiers),
  altKey: ['alt', 'altgr', 'altgr-meta'].includes(modifiers),
  metaKey: ['meta', 'altgr-meta', 'ctrl-meta'].includes(modifiers),
  isComposing: modifiers === 'composing',
});

describe('KeyQueue', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  /**
   * Returns a queue whose keys each settle 100 ms after they were sent,
   * with what it did: each key as it was sent and as it settled.
   */
  const slowQueue = (): { queue: KeyQueue<string>; events: string[] } => {
    const events: string[] = [];
    const queue = new KeyQueue<string>(
      (key) =>
        new Promise((resolve) => {
          events.push(`sent ${key}`);
          setTimeout(() => {
            events.push(`settled ${key}`);
            resolve();
          }, 100);
        }),
    );
    return { queue, events };
  };

  // Measured in Windows 95 Paint: released off the question-mark button,
  // the kept keys acted in the order they came, each where a key pressed
  // at that moment goes: Esc, Ctrl+E, x then Tab typed "x" into the new
  // dialog that Ctrl+E opened.
  it('sends the first key at once and each next one once it settled', async () => {
    const { queue, events } = slowQueue();
    queue.add(['Escape', 'e']);
    expect(events).toEqual(['sent Escape']);
    await jest.advanceTimersByTimeAsync(99);
    expect(events).toEqual(['sent Escape']);
    await jest.advanceTimersByTimeAsync(1);
    expect(events).toEqual(['sent Escape', 'settled Escape', 'sent e']);
    await jest.advanceTimersByTimeAsync(100);
    expect(events).toHaveLength(4);
  });

  it('lets the keys of a later release wait for those that are sent', async () => {
    const { queue, events } = slowQueue();
    queue.add(['x', 'Tab']);
    await jest.advanceTimersByTimeAsync(50);
    queue.add(['y']);
    queue.add(['z']);
    expect(events).toEqual(['sent x']);
    await jest.advanceTimersByTimeAsync(400);
    expect(events.filter((event) => event.startsWith('sent'))).toEqual([
      'sent x',
      'sent Tab',
      'sent y',
      'sent z',
    ]);
  });

  it('sends keys added after the others settled at once', async () => {
    const { queue, events } = slowQueue();
    queue.add(['x']);
    await jest.advanceTimersByTimeAsync(100);
    queue.add(['y']);
    expect(events).toEqual(['sent x', 'settled x', 'sent y']);
  });

  it('drops the keys that wait when a send fails, and takes new ones', async () => {
    const sent: string[] = [];
    const failures: unknown[] = [];
    const queue = new KeyQueue<string>(
      (key) => {
        sent.push(key);
        return key === 'fails'
          ? Promise.reject(new Error(key))
          : Promise.resolve();
      },
      (error) => failures.push(error),
    );
    queue.add(['fails', 'dropped']);
    await jest.advanceTimersByTimeAsync(0);
    expect(failures).toEqual([new Error('fails')]);
    queue.add(['x', 'y']);
    await jest.advanceTimersByTimeAsync(0);
    expect(sent).toEqual(['fails', 'x', 'y']);
  });

  it('reports a send that failed as the page reports an error', async () => {
    const report = jest.fn();
    const page = globalThis as { reportError?: (error: unknown) => void };
    const before = page.reportError;
    page.reportError = report;
    try {
      const error = new Error('fails');
      new KeyQueue<string>(() => Promise.reject(error)).add(['x']);
      await jest.advanceTimersByTimeAsync(0);
      expect(report).toHaveBeenCalledTimes(1);
      expect(report).toHaveBeenCalledWith(error);
    } finally {
      page.reportError = before;
    }
  });
});

describe('sendKeptKey', () => {
  /**
   * Returns a view whose frames are counted: `opens` gives the dialogs
   * that come with each frame (from the first one), and the key sent
   * opens `byKey`.
   */
  const viewOf = (
    open: string[],
    opens: string[][] = [],
    byKey: string[] = [],
  ): { view: SettleView<string>; frames: () => number; send: () => void } => {
    const dialogs = new Set(open);
    let frames = 0;
    return {
      view: {
        dialogs: () => new Set(dialogs),
        frame: () => {
          (opens[frames] ?? []).forEach((dialog) => dialogs.add(dialog));
          frames++;
          return Promise.resolve();
        },
        rendered: () => Promise.resolve(),
      },
      frames: () => frames,
      send: () => byKey.forEach((dialog) => dialogs.add(dialog)),
    };
  };

  it('waits one frame after a key that opens nothing', async () => {
    const { view, frames, send } = viewOf(['attributes']);
    await sendKeptKey(view, send);
    expect(frames()).toBe(1);
  });

  // Measured in Windows 95 Paint: Esc, Ctrl+E, x then Tab typed "x" into
  // the new dialog that Ctrl+E opened, which takes the focus in the frame
  // after it rendered.
  it('waits for the frame after a dialog that the key opened', async () => {
    const { view, frames, send } = viewOf([], [], ['attributes']);
    await sendKeptKey(view, send);
    expect(frames()).toBe(2);
  });

  // Measured in Windows 95 Paint: after Esc on the message about five
  // characters, it came again, and the keys after Esc went to it.
  it('waits for a dialog that comes after a promise', async () => {
    const { view, frames, send } = viewOf(['attributes'], [['message']]);
    await sendKeptKey(view, send);
    expect(frames()).toBe(2);
  });

  it('waits while new dialogs come, at most SETTLE_FRAMES frames', async () => {
    const chain = (count: number): string[][] =>
      Array.from({ length: count }, (_, index) => [`dialog ${index}`]);
    const short = viewOf([], chain(SETTLE_FRAMES - 2));
    await sendKeptKey(short.view, short.send);
    expect(short.frames()).toBe(SETTLE_FRAMES - 1);
    const endless = viewOf([], chain(10));
    await sendKeptKey(endless.view, endless.send);
    expect(endless.frames()).toBe(SETTLE_FRAMES);
  });

  // A key kept while the one before it was still down, as 9 pressed before
  // the release of the Enter that brought the message about five
  // characters, needs both frames to go to the message box.
  it('waits two frames at most', async () => {
    expect(SETTLE_FRAMES).toBe(2);
    const { view, frames, send } = viewOf([], [['a'], ['b'], ['c']]);
    await sendKeptKey(view, send);
    expect(frames()).toBe(2);
  });

  it('waits for a new dialog to render before the next frame', async () => {
    const { view, frames, send } = viewOf([], [], ['attributes']);
    let rendered = (): void => undefined;
    view.rendered = () => new Promise<void>((resolve) => (rendered = resolve));
    let settled = false;
    const settling = sendKeptKey(view, send).then(() => (settled = true));
    for (let tick = 0; tick < 10; tick++) {
      await Promise.resolve();
    }
    expect(frames()).toBe(1);
    expect(settled).toBe(false);
    rendered();
    await settling;
    expect(frames()).toBe(2);
  });
});

describe('waitsForActivation', () => {
  test.each([
    ['keydown', 'o', 'ctrl', false, true],
    ['keydown', 'S', 'ctrl', false, true],
    ['keydown', 'f', 'ctrl', false, true],
    ['keyup', 'f', 'ctrl', false, false],
    ['keydown', 'o', 'ctrl', true, false],
    ['keydown', 'o', 'ctrl', undefined, false],
    ['keydown', 'p', 'ctrl', false, false],
    ['keydown', 'e', 'ctrl', false, false],
    ['keydown', 'o', '', false, false],
    ['keydown', 'o', 'altgr', false, false],
    ['keydown', 'o', 'meta', false, false],
    ['keydown', 'o', 'altgr-meta', false, false],
    ['keydown', 'o', 'ctrl-meta', false, false],
  ] as const)(
    '%p of %p with %p, active %p: %p',
    (type, key, modifiers, active, waits) => {
      expect(waitsForActivation(type, keyWith(key, modifiers), active)).toBe(
        waits,
      );
    },
  );
});

describe('getKeptText', () => {
  // Measured in Windows 95 Paint: x kept while the question-mark button was
  // pressed again was typed into Width at the release; Tab and Enter typed
  // nothing. The other keys follow the rule.
  test.each([
    ['x', '', 'x'],
    ['X', 'shift', 'X'],
    ['5', '', '5'],
    [' ', '', ' '],
    ['@', 'altgr', '@'],
    ['Tab', '', undefined],
    ['Enter', '', undefined],
    ['Backspace', '', undefined],
    ['a', 'ctrl', undefined],
    ['i', 'alt', undefined],
    ['v', 'meta', undefined],
    ['a', 'composing', undefined],
    ['@', 'altgr-meta', undefined],
  ])('%p with %p: %p', (key, modifiers, text) => {
    expect(getKeptText(keyWith(key, modifiers))).toBe(text);
  });
});

describe('getKeptFieldEdit', () => {
  // Measured in Windows 95 Paint, in Width with "1024" selected (caret at
  // its end): Backspace and Delete emptied it, Left put the caret between 2
  // and 4; after End, Shift+Home selected "1024" (the first four rows); with
  // the caret between 2 and 4, Right, Home and End moved it (their rows
  // with the caret at 2). The other rows follow what a field does; the
  // other keys are not applied.
  const field = (
    value: string,
    start: number,
    end = start,
    backward = false,
  ) => ({ value, start, end, backward });
  test.each([
    ['Backspace', '', field('1024', 0, 4), field('', 0)],
    ['Delete', '', field('1024', 0, 4), field('', 0)],
    ['ArrowLeft', '', field('1024', 0, 4), field('1024', 3)],
    ['Home', 'shift', field('1024', 4), field('1024', 0, 4, true)],
    ['Backspace', '', field('1024', 2), field('124', 1)],
    ['Delete', '', field('1024', 2), field('104', 2)],
    ['Backspace', '', field('1024', 0), field('1024', 0)],
    ['Delete', '', field('1024', 4), field('1024', 4)],
    ['ArrowLeft', '', field('1024', 0, 4, true), field('1024', 0)],
    ['Home', 'shift', field('1024', 1, 3, true), field('1024', 0, 3, true)],
    ['Home', 'shift', field('1024', 1, 3), field('1024', 0, 1, true)],
    ['ArrowRight', '', field('1024', 2), field('1024', 3)],
    ['Home', '', field('1024', 2), field('1024', 0)],
    ['End', '', field('1024', 2), field('1024', 4)],
    ['ArrowRight', '', field('1024', 4), field('1024', 4)],
    ['ArrowRight', '', field('1024', 0, 4, true), field('1024', 1)],
    ['Backspace', '', field('1024', 1, 3), field('14', 1)],
    ['Delete', '', field('1024', 1, 3), field('14', 1)],
  ])('%s (%p) on %o gives %o', (name, modifier, before, after) => {
    expect(getKeptFieldEdit(before, keyWith(name, modifier))).toEqual(after);
  });

  test.each([
    ['ArrowDown', ''],
    ['ArrowLeft', 'shift'],
    ['Backspace', 'ctrl'],
    ['Backspace', 'alt'],
    ['Backspace', 'meta'],
    ['End', 'shift'],
    ['Tab', ''],
  ])('leaves %s (%p) alone', (name, modifier) => {
    expect(
      getKeptFieldEdit(field('1024', 2), keyWith(name, modifier)),
    ).toBeUndefined();
  });
});

describe('isMenuKey', () => {
  // Measured in Windows 95 Paint: Shift+F10 and the context-menu key opened
  // the same menu; F10 alone made the dialog wait after it, as Alt does.
  test.each([
    ['ContextMenu', false, true],
    ['ContextMenu', true, true],
    ['F10', true, true],
    ['F10', false, false],
    ['F1', true, false],
  ])('%s with Shift %p: %p', (key, shiftKey, expected) => {
    expect(isMenuKey(key, shiftKey)).toBe(expected);
  });
});

describe('getOpenMenuKeyStep', () => {
  // Measured in Windows 95 Paint, in Image > Attributes with the menu open:
  // Enter did nothing until Down highlighted the entry; a second Shift+F10
  // closed the menu and left the dialog waiting; the context-menu key did
  // nothing. With the menu opened by the right button (the last column),
  // Shift+F10 closed it with no waiting, and the context-menu key did
  // nothing. Not measured: Esc and the other keys, which the menu has.
  test.each([
    ['Enter', false, false, 'nothing'],
    ['Enter', false, true, 'menu'],
    ['ArrowDown', false, false, 'menu'],
    ['F10', true, false, 'waits'],
    ['F10', true, true, 'waits'],
    ['F10', false, false, 'menu'],
    ['ContextMenu', false, false, 'nothing'],
    ['Escape', false, false, 'menu'],
    ['w', false, false, 'menu'],
    ['F10', true, false, 'closes', true],
    ['ContextMenu', false, false, 'nothing', true],
    ['Enter', false, false, 'nothing', true],
  ])(
    '%s (Shift: %p, highlighted: %p): %s (by the pointer: %p)',
    (key, shift, highlighted, step, byPointer = false) => {
      expect(getOpenMenuKeyStep(key, shift, highlighted, byPointer)).toBe(step);
    },
  );
});

describe('leavesMenuToBrowser', () => {
  // Measured in Windows 95 Paint: the right button opened the field's own
  // menu on Width and nothing on the face. The links are the application's
  // own.
  test.each([
    [{ tagName: 'INPUT', type: 'text' }, true],
    [{ tagName: 'INPUT', type: 'text', disabled: true }, false],
    [{ tagName: 'INPUT', type: 'radio' }, false],
    [{ tagName: 'DIV' }, false],
    [{ tagName: 'PAINT-BUTTON' }, false],
    [{ tagName: 'A' }, true],
  ])('%j: %p', (target, expected) => {
    expect(leavesMenuToBrowser(target)).toBe(expected);
  });
});
