import { isFromHelp, isHelpKey } from './help-keys';

describe('the keys of the help', () => {
  it('knows the keys of the help windows', () => {
    const field = { localName: 'input' };
    const help = { localName: 'paint-help' };
    const app = { localName: 'paint-app' };
    expect(
      isFromHelp({ composedPath: () => [field, help, app] as never }),
    ).toBe(true);
    expect(isFromHelp({ composedPath: () => [field, app] as never })).toBe(
      false,
    );
  });

  // Measured: F1 opens Help Topics, Shift+F1 does nothing in Paint.
  it.each`
    key     | shiftKey | ctrlKey  | opens
    ${'F1'} | ${false} | ${false} | ${true}
    ${'F1'} | ${true}  | ${false} | ${false}
    ${'F1'} | ${false} | ${true}  | ${false}
    ${'F2'} | ${false} | ${false} | ${false}
  `(
    'opens Help Topics for $key, Shift $shiftKey, Ctrl $ctrlKey: $opens',
    ({ key, shiftKey, ctrlKey, opens }) => {
      expect(
        isHelpKey({ key, shiftKey, ctrlKey, altKey: false, metaKey: false }),
      ).toBe(opens);
    },
  );
});
