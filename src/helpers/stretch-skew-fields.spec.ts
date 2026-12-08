import {
  checkStretchSkewField,
  STRETCH_SKEW_FIELDS,
  type StretchSkewFieldName,
} from './stretch-skew-fields';

function field(name: StretchSkewFieldName) {
  const found = STRETCH_SKEW_FIELDS.find(
    (candidate) => candidate.name === name,
  );
  if (!found) {
    throw new Error(`no field ${name}`);
  }
  return found;
}

test('checks the fields of Skew first, then those of Stretch, as Windows 95 does', () => {
  expect(STRETCH_SKEW_FIELDS.map(({ name }) => name)).toEqual([
    'skewHorizontal',
    'skewVertical',
    'stretchVertical',
    'stretchHorizontal',
  ]);
});

// Measured in Windows 95 Paint.
test.each<[StretchSkewFieldName, string, string | undefined]>([
  ['stretchHorizontal', '100', undefined],
  ['stretchHorizontal', '1', undefined],
  ['stretchHorizontal', '500', undefined],
  ['stretchHorizontal', '+50', undefined],
  ['stretchHorizontal', ' 50', undefined],
  ['stretchHorizontal', '50 ', undefined],
  ['stretchHorizontal', '0', 'Please enter an integer between 1 and 500.'],
  ['stretchHorizontal', '501', 'Please enter an integer between 1 and 500.'],
  ['stretchHorizontal', '-1', 'Please enter an integer between 1 and 500.'],
  ['stretchHorizontal', '-5', 'Please enter an integer between 1 and 500.'],
  [
    'stretchHorizontal',
    '12345678901',
    'Please enter an integer between 1 and 500.',
  ],
  ['stretchHorizontal', '', 'Please enter an integer.'],
  ['stretchHorizontal', 'a', 'Please enter an integer.'],
  ['stretchHorizontal', '1.5', 'Please enter an integer.'],
  ['stretchHorizontal', '50a', 'Please enter an integer.'],
  ['stretchVertical', '0', 'Please enter an integer between 1 and 500.'],
  ['stretchVertical', 'a', 'Please enter an integer.'],
  ['skewHorizontal', '0', undefined],
  ['skewHorizontal', '89', undefined],
  ['skewHorizontal', '+5', undefined],
  ['skewHorizontal', ' 5', undefined],
  ['skewHorizontal', '5 ', undefined],
  ['skewHorizontal', '-0', 'Please enter a positive integer.'],
  ['skewHorizontal', '90', 'Please enter an integer between 0 and 89.'],
  ['skewHorizontal', '95', 'Please enter an integer between 0 and 89.'],
  ['skewHorizontal', '-1', 'Please enter an integer between 0 and 89.'],
  ['skewHorizontal', '-90', 'Please enter an integer between 0 and 89.'],
  ['skewHorizontal', '', 'Please enter a positive integer.'],
  ['skewHorizontal', 'a', 'Please enter a positive integer.'],
  ['skewHorizontal', '1.5', 'Please enter a positive integer.'],
  ['skewVertical', '95', 'Please enter an integer between 0 and 89.'],
  ['skewHorizontal', 'b', 'Please enter a positive integer.'],
])('%s with "%s" brings up %p', (name, value, message) => {
  expect(checkStretchSkewField(field(name), value)).toBe(message);
});
