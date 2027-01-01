import { getPngFileName, isPngFileName } from './png-file-name';

describe('isPngFileName', () => {
  test.each(['image.png', 'IMAGE.PNG', 'my.holiday.png'])(
    'accepts %s',
    (fileName) => {
      expect(isPngFileName(fileName)).toBe(true);
    },
  );

  test.each(['photo.jpg', 'logo.svg', 'untitled', 'png', 'image.png.jpg'])(
    'rejects %s',
    (fileName) => {
      expect(isPngFileName(fileName)).toBe(false);
    },
  );
});

describe('getPngFileName', () => {
  test('keeps a PNG file name', () => {
    expect(getPngFileName('image.png')).toBe('image.png');
    expect(getPngFileName('IMAGE.PNG')).toBe('IMAGE.PNG');
  });

  test('adds the extension to a name without one', () => {
    expect(getPngFileName('untitled')).toBe('untitled.png');
  });

  test.each([
    ['photo.jpg', 'photo.png'],
    ['photo.JPEG', 'photo.png'],
    ['logo.svg', 'logo.png'],
    ['anim.gif', 'anim.png'],
    ['scan.tiff', 'scan.png'],
    ['picture.webp', 'picture.png'],
    ['photo.jpe', 'photo.png'],
    ['photo.jfif', 'photo.png'],
    ['scan.DIB', 'scan.png'],
  ])('replaces the image extension of %s', (fileName, expected) => {
    expect(getPngFileName(fileName)).toBe(expected);
  });

  test('keeps dots that do not start an image extension', () => {
    expect(getPngFileName('draft v1.2')).toBe('draft v1.2.png');
    expect(getPngFileName('notes.txt')).toBe('notes.txt.png');
  });
});
