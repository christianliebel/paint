import {
  getActiveToolWindow,
  isPaintActive,
  onActivity,
  setToolWindowActive,
  type ToolWindow,
} from './active-window';

describe('isPaintActive', () => {
  // Measured in Windows 95 Paint, by the titles of the floating Tools and
  // Colors windows.
  test.each`
    case                             | dialogs | tool           | active
    ${'nothing in front'}            | ${0}    | ${undefined}   | ${true}
    ${'Image > Attributes open'}     | ${1}    | ${undefined}   | ${false}
    ${'a message box open'}          | ${1}    | ${undefined}   | ${false}
    ${'the thumbnail active'}        | ${0}    | ${'thumbnail'} | ${false}
    ${'the Fonts window active'}     | ${0}    | ${'fonts'}     | ${false}
    ${'a dialog with the thumbnail'} | ${1}    | ${'thumbnail'} | ${false}
  `(
    '$case',
    ({
      dialogs,
      tool,
      active,
    }: {
      dialogs: number;
      tool: ToolWindow | undefined;
      active: boolean;
    }) => {
      expect(isPaintActive(dialogs, tool)).toBe(active);
    },
  );
});

describe('setToolWindowActive', () => {
  test('tells of a change once', () => {
    const calls: (ToolWindow | undefined)[] = [];
    const stop = onActivity(() => calls.push(getActiveToolWindow()));
    setToolWindowActive('thumbnail', true);
    setToolWindowActive('thumbnail', true);
    // A click into the box for the text: the Fonts window was not active.
    setToolWindowActive('fonts', false);
    setToolWindowActive('fonts', true);
    setToolWindowActive('thumbnail', false);
    setToolWindowActive('fonts', false);
    stop();
    setToolWindowActive('fonts', true);
    setToolWindowActive('fonts', false);
    expect(calls).toEqual(['thumbnail', 'fonts', undefined]);
  });
});
