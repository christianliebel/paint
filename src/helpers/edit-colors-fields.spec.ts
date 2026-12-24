import {
  FIELDS,
  getHlsFields,
  getRefusalSelection,
  getRgbFields,
  inputField,
  leaveField,
  type ColorFields,
  type FieldInput,
  type Field,
} from './edit-colors-fields';

/**
 * Types the texts into a field one after the other, as one keystroke each,
 * and returns the fields and whether the last one was refused.
 */
function type(start: ColorFields, field: Field, ...texts: string[]) {
  return texts.reduce<FieldInput>(
    ({ fields }, text) => inputField(fields, field, text),
    { fields: start },
  );
}

/**
 * Returns the six numbers that the fields show, as Hue, Sat, Lum, Red,
 * Green, Blue.
 */
function shown({ texts }: ColorFields): string {
  return [texts.h, texts.s, texts.l, texts.r, texts.g, texts.b].join(' ');
}

const white = getRgbFields({ r: 255, g: 255, b: 255 });

describe('FIELDS', () => {
  test('lists the fields in the order of Tab, as the dialog shows them', () => {
    // Measured in Windows 95 Paint: Tab goes from Hue to Sat, Lum, Red,
    // Green and Blue.
    expect(FIELDS).toEqual(['h', 's', 'l', 'r', 'g', 'b']);
  });
});

describe('getRgbFields', () => {
  test('shows the numbers of a cell', () => {
    // Measured in Windows 95 Paint: basic cell 0 showed 255,128,128 and
    // 0/240/180.
    expect(shown(getRgbFields({ r: 255, g: 128, b: 128 }))).toBe(
      '0 240 180 255 128 128',
    );
  });
});

describe('getHlsFields', () => {
  test('shows the numbers of the matrix', () => {
    // Measured in Windows 95 Paint: (300, 100) of the screen with Lum 120.
    expect(shown(getHlsFields({ h: 84, s: 204, l: 120 }))).toBe(
      '84 204 120 19 236 40',
    );
  });
});

describe('inputField', () => {
  // Measured in Windows 95 Paint, from white (160/0/240): the fields read
  // with the focus still in Red after each digit.
  test.each([
    [['1'], '120 238 120 1 255 255'],
    [['1', '12'], '120 240 126 12 255 255'],
    [['1', '12', '128'], '120 240 180 128 255 255'],
  ])('lets the others follow Red typed as %j', (texts, expected) => {
    expect(shown(type(white, 'r', ...texts).fields)).toBe(expected);
  });

  // Measured in Windows 95 Paint, from 120/240/180, 128,255,255.
  test.each([
    [['4'], '4 240 180 255 140 128'],
    [['4', '40'], '40 240 180 255 255 128'],
  ])('lets the others follow Hue typed as %j', (texts, expected) => {
    const start = type(white, 'r', '128').fields;
    expect(shown(type(start, 'h', '', ...texts).fields)).toBe(expected);
  });

  test('changes none of the others while a field is empty', () => {
    // Measured in Windows 95 Paint: Red emptied in white, Hue emptied.
    expect(shown(type(white, 'r', '').fields)).toBe('160 0 240  255 255');
    const start = type(white, 'r', '128').fields;
    expect(shown(type(start, 'h', '').fields)).toBe(' 240 180 128 255 255');
  });

  // Measured in Windows 95 Paint: the limit at the keystroke that makes a
  // number too large, and the numbers then, from 40/240/180, 255,255,128.
  test.each([
    ['r', ['2', '25', '256'], '40 240 180 255 255 128'],
    ['h', ['2', '24', '241'], '239 240 180 255 128 131'],
  ] as const)(
    'replaces %s typed as %j by its limit',
    (field, texts, expected) => {
      const start = type(white, 'r', '128').fields;
      const yellow = type(start, 'h', '40').fields;
      expect(shown(type(yellow, field, ...texts).fields)).toBe(expected);
    },
  );

  test('shows Red 25 on the way to 256', () => {
    // Measured in Windows 95 Paint: 98/240/132 after 25.
    const start = type(type(white, 'r', '128').fields, 'h', '40').fields;
    expect(shown(type(start, 'r', '2', '25').fields)).toBe(
      '98 240 132 25 255 128',
    );
  });

  // Measured in Windows 95 Paint: 240, 241 and 999 in Hue gave 239; 241 in
  // Sat and Lum 240; 256 in Red and Green, 999 in Blue 255.
  test.each([
    ['h', '240', '239'],
    ['h', '241', '239'],
    ['h', '999', '239'],
    ['s', '241', '240'],
    ['l', '241', '240'],
    ['r', '256', '255'],
    ['g', '256', '255'],
    ['b', '999', '255'],
  ] as const)('takes %s typed as %s as %s', (field, text, limit) => {
    expect(inputField(white, field, text).fields.texts[field]).toBe(limit);
  });

  test('refuses a fourth character without highlighting', () => {
    // Measured in Windows 95 Paint: 1234 typed into Red gave 123, not
    // highlighted, and 135/8/120 with 123,128,131.
    const start = getRgbFields({ r: 1, g: 128, b: 131 });
    const { fields, refused } = type(start, 'r', '12', '123', '1234');

    expect(shown(fields)).toBe('135 8 120 123 128 131');
    expect(refused).toBe('too-long');
    expect(getRefusalSelection(refused, 3)).toEqual([3, 3]);
  });

  // Measured in Windows 95 Paint: a and a minus sign after Red 1 were
  // refused, Red stayed 1, its text highlighted.
  // '123a' (a letter as the fourth character) is Not measured.
  test.each(['1a', '1-', '-1', '123a (Not measured)'])(
    'refuses %s',
    (label) => {
      const text = label.split(' ')[0];
      const start = getRgbFields({ r: 1, g: 128, b: 131 });
      const { fields, refused } = inputField(start, 'r', text);

      expect(refused).toBe('not-a-digit');
      expect(getRefusalSelection(refused, 1)).toEqual([0, 1]);
      expect(fields).toBe(start);
      expect(shown(fields)).toBe('121 236 62 1 128 131');
    },
  );

  test('lets the others follow Lum', () => {
    // Measured in Windows 95 Paint: 241 typed into Lum after 239/240/0 gave
    // 240 and 255,255,255.
    const start = getHlsFields({ h: 239, s: 240, l: 0 });
    const { fields, refused } = inputField(start, 'l', '241');

    expect(shown(fields)).toBe('239 240 240 255 255 255');
    expect(getRefusalSelection(refused, 3)).toBeUndefined();
  });

  test('keeps a typed text as typed (Not measured with a leading zero)', () => {
    expect(inputField(white, 'g', '007').fields.texts.g).toBe('007');
  });
});

describe('leaveField', () => {
  test('shows the number of before in an emptied field', () => {
    // Measured in Windows 95 Paint: Green emptied, Tab: 128.
    const start = getRgbFields({ r: 1, g: 128, b: 131 });
    const emptied = inputField(start, 'g', '').fields;

    expect(leaveField(emptied, 'g').texts.g).toBe('128');
    expect(leaveField(inputField(start, 'h', '').fields, 'h').texts.h).toBe(
      '121',
    );
  });

  test('changes nothing in a field with a number', () => {
    expect(leaveField(white, 'r')).toBe(white);
  });
});
