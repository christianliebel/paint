import {
  getKeyMenuPlace,
  getMoveCursor,
  getMoveStep,
  getSizeCursor,
  getSizeStep,
  getTitleMenuEntries,
  getWaitingKeyStep,
  isTitleMenuKey,
  leavesMenuWaiting,
  type MoveState,
  type SizeState,
  startMove,
  startSize,
  type TitleModeInput,
} from './title-menu';

const page = { width: 800, height: 600 };
const key = (name: string): TitleModeInput => ({ type: 'key', key: name });
const to = (x: number, y: number): TitleModeInput => ({
  type: 'move',
  point: { x, y },
});

/**
 * Feeds the inputs one after the other into a step function.
 */
function run<S, T extends { state: S; end?: string }>(
  step: (state: S, input: TitleModeInput) => T,
  start: S,
  inputs: TitleModeInput[],
): { state: S; end?: string } {
  let result: { state: S; end?: string } = { state: start };
  for (const input of inputs) {
    result = step(result.state, input);
  }
  return result;
}

const move = (inputs: TitleModeInput[], hold = { x: 328, y: 135 }) =>
  run(
    (state: MoveState, input) => getMoveStep(state, input, page),
    startMove(hold),
    inputs,
  );
const size = (inputs: TitleModeInput[]) =>
  run(getSizeStep, startSize(), inputs);

describe('getTitleMenuEntries', () => {
  // Measured in Windows 95 Paint: the menu of a tool window, of a dialog,
  // and of the range message of Stretch and Skew, whose close button is grey.
  test.each`
    case                  | hasSize  | canClose | captions
    ${'tool windows'}     | ${true}  | ${true}  | ${'Move Size Close'}
    ${'dialogs'}          | ${false} | ${true}  | ${'Move Close'}
    ${'a grey close box'} | ${false} | ${false} | ${'Move'}
  `(
    '$case',
    ({
      hasSize,
      canClose,
      captions,
    }: {
      hasSize: boolean;
      canClose: boolean;
      captions: string;
    }) => {
      expect(
        getTitleMenuEntries(hasSize, canClose)
          .map(({ caption }) => caption)
          .join(' '),
      ).toBe(captions);
    },
  );

  test('M, S and C underlined, Close in bold with Alt+F4', () => {
    expect(getTitleMenuEntries(true, true)).toEqual([
      { command: 'move', caption: 'Move', mnemonic: 'M' },
      { command: 'size', caption: 'Size', mnemonic: 'S' },
      {
        command: 'close',
        caption: 'Close',
        mnemonic: 'C',
        shortcut: 'Alt+F4',
        isDefault: true,
      },
    ]);
  });
});

describe('getKeyMenuPlace', () => {
  // Measured in Windows 95 Paint: the message box's title bar, columns 270
  // to 529, rows 230 to 247.
  test('below the left end of the title bar', () => {
    expect(getKeyMenuPlace({ x: 270, y: 230, width: 260, height: 18 })).toEqual(
      { x: 270, y: 248 },
    );
  });
});

describe('isTitleMenuKey', () => {
  const event = (
    code: string,
    altKey: boolean,
    ctrlKey = false,
    metaKey = false,
  ) => ({ code, altKey, ctrlKey, metaKey });

  test.each`
    case                                 | input                                | opens
    ${'Alt+Space'}                       | ${event('Space', true)}              | ${true}
    ${'Space alone'}                     | ${event('Space', false)}             | ${false}
    ${'Alt+Minus'}                       | ${event('Minus', true)}              | ${false}
    ${'Not measured: Ctrl+Alt+Space'}    | ${event('Space', true, true)}        | ${false}
    ${'Not measured: Alt+Command+Space'} | ${event('Space', true, false, true)} | ${false}
    ${'Not measured: Ctrl+Space'}        | ${event('Space', false, true)}       | ${false}
  `('$case', ({ input, opens }: { input: KeyboardEvent; opens: boolean }) => {
    expect(isTitleMenuKey(input)).toBe(opens);
  });
});

describe('leavesMenuWaiting', () => {
  // Measured in Windows 95 Paint, in the dialogs and in two message boxes
  // (the question to save, the range message of Stretch and Skew).
  test.each`
    case                                       | opener       | closedBy    | waits
    ${'Alt+Space, then Esc: one more Esc'}     | ${'key'}     | ${'Escape'} | ${true}
    ${'the right button, then Esc: none'}      | ${'pointer'} | ${'Escape'} | ${false}
    ${'Alt+Space, then an entry chosen: none'} | ${'key'}     | ${'m'}      | ${false}
  `(
    '$case',
    ({
      opener,
      closedBy,
      waits,
    }: {
      opener: 'key' | 'pointer';
      closedBy: string;
      waits: boolean;
    }) => {
      expect(leavesMenuWaiting(opener, closedBy)).toBe(waits);
    },
  );
});

describe('getWaitingKeyStep', () => {
  // Measured in Windows 95 Paint, in Image > Attributes; other keys: not
  // measured.
  test.each`
    case                        | input           | step
    ${'Enter opens it again'}   | ${'Enter'}      | ${'reopen'}
    ${'Down opens it again'}    | ${'ArrowDown'}  | ${'reopen'}
    ${'Up opens it again'}      | ${'ArrowUp'}    | ${'reopen'}
    ${'Esc ends it'}            | ${'Escape'}     | ${'end'}
    ${'Tab ends it'}            | ${'Tab'}        | ${'end'}
    ${'Shift leaves it'}        | ${'Shift'}      | ${'wait'}
    ${'Ctrl leaves it'}         | ${'Control'}    | ${'wait'}
    ${'the letter M ends it'}   | ${'m'}          | ${'end'}
    ${'the letter X ends it'}   | ${'x'}          | ${'end'}
    ${'F2 leaves it'}           | ${'F2'}         | ${'wait'}
    ${'Right leaves it'}        | ${'ArrowRight'} | ${'wait'}
    ${'Not measured: a letter'} | ${'w'}          | ${'end'}
    ${'Not measured: Left'}     | ${'ArrowLeft'}  | ${'end'}
  `('$case', ({ input, step }: { input: string; step: string }) => {
    expect(getWaitingKeyStep(input)).toBe(step);
  });
});

describe('getMoveStep', () => {
  // Not measured, the application's own rule: on a page that embeds the
  // application, the point that holds the window stops at the edge of the
  // application's part of the view, here 600 by 500 pixels at (150, 94),
  // moved by the arrow keys and by the mouse after an arrow key.
  test.each(['arrow keys', 'mouse'])(
    'the holding point stops at the edge of a room by "%s"',
    (way) => {
      const room = { x: 150, y: 94, width: 600, height: 500 };
      const inputs =
        way === 'mouse'
          ? [key('ArrowRight'), to(500, 500), to(100, 0)]
          : [key('ArrowLeft'), key('ArrowLeft'), key('ArrowUp')];
      const { state } = run(
        (current: MoveState, input) => getMoveStep(current, input, room),
        startMove({ x: 160, y: 100 }),
        inputs,
      );
      expect(state.hold).toEqual({ x: 150, y: 94 });
    },
  );

  // Measured in Windows 95 Paint: the Tools window held at the middle of
  // its title bar, (328, 135).
  test('each arrow key moves the window by 9 pixels', () => {
    expect(
      move([key('ArrowRight'), key('ArrowRight'), key('ArrowDown')]).state.hold,
    ).toEqual({ x: 346, y: 144 });
  });

  test('Enter keeps the new place', () => {
    const { state, end } = move([
      key('ArrowRight'),
      key('ArrowRight'),
      key('Enter'),
    ]);
    expect([state.hold, end]).toEqual([{ x: 346, y: 135 }, 'keep']);
  });

  test('Esc puts it back', () => {
    expect(move([key('ArrowRight'), key('Escape')]).end).toBe('restore');
  });

  test('the mouse moves nothing before an arrow key', () => {
    const { state } = move([to(500, 300), to(540, 320)]);
    expect([state.hold, getMoveCursor(state)]).toEqual([
      { x: 328, y: 135 },
      'move',
    ]);
  });

  test('after an arrow key the window follows the mouse', () => {
    // The message box: Right, then the mouse 20 pixels to the right.
    const { state } = move(
      [to(440, 259), key('ArrowRight'), to(444, 259), to(460, 259)],
      { x: 400, y: 239 },
    );
    expect([state.hold, getMoveCursor(state)]).toEqual([
      { x: 429, y: 239 },
      'default',
    ]);
  });

  test('a click ends it', () => {
    expect(move([to(500, 300), { type: 'press' }]).end).toBe('keep');
  });

  test('other keys do nothing (not measured)', () => {
    const { state, end } = move([key('a'), key('Tab')]);
    expect([state.hold, end]).toEqual([{ x: 328, y: 135 }, undefined]);
  });

  // The application's own rule: the point that holds the window stops at
  // the page's edge.
  test('the window stays within reach', () => {
    const inputs = Array.from({ length: 60 }, () => key('ArrowLeft'));
    expect(move(inputs).state.hold).toEqual({ x: 0, y: 135 });
  });

  test('also when it follows the mouse', () => {
    const { state } = move([to(10, 10), key('ArrowUp'), to(10, -400)]);
    expect(state.hold).toEqual({ x: 328, y: 0 });
  });
});

describe('getSizeStep', () => {
  // Measured in Windows 95 Paint, on the thumbnail.
  test('S alone changes nothing', () => {
    const { state } = size([]);
    expect([state.by, getSizeCursor(state)]).toEqual([
      { x: 0, y: 0 },
      'default',
    ]);
  });

  test('the first Right chooses the right side', () => {
    const { state } = size([key('ArrowRight')]);
    expect([state.by, getSizeCursor(state)]).toEqual([
      { x: 0, y: 0 },
      'ew-resize',
    ]);
  });

  test('the second Right moves it by 9 pixels', () => {
    expect(size([key('ArrowRight'), key('ArrowRight')]).state.by).toEqual({
      x: 9,
      y: 0,
    });
  });

  test('Down then chooses the bottom side as well', () => {
    const { state } = size([
      key('ArrowRight'),
      key('ArrowRight'),
      key('ArrowDown'),
    ]);
    expect([state.handle, state.by, getSizeCursor(state)]).toEqual([
      { horizontal: 'right', vertical: 'bottom' },
      { x: 9, y: 0 },
      'nwse-resize',
    ]);
  });

  test('the mouse before an arrow key moves nothing', () => {
    const { state } = size([to(58, 54), to(78, 54)]);
    expect([state.by, getSizeCursor(state)]).toEqual([{ x: 0, y: 0 }, 'move']);
  });

  test('the mouse moves the chosen side only', () => {
    const { state } = size([
      to(58, 54),
      key('ArrowRight'),
      to(78, 54),
      to(78, 69),
    ]);
    expect(state.by).toEqual({ x: 20, y: 0 });
  });

  test.each`
    case                  | last        | end
    ${'Esc puts it back'} | ${'Escape'} | ${'restore'}
    ${'Enter keeps it'}   | ${'Enter'}  | ${'keep'}
  `('$case', ({ last, end }: { last: string; end: string }) => {
    expect(size([key('ArrowRight'), key('ArrowRight'), key(last)]).end).toBe(
      end,
    );
  });

  test('a click ends it', () => {
    expect(size([{ type: 'press' }]).end).toBe('keep');
  });

  // Not measured: Left and Up as the first keys, a second Up.
  test('Left and Up choose the left and the top side', () => {
    const { state } = size([key('ArrowLeft'), key('ArrowUp'), key('ArrowUp')]);
    expect([state.handle, state.by]).toEqual([
      { horizontal: 'left', vertical: 'top' },
      { x: 0, y: -9 },
    ]);
  });

  // Not measured: Left after the right side was chosen, Down as the first
  // key.
  test('Left moves the right side back', () => {
    expect(
      size([
        key('ArrowRight'),
        key('ArrowRight'),
        key('ArrowLeft'),
        key('ArrowLeft'),
      ]).state.by,
    ).toEqual({ x: -9, y: 0 });
  });

  test('Down first chooses the bottom side only', () => {
    const { state } = size([key('ArrowDown'), key('ArrowDown')]);
    expect([state.handle, state.by, getSizeCursor(state)]).toEqual([
      { horizontal: 'middle', vertical: 'bottom' },
      { x: 0, y: 9 },
      'ns-resize',
    ]);
  });

  test('other keys do nothing', () => {
    const state: SizeState = size([key('a')]).state;
    expect(state).toEqual(startSize());
  });
});
