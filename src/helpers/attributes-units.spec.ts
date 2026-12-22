import { createStorage, createThrowingStorage } from '../testing/storage';
import {
  ATTRIBUTES_UNIT_KEY,
  changeUnit,
  changeUnitUnread,
  countTooLongMessages,
  editField,
  findTooLongField,
  findTooLongForUnit,
  forgetTyping,
  formatSide,
  getStoredAttributesUnit,
  readFields,
  readSide,
  showDefaultSize,
  showSize,
  storeAttributesUnit,
  type AttributesUnit,
  type Side,
  type SizeFields,
} from './attributes-units';
import type { Size } from '../models/size';
import { MAX_CANVAS_SIDE } from './canvas-size';

const SIZE_1024 = { width: 1024, height: 768 };
const SIZE_500 = { width: 500, height: 400 };
const SCREEN = { width: 800, height: 600 };

/**
 * Returns the cases of a table: for a unit and a side, pairs of a text and
 * a number of pixels, written as "text=pixels" and parted by ";".
 */
function cases(
  table: [AttributesUnit, Side, string][],
): [AttributesUnit, Side, string, number][] {
  return table.flatMap(([unit, side, pairs]) =>
    pairs.split(';').map((pair): [AttributesUnit, Side, string, number] => {
      const index = pair.lastIndexOf('=');
      return [unit, side, pair.slice(0, index), Number(pair.slice(index + 1))];
    }),
  );
}

describe('formatSide', () => {
  // Measured in Windows 95 Paint: the pixels of a side, and what the field
  // showed in Inches and in Cm.
  test.each(
    cases([
      [
        'inches',
        'width',
        '10.67=1024;3.13=300;1.9=105;2.50=240;0.1=1;3.65=350;6.67=640;' +
          '0.33=32;5.21=500;8.33=800',
      ],
      [
        'inches',
        'height',
        '8=768;1.5=101;2.8=200;2.60=250;5=480;4.17=400;6.25=600',
      ],
      [
        'cm',
        'width',
        '10=379;27.2=1024;26.39=1000;2.53=96;10.5=381;16.89=640;0.84=32;' +
          '13.19=500;5.7=192;21.11=800',
      ],
      [
        'cm',
        'height',
        '10=380;20.21=768;26.95=1024;1.5=40;12.63=480;0.84=32;10.53=400;' +
          '7.58=288;15.79=600',
      ],
      ['pels', 'width', '1024=1024'],
      ['pels', 'height', '768=768'],
    ]),
  )('shows in %s the %s %p for %d pixels', (unit, side, text, px) => {
    expect(formatSide(px, unit, side)).toBe(text);
  });

  // Measured in Windows 95 Paint: "-5" and "-100" typed as the width in
  // Pels, then Inches, Cm and Pels chosen.
  test.each(
    cases([
      ['inches', 'width', '0.-4=-5;-1.-3=-100'],
      ['cm', 'width', '0.-12=-5;-2.-63=-100'],
      ['pels', 'width', '-5=-5;-100=-100'],
    ]),
  )('shows in %s the %s %p for %d pixels', (unit, side, text, px) => {
    expect(formatSide(px, unit, side)).toBe(text);
  });
});

describe('readSide', () => {
  // Measured in Windows 95 Paint: the text typed into a field, and the
  // pixels of the picture after OK.
  test.each(
    cases([
      [
        'inches',
        'width',
        '2.5=196;1.50=144;1.075=102;1.123=107;1.005=96;1.01=96;1.9=104;' +
          '2=192;1.5a=100;1,5=96;+1.5=100; 1.5=100;1.=96;1.a5=96;1e2=96;' +
          '-0.5=4;1.5.7=100;1.-5=91',
      ],
      [
        'inches',
        'height',
        '1.5=100;1.7=102;1.700=163;.5=4;0.994=95;1.02=97;3=288',
      ],
      ['cm', 'width', '1.33=50;2.65=100;1.32=50;10=379;2.5a=77'],
      ['cm', 'height', '1.33=50;2.65=100;1.31=49;10=380;1,5=38'],
      ['pels', 'width', '1=1;1.5=1;0050=50;+50=50;50a=50'],
      ['pels', 'height', '4000=4000'],
    ]),
  )('reads in %s the %s %p as %d pixels', (unit, side, text, px) => {
    expect(readSide(text, unit, side)).toBe(px);
  });

  // Measured in Windows 95 Paint: these brought the message about a size
  // that is not greater than one pixel.
  test.each([
    ['0', 'pels'],
    ['', 'pels'],
    ['a', 'pels'],
    ['-5', 'pels'],
    ['0.01', 'inches'],
    ['-1', 'inches'],
  ] as const)('reads %p in %s as no size', (text, unit) => {
    expect(readSide(text, unit, 'width')).toBeLessThan(1);
  });

  // Not measured: the first size Windows 95 Paint refuses as too large.
  it('reads a very large number as a size larger than any picture', () => {
    expect(
      readSide('99999999999999999999999', 'inches', 'width'),
    ).toBeGreaterThan(MAX_CANVAS_SIDE);
  });
});

/**
 * Returns the texts of the fields and the size they stand for.
 */
function describeFields(fields: SizeFields): [string, string, Size] {
  return [fields.width, fields.height, readFields(fields)];
}

describe('the fields of Image > Attributes', () => {
  // Measured in Windows 95 Paint: the dialog opened on a picture of
  // 1024 by 768 pixels.
  it('shows the size of the picture in the unit', () => {
    expect(describeFields(showSize(SIZE_1024, 'cm'))).toEqual([
      '27.2',
      '20.21',
      SIZE_1024,
    ]);
  });

  // Measured in Windows 95 Paint: 105 by 101 pixels shown in Inches, and
  // 1024 by 768 pixels shown in Cm, kept their size with OK.
  test.each([
    [{ width: 105, height: 101 }, 'inches'],
    [SIZE_1024, 'cm'],
  ] as const)('keeps %p in %s while no field is typed into', (size, unit) => {
    expect(readFields(showSize(size, unit))).toEqual(size);
  });

  // Measured in Windows 95 Paint: 105 by 101 pixels in Inches, the height
  // retyped as "1.5", gave 104 by 100 with OK.
  it('reads both fields from their text once one is typed into', () => {
    const fields = editField(
      showSize({ width: 105, height: 101 }, 'inches'),
      'height',
      '1.5',
    );

    expect(readFields(fields)).toEqual({ width: 104, height: 100 });
  });

  // Measured in Windows 95 Paint: sizes shown in Inches, then in Cm, then
  // in Pels again.
  test.each([
    [381, 382],
    [105, 106],
  ])(
    'converts %d by %d exactly while no field is typed into',
    (width, height) => {
      const fields = changeUnit(
        changeUnit(showSize({ width, height }, 'inches'), 'cm'),
        'pels',
      );

      expect(describeFields(fields)).toEqual([
        `${width}`,
        `${height}`,
        { width, height },
      ]);
    },
  );

  // Measured in Windows 95 Paint: 1024 by 768 pixels shown in Cm, the width
  // retyped as "10", showed 379 by 767 in Pels.
  it('reads both fields when the unit changes after one was typed into', () => {
    const fields = editField(showSize(SIZE_1024, 'cm'), 'width', '10');

    expect(describeFields(changeUnit(fields, 'pels'))).toEqual([
      '379',
      '767',
      { width: 379, height: 767 },
    ]);
  });

  // Measured in Windows 95 Paint: 500 by 400 typed in Pels, then Inches, Cm
  // and Pels chosen one after the other.
  it('converts typed numbers once and then exactly', () => {
    const typed = editField(
      editField(showSize({ width: 300, height: 200 }, 'pels'), 'width', '500'),
      'height',
      '400',
    );
    const inches = changeUnit(typed, 'inches');
    const cm = changeUnit(inches, 'cm');
    const pels = changeUnit(cm, 'pels');

    expect([inches, cm, pels].map(describeFields)).toEqual([
      ['5.21', '4.17', SIZE_500],
      ['13.19', '10.53', SIZE_500],
      ['500', '400', SIZE_500],
    ]);
  });

  // Measured in Windows 95 Paint: "2" by "3" typed in Inches showed 192 by
  // 288 in Pels and "5.7" by "7.58" in Cm.
  it('converts sizes typed in Inches', () => {
    const typed = editField(
      editField(showSize(SIZE_1024, 'inches'), 'width', '2'),
      'height',
      '3',
    );
    const pels = changeUnit(typed, 'pels');

    expect([pels, changeUnit(pels, 'cm')].map(describeFields)).toEqual([
      ['192', '288', { width: 192, height: 288 }],
      ['5.7', '7.58', { width: 192, height: 288 }],
    ]);
  });

  // Measured in Windows 95 Paint: 1024 by 768 typed in Pels, Cm chosen and
  // OK kept 1024 by 768.
  it('does not count the change of the unit as typing', () => {
    const typed = editField(
      editField(showSize(SIZE_1024, 'pels'), 'width', '1024'),
      'height',
      '768',
    );

    expect(readFields(changeUnit(typed, 'cm'))).toEqual(SIZE_1024);
  });

  // Measured in Windows 95 Paint: 105 by 101 pixels in Inches, the height
  // retyped as "1.5", Inches chosen again: the texts stayed, OK gave 104 by
  // 100; "0050" typed in Pels stayed "0050" with Pels chosen again.
  test.each([
    ['inches', { width: 105, height: 101 }, 'height', '1.5', ['1.9', '1.5']],
    ['pels', { width: 300, height: 200 }, 'width', '0050', ['0050', '200']],
  ] as const)(
    'changes nothing if %s is chosen again',
    (unit, size, side, text, texts) => {
      const fields = editField(showSize(size, unit), side, text);

      expect(changeUnit(fields, unit)).toBe(fields);
      expect([fields.width, fields.height]).toEqual(texts);
    },
  );

  it('reads the text at OK after the unit was chosen again', () => {
    const fields = editField(
      showSize({ width: 105, height: 101 }, 'inches'),
      'height',
      '1.5',
    );

    expect(readFields(changeUnit(fields, 'inches'))).toEqual({
      width: 104,
      height: 100,
    });
  });

  // Measured in Windows 95 Paint: "a" typed as the width in Pels showed "0"
  // in Inches and 0 in Pels.
  it('converts a text that is no number as 0', () => {
    const fields = editField(
      showSize({ width: 300, height: 200 }, 'pels'),
      'width',
      'a',
    );
    const inches = changeUnit(fields, 'inches');

    expect([inches, changeUnit(inches, 'pels')].map(describeFields)).toEqual([
      ['0', '2.8', { width: 0, height: 200 }],
      ['0', '200', { width: 0, height: 200 }],
    ]);
  });

  // Measured in Windows 95 Paint: Default with Inches chosen showed "8.33"
  // by "6.25" for the screen of 800 by 600 pixels; Pels and OK gave 800 by
  // 600 (the text would give 799 pixels).
  it('stands for the screen exactly after Default', () => {
    const fields = showDefaultSize(showSize(SIZE_500, 'inches'), SCREEN);

    expect(describeFields(fields)).toEqual(['8.33', '6.25', SCREEN]);
    expect(describeFields(changeUnit(fields, 'pels'))).toEqual([
      '800',
      '600',
      SCREEN,
    ]);
  });

  // Measured in Windows 95 Paint: "1" typed as the width in Inches, then
  // Default, then OK gave 799 by 600.
  it('reads the text after Default if a field was typed into before', () => {
    const typed = editField(showSize(SIZE_500, 'inches'), 'width', '1');

    expect(describeFields(showDefaultSize(typed, SCREEN))).toEqual([
      '8.33',
      '6.25',
      { width: 799, height: 600 },
    ]);
  });
});

describe('a unit change after the message about five characters', () => {
  /**
   * Returns the fields of a picture of the given size after a text was
   * typed as the width.
   */
  const typeWidth = (fields: SizeFields, text: string) =>
    editField(fields, 'width', text);

  // Measured in Windows 95 Paint: "000300" or "123456" typed as the width,
  // then another unit, the message, and both fields showed the size before
  // in the new unit; the typed text was not read.
  test.each([
    [SIZE_1024, '000300', 'inches', ['10.67', '8']],
    [SIZE_1024, '123456', 'cm', ['27.2', '20.21']],
    [{ width: 300, height: 200 }, '000300', 'inches', ['3.13', '2.8']],
    [{ width: 300, height: 200 }, '123456', 'inches', ['3.13', '2.8']],
    [SIZE_500, '000300', 'inches', ['5.21', '4.17']],
    [SIZE_500, '123456', 'inches', ['5.21', '4.17']],
  ] as const)(
    'shows %p in %s for "%s" typed (%#)',
    (size, text, unit, texts) => {
      const fields = changeUnitUnread(
        typeWidth(showSize(size, 'pels'), text),
        unit,
      );

      expect(describeFields(fields)).toEqual([...texts, size]);
      expect(fields.unit).toBe(unit);
      // No second message comes.
      expect(fields.edited).toBe(false);
    },
  );

  // Measured in Windows 95 Paint, on 300 by 200: "0000200" as the height.
  it('shows the size before for a height that is too long', () => {
    const fields = editField(
      showSize({ width: 300, height: 200 }, 'pels'),
      'height',
      '0000200',
    );

    expect(describeFields(changeUnitUnread(fields, 'inches'))).toEqual([
      '3.13',
      '2.8',
      { width: 300, height: 200 },
    ]);
  });

  // Measured in Windows 95 Paint, on 1024 by 768: "500" typed and Alt+I
  // showed "5.21" by "8"; then "000300" typed and Alt+M showed "13.19" by
  // "20.21", the 500 by 768 that the good change had read.
  it('shows the size that the last unit change read', () => {
    const inches = changeUnit(
      typeWidth(showSize(SIZE_1024, 'pels'), '500'),
      'inches',
    );
    const cm = changeUnitUnread(typeWidth(inches, '000300'), 'cm');

    expect([inches, cm].map(describeFields)).toEqual([
      ['5.21', '8', { width: 500, height: 768 }],
      ['13.19', '20.21', { width: 500, height: 768 }],
    ]);
  });

  // Measured in Windows 95 Paint, on 1024 by 768: Default, then "000300"
  // typed and Alt+I showed "8.33" by "6.25".
  it('shows the size that Default put in', () => {
    const fields = typeWidth(
      showDefaultSize(showSize(SIZE_1024, 'pels'), SCREEN),
      '000300',
    );

    expect(describeFields(changeUnitUnread(fields, 'inches'))).toEqual([
      '8.33',
      '6.25',
      SCREEN,
    ]);
  });

  // Measured in Windows 95 Paint: the unit that is chosen, chosen again
  // (Alt+P, a click on Pels, the arrows at Pels, with the width "0050"),
  // left the texts as they were. Not measured: the same with a text of more
  // than five characters, which brings no message here.
  it('brings no message for the unit that is chosen', () => {
    const typed = typeWidth(showSize(SIZE_1024, 'pels'), '000300');

    expect([
      findTooLongForUnit(typed, 'pels'),
      findTooLongForUnit(typed, 'cm'),
    ]).toEqual([undefined, 'width']);
  });

  // Measured in Windows 95 Paint, on 1024 by 768: OK refused for "000300",
  // then "000300" typed again and Alt+I brought the message again and then
  // "10.67" by "8".
  it('counts a text typed again after a refused OK', () => {
    const refused = forgetTyping(
      typeWidth(showSize(SIZE_1024, 'pels'), '000300'),
    );
    const typed = typeWidth(refused, '000300');

    expect(
      [refused, typed].map((fields) => findTooLongForUnit(fields, 'inches')),
    ).toEqual([undefined, 'width']);
    expect(describeFields(changeUnitUnread(typed, 'inches'))).toEqual([
      '10.67',
      '8',
      SIZE_1024,
    ]);
  });
});

describe('the length of the fields', () => {
  // Measured in Windows 95 Paint: the texts confirmed with OK, the field
  // that had the focus after the message, and how often it showed.
  test.each([
    ['000300', '200', 'pels', 'width', 2],
    ['300', '0000200', 'pels', 'height', 2],
    ['000300', '0000200', 'pels', 'width', 2],
    ['3.1250', '2.8', 'inches', 'width', 2],
    ['003.13', '2.8', 'inches', 'width', 2],
    ['0000000300', '200', 'pels', 'width', 2],
  ] as const)(
    'finds %p by %p in %s too long in the %s, %d times',
    (width, height, unit, side, count) => {
      const shown = showSize({ width: 300, height: 200 }, unit);
      const fields = editField(
        editField(shown, 'width', width),
        'height',
        height,
      );

      expect([findTooLongField(fields), countTooLongMessages(fields)]).toEqual([
        side,
        count,
      ]);
    },
  );

  // Measured in Windows 95 Paint: "00300" by "0200" was taken.
  it('takes five characters', () => {
    const shown = showSize({ width: 300, height: 200 }, 'pels');
    const fields = editField(
      editField(shown, 'width', '00300'),
      'height',
      '0200',
    );

    expect(findTooLongField(fields)).toBeUndefined();
  });

  // Measured in Windows 95 Paint: 4000 by 4000 pixels in Cm, nothing typed,
  // OK brought the message once.
  it('counts a text that was not typed once', () => {
    const fields = showSize({ width: 4000, height: 4000 }, 'cm');

    expect([
      fields.width,
      findTooLongField(fields),
      countTooLongMessages(fields),
    ]).toEqual(['105.54', 'width', 1]);
  });
});

// Measured in Windows 95 Paint: 1024 by 768 pixels, "000300" typed as the
// width, OK refused twice; OK again brought the message once, and Inches
// showed "10.67" by "8", converted from the size of the picture.
describe('forgetTyping', () => {
  it('keeps the texts but no longer counts them as typed', () => {
    const typed = editField(showSize(SIZE_1024, 'pels'), 'width', '000300');
    const refused = forgetTyping(typed);

    expect([refused.width, countTooLongMessages(refused)]).toEqual([
      '000300',
      1,
    ]);
    expect(describeFields(changeUnit(refused, 'inches'))).toEqual([
      '10.67',
      '8',
      SIZE_1024,
    ]);
  });
});

describe('getStoredAttributesUnit', () => {
  test.each(['inches', 'cm', 'pels'])('returns the unit %p', (unit) => {
    const storage = createStorage({ [ATTRIBUTES_UNIT_KEY]: unit });

    expect(getStoredAttributesUnit(storage)).toBe(unit);
  });

  test.each([
    ['nothing', createStorage()],
    ['something else', createStorage({ [ATTRIBUTES_UNIT_KEY]: 'feet' })],
    ['a storage that throws', createThrowingStorage()],
    ['no storage', null],
  ])('returns Pels for %s', (_, storage) => {
    expect(getStoredAttributesUnit(storage)).toBe('pels');
  });
});

describe('storeAttributesUnit', () => {
  it('remembers the unit for the next visit', () => {
    const storage = createStorage();

    storeAttributesUnit('cm', storage);

    expect(getStoredAttributesUnit(storage)).toBe('cm');
  });

  it('does nothing if the storage throws', () => {
    expect(() =>
      storeAttributesUnit('cm', createThrowingStorage()),
    ).not.toThrow();
  });
});
