import type { Box } from '../models/selection';
import {
  breakHelpText,
  getOpenMenuKeyStep,
  type DialogHelpKey,
  findHelpPart,
  getHelpLineHeight,
  getHelpStep,
  getHelpWindowSize,
  type HelpInput,
  type HelpState,
  type HelpStep,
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
  // dragged to the lower right (the two before the last two). Not measured
  // (the last two): a window whose shadow ends on the second last row of the
  // screen stays below the part, one that would end on the last row lies
  // above it.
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
      622 537 51 17 309 45 465 547
      622 538 51 17 309 45 465 477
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
   * Escape", "key F1 shift", "key F1 ctrl", "key ContextMenu - field" (the focus in a
   * field).
   */
  const toInput = ([type, a, b, c]: string[]): HelpInput =>
    type === 'key'
      ? {
          type,
          key: a,
          shiftKey: b === 'shift',
          ctrlKey: b === 'ctrl',
          inField: c === 'field',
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
  // says "not measured": the press of the left button acts with the
  // question mark, not its release; the press of the right button does
  // nothing; F1 alone opens Paint's own help, which the application does
  // not have.
  test.each(
    table(`
      idle | press left help-button | held
      held | release left help-button | question
      held | release left face | idle
      question | press left part | shown show:pressed swallow
      question | press left face | idle swallow
      question | press left title-bar | idle swallow
      question | press left outside | idle swallow
      question | press left help-button | question swallow
      question | press left close-button | idle close swallow
      question | release right part | question menu swallow
      question | release right face | question swallow
      question | press right title-bar | idle titleMenu swallow
      question | key Escape | idle swallow
      question | key Tab | question swallow
      question | key h | question swallow
      question | key F1 | shown show:focused swallow
      idle | release right part | idle menu swallow
      idle | release right face | idle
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
      shown | key Escape | idle hide swallow
      shown | key Control | shown
      shown | key Shift | shown
      shown | key Alt | shown
      shown | press left part | idle hide
      shown | press right part | idle keepFocus hide
      shown | press left help-button | held hide
      question | press left field | shown show:pressed swallow
      question | release left part | question swallow (not measured)
      question | press right part | question swallow (not measured)
      idle | key F1 | idle (not measured)
      held | press right face | held (not measured)
      held | release right part | held (not measured)
      idle | release left help-button | idle (not measured)
      shown | release left part | shown (not measured)
      shown | key Meta | shown (not measured)
      question | key ContextMenu | question swallow (not measured)
      shown | key F10 shift | idle hide swallow (not measured)
    `).map((row) => row.join(' ').replace(' (not measured)', '').split(' | ')),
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
  ])('%s (Shift: %p, highlighted: %p): %s', (key, shift, highlighted, step) => {
    expect(getOpenMenuKeyStep(key, shift, highlighted)).toBe(step);
  });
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
