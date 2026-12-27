import {
  choosesListRow,
  type HelpFocusCandidate,
  holdListRowPress,
  takesHelpFocus,
} from './help-focus';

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

describe('a press on a row of a list of the help', () => {
  // Measured: the middle and the right button on the rows of the tree,
  // the Index and Topics Found chose no row. Not measured: the buttons
  // 3 and 4 (back and forward).
  it.each`
    button | chooses
    ${0}   | ${true}
    ${1}   | ${false}
    ${2}   | ${false}
    ${3}   | ${false}
    ${4}   | ${false}
  `('chooses the row with button $button: $chooses', ({ button, chooses }) => {
    expect(choosesListRow(button)).toBe(chooses);
  });

  it('keeps the browser from acting on the middle and the right button', () => {
    const preventDefault = jest.fn();
    holdListRowPress({ button: 0, preventDefault });
    expect(preventDefault).not.toHaveBeenCalled();
    holdListRowPress({ button: 1, preventDefault });
    holdListRowPress({ button: 2, preventDefault });
    expect(preventDefault).toHaveBeenCalledTimes(2);
  });
});
