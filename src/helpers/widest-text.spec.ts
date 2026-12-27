import { measureWidestText, type TextWidthStyle } from './widest-text';

function style(parts: Partial<TextWidthStyle> = {}): TextWidthStyle {
  return {
    fontStyle: 'italic',
    fontWeight: '700',
    fontSize: '11px',
    fontFamily: '"Some Font", sans-serif',
    letterSpacing: 'normal',
    ...parts,
  };
}

/**
 * A drawing context whose characters are 7 pixels wide, 0.5 more for each
 * "W", and which keeps what it measured.
 */
function measurer() {
  const measured: string[] = [];
  return {
    measured,
    font: '',
    measureText(text: string) {
      measured.push(text);
      const wide = [...text].filter((character) => character === 'W').length;
      return { width: text.length * 7 + wide * 0.5 } as TextMetrics;
    },
  };
}

describe('the widest of some texts', () => {
  it('is measured in the font of the given style', () => {
    const context = measurer();
    expect(measureWidestText(context, style(), ['Ab', 'Abcd', 'WW'])).toBe(28);
    expect(context.font).toBe('italic 700 11px "Some Font", sans-serif');
  });

  it('is 0 without texts', () => {
    expect(measureWidestText(measurer(), style(), [])).toBe(0);
  });

  it('is measured as a row shows the text, its spaces collapsed', () => {
    const context = measurer();
    expect(measureWidestText(context, style(), ['  a   b\n c  '])).toBe(35);
    expect(context.measured).toEqual(['a b c']);
  });

  it('adds the letter spacing for each character', () => {
    expect(
      measureWidestText(measurer(), style({ letterSpacing: '2px' }), [
        'abc',
        'Wa',
      ]),
    ).toBe(27);
  });

  it('counts half the size for each character without a canvas', () => {
    expect(measureWidestText(null, style(), ['abcd', 'ab'])).toBe(22);
    expect(
      measureWidestText(null, style({ letterSpacing: '1px' }), ['abcd']),
    ).toBe(26);
  });

  // Spaces, tabs, line feeds and carriage returns collapse; other spaces,
  // the form feed and the vertical tab stay, as a row that does not wrap
  // shows them in the browser.
  it.each`
    text                 | measured
    ${'a\t\tb'}          | ${'a b'}
    ${'a\n\rb'}          | ${'a b'}
    ${'a\fb\v'}          | ${'a\fb\v'}
    ${'a\u00a0\u00a0b'}  | ${'a\u00a0\u00a0b'}
    ${'a\u2003\u2003b'}  | ${'a\u2003\u2003b'}
    ${'a\u2009 \u2009b'} | ${'a\u2009 \u2009b'}
    ${'\u3000a\u3000'}   | ${'\u3000a\u3000'}
    ${' \u00a0a '}       | ${'\u00a0a'}
  `('measures $text as $measured', ({ text, measured }) => {
    const context = measurer();
    measureWidestText(context, style(), [text]);
    expect(context.measured).toEqual([measured]);
  });

  it('leaves a negative letter spacing out', () => {
    expect(
      measureWidestText(measurer(), style({ letterSpacing: '-2px' }), ['abc']),
    ).toBe(21);
  });
});
