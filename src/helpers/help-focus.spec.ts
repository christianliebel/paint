import { type HelpFocusCandidate, takesHelpFocus } from './help-focus';

function part(
  localName: string,
  tabIndex = -1,
  attributes: string[] = [],
): HelpFocusCandidate {
  return {
    localName,
    tabIndex,
    hasAttribute: (name) => attributes.includes(name),
  };
}

describe('a press in a window of the help', () => {
  const window = part('paint-window');
  const page = part('paint-app', 0);

  it('gives the focus to a field, a push button or a stop', () => {
    expect(takesHelpFocus([part('input', 0), window, page], window)).toBe(true);
    expect(
      takesHelpFocus([part('span'), part('paint-button'), window], window),
    ).toBe(true);
    expect(takesHelpFocus([part('div'), part('div', 0), window], window)).toBe(
      true,
    );
  });

  // The title bar and the face take no focus; what lies outside of the
  // window does not count.
  it('gives none on the title bar, the face or a grey part', () => {
    expect(takesHelpFocus([part('div'), window, page], window)).toBe(false);
    expect(takesHelpFocus([part('button'), window], window)).toBe(false);
    expect(
      takesHelpFocus(
        [part('paint-button', 0, ['aria-disabled']), window],
        window,
      ),
    ).toBe(false);
    expect(
      takesHelpFocus([{ localName: 'input', disabled: true }, window], window),
    ).toBe(false);
    expect(takesHelpFocus([{}, part('div')], window)).toBe(false);
  });

  // A field takes the focus whatever its tab index says.
  it('gives it to a field without a stop', () => {
    expect(takesHelpFocus([part('input'), window], window)).toBe(true);
    expect(takesHelpFocus([{ localName: 'input' }, window], window)).toBe(true);
  });

  it('looks at the whole path without the window in it', () => {
    expect(takesHelpFocus([part('div'), part('paint-button')], window)).toBe(
      true,
    );
    expect(takesHelpFocus([part('div'), part('span')], window)).toBe(false);
  });
});
