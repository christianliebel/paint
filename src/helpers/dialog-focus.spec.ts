import {
  findPassedThrough,
  focusWhenUpdated,
  keepFocus,
  takesFocus,
} from './dialog-focus';

describe('takesFocus', () => {
  // Measured in Windows 95 Paint: a press on a disabled option button or on
  // the dialog's face beside an option button left the focus where it was;
  // an option button, a field and a button take it.
  test.each([
    ['an option button', [{ tagName: 'INPUT', disabled: false }], true],
    ['a disabled option button', [{ tagName: 'INPUT', disabled: true }], false],
    [
      'the text of a button',
      [{ tagName: 'DIV' }, { tagName: 'PAINT-BUTTON' }],
      true,
    ],
    [
      'the face of the dialog',
      [{ tagName: 'DIV' }, { tagName: 'PAINT-WINDOW' }],
      false,
    ],
    ['a caption', [{ tagName: 'SPAN' }, { tagName: 'LABEL' }], false],
  ])('%s: %s', (_name, path, expected) => {
    expect(takesFocus(path)).toBe(expected);
  });
});

describe('findPassedThrough', () => {
  // The disabled fields of Stretch and Skew, 66 by 23 pixels from (182, 201)
  // and (182, 315) of the page; the points are presses on them and beside
  // them.
  const fields = [
    { name: 'stretchVertical', box: { x: 182, y: 201, width: 66, height: 23 } },
    { name: 'skewVertical', box: { x: 182, y: 315, width: 66, height: 23 } },
  ];

  test.each([
    [{ x: 182, y: 201 }, 'stretchVertical'],
    [{ x: 247.5, y: 223.5 }, 'stretchVertical'],
    [{ x: 200, y: 330 }, 'skewVertical'],
    [{ x: 248, y: 210 }, undefined],
    [{ x: 181.5, y: 210 }, undefined],
    [{ x: 200, y: 224 }, undefined],
  ])('%o: %s', (point, expected) => {
    expect(findPassedThrough(fields, point, ({ box }) => box)?.name).toBe(
      expected,
    );
  });
});

describe('keepFocus', () => {
  /**
   * Returns a press on a part of a dialog whose focused part is given.
   */
  function createPress(
    path: { tagName: string }[],
    activeElement?: { spaceHeld: boolean; forgetSpace: jest.Mock },
  ) {
    const root = { activeElement };
    return {
      currentTarget: { getRootNode: () => root },
      composedPath: () => path,
      preventDefault: jest.fn(),
    };
  }

  const FIELD = [{ tagName: 'INPUT' }];

  test('lets a field take the focus', () => {
    const event = createPress(FIELD);

    keepFocus(event as unknown as MouseEvent);

    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  test('keeps the focus on the face of the dialog', () => {
    const event = createPress([{ tagName: 'DIV' }]);

    keepFocus(event as unknown as MouseEvent);

    expect(event.preventDefault).toHaveBeenCalled();
  });

  test('keeps the focus on a button held with the space bar', () => {
    // Measured in Windows 95 Paint: with the space bar held on Default, a
    // click into Width took no focus, and Default showed at rest without
    // being pressed.
    const held = { spaceHeld: true, forgetSpace: jest.fn() };
    const event = createPress(FIELD, held);

    keepFocus(event as unknown as MouseEvent);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(held.forgetSpace).toHaveBeenCalled();
  });
});

describe('focusWhenUpdated', () => {
  test('focuses the part once the dialog has rendered what changed', async () => {
    const part = { focus: jest.fn() };
    const querySelector = jest.fn(() => part);
    let rendered: () => void = () => undefined;
    const dialog = {
      updateComplete: new Promise<void>((resolve) => (rendered = resolve)),
      shadowRoot: { querySelector } as unknown as ShadowRoot,
    };

    focusWhenUpdated(dialog, 'input[value="4"]');
    await Promise.resolve();

    expect(part.focus).not.toHaveBeenCalled();

    rendered();
    await dialog.updateComplete;
    await Promise.resolve();

    expect(querySelector).toHaveBeenCalledWith('input[value="4"]');
    expect(part.focus).toHaveBeenCalledTimes(1);
  });
});
