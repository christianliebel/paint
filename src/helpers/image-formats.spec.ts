import {
  BITMAP_FORMAT,
  getFileType,
  getOpenFileTypes,
  GIF_FORMAT,
  getImageFormat,
  IMAGE_FORMATS,
  IMAGE_HEADER_LENGTH,
  JPEG_FORMAT,
  PNG_FORMAT,
  WEBP_FORMAT,
} from './image-formats';
import type { ImageFormat } from './image-formats';

// The list of formats is the application's own choice. Not measured.

function ascii(text: string): number[] {
  return Array.from(text, (character) => character.charCodeAt(0));
}

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const WEBP = [...ascii('RIFF'), 0x24, 0, 0, 0, ...ascii('WEBP')];

/** The shortest start of each format, with the bytes that tell it. */
const STARTS: [ImageFormat, number[]][] = [
  [BITMAP_FORMAT, ascii('BM')],
  [JPEG_FORMAT, [0xff, 0xd8, 0xff]],
  [GIF_FORMAT, ascii('GIF8')],
  [PNG_FORMAT, PNG],
  [WEBP_FORMAT, WEBP],
];

describe('getImageFormat', () => {
  test.each(STARTS.map(([format, bytes]) => [format.name, format, bytes]))(
    'tells %s by its shortest start',
    (_name, format, bytes) => {
      expect(getImageFormat(new Uint8Array(bytes as number[]))).toBe(format);
    },
  );

  test.each([
    ['a bitmap', [...ascii('BM'), 0x36, 0, 0, 0], BITMAP_FORMAT],
    ['a JPEG file of the JFIF kind', [0xff, 0xd8, 0xff, 0xe0], JPEG_FORMAT],
    ['a JPEG file of the Exif kind', [0xff, 0xd8, 0xff, 0xe1], JPEG_FORMAT],
    ['a GIF file of 1987', ascii('GIF87a'), GIF_FORMAT],
    ['a GIF file of 1989', ascii('GIF89a'), GIF_FORMAT],
    ['a PNG file', [...PNG, 0, 0, 0, 0x0d], PNG_FORMAT],
    ['a WebP file', [...WEBP, ...ascii('VP8 ')], WEBP_FORMAT],
  ])('tells %s', (_kind, bytes, format) => {
    expect(getImageFormat(new Uint8Array(bytes))).toBe(format);
  });

  // Each byte that tells a format, changed, gives no format.
  test.each(
    STARTS.flatMap(([format, bytes]) =>
      bytes
        // The four bytes of the size of a WebP file tell nothing.
        .map((_byte, index) => index)
        .filter((index) => format !== WEBP_FORMAT || index < 4 || index > 7)
        .map((index): [string, number, number[]] => [
          format.name,
          index,
          bytes.map((byte, at) => (at === index ? byte ^ 0x01 : byte)),
        ]),
    ),
  )('tells no format for %s with byte %d changed', (_name, _index, bytes) => {
    expect(getImageFormat(new Uint8Array(bytes))).toBeUndefined();
  });

  test.each(STARTS.map(([format, bytes]) => [format.name, bytes]))(
    'tells no format for %s cut short by a byte',
    (_name, bytes) => {
      const short = (bytes as number[]).slice(0, -1);
      expect(getImageFormat(new Uint8Array(short))).toBeUndefined();
    },
  );

  test('ignores the size of a WebP file', () => {
    const bytes = [...ascii('RIFF'), 0xff, 0xff, 0xff, 0xff, ...ascii('WEBP')];
    expect(getImageFormat(new Uint8Array(bytes))).toBe(WEBP_FORMAT);
  });

  test.each([
    ['an empty file', []],
    ['a text', ascii('hello world')],
    ['an icon file', [0, 0, 1, 0, 1, 0, 16, 16]],
    ['a cursor file', [0, 0, 2, 0, 1, 0, 16, 16]],
    ['an SVG file', ascii('<svg xmlns=')],
    ['an AVIF file', [0, 0, 0, 0x1c, ...ascii('ftypavif')]],
    ['a TIFF file of Intel order', [0x49, 0x49, 0x2a, 0, 8, 0, 0, 0]],
    ['a TIFF file of Motorola order', [0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8]],
    ['a WAVE file', [...ascii('RIFF'), 0x24, 0, 0, 0, ...ascii('WAVE')]],
    ['a PNG signature further on', [0, ...PNG]],
  ])('tells no format for %s', (_kind, bytes) => {
    expect(getImageFormat(new Uint8Array(bytes))).toBeUndefined();
  });

  test('reads no more bytes than it is given to read', () => {
    const lengths = STARTS.map(([, bytes]) => bytes.length);
    expect(IMAGE_HEADER_LENGTH).toBe(Math.max(...lengths));
  });
});

describe('IMAGE_FORMATS', () => {
  // The owner's list, in the order and with the names of the file dialogs
  // of a later Paint; TIFF is not on it yet.
  test('names the formats of the file dialogs', () => {
    expect(IMAGE_FORMATS.map(({ name }) => name)).toEqual([
      '24-bit Bitmap (*.bmp;*.dib)',
      'JPEG (*.jpg;*.jpeg;*.jpe;*.jfif)',
      'GIF (*.gif)',
      'PNG (*.png)',
      'WebP (*.webp)',
    ]);
  });

  test.each(IMAGE_FORMATS.map((format) => [format.name, format]))(
    '%s names the extensions it has',
    (name, format) => {
      const patterns = format.extensions.map((extension) => `*${extension}`);
      expect(name).toContain(`(${patterns.join(';')})`);
    },
  );

  test('gives every extension and every media type to one format', () => {
    const extensions = IMAGE_FORMATS.flatMap(({ extensions }) => extensions);
    const mimeTypes = IMAGE_FORMATS.flatMap(({ mimeTypes }) => mimeTypes);
    expect(new Set(extensions).size).toBe(extensions.length);
    expect(new Set(mimeTypes).size).toBe(mimeTypes.length);
  });
});

describe('getOpenFileTypes', () => {
  // The dialog shows the names as they are given; the application's own
  // choice. Not measured.
  // The dialogs start on the first type, which shows the files of every
  // format of the list.
  test('gives all formats first, then every format of the list', () => {
    expect(getOpenFileTypes()).toEqual([
      {
        description: 'All Picture Files',
        mimeTypes: [
          'image/bmp',
          'image/x-bmp',
          'image/x-ms-bmp',
          'image/jpeg',
          'image/jpg',
          'image/pjpeg',
          'image/gif',
          'image/png',
          'image/x-png',
          'image/webp',
        ],
        extensions: [
          '.bmp',
          '.dib',
          '.jpg',
          '.jpeg',
          '.jpe',
          '.jfif',
          '.gif',
          '.png',
          '.webp',
        ],
      },
      {
        description: '24-bit Bitmap (*.bmp;*.dib)',
        mimeTypes: ['image/bmp'],
        extensions: ['.bmp', '.dib'],
      },
      {
        description: 'JPEG (*.jpg;*.jpeg;*.jpe;*.jfif)',
        mimeTypes: ['image/jpeg'],
        extensions: ['.jpg', '.jpeg', '.jpe', '.jfif'],
      },
      {
        description: 'GIF (*.gif)',
        mimeTypes: ['image/gif'],
        extensions: ['.gif'],
      },
      {
        description: 'PNG (*.png)',
        mimeTypes: ['image/png'],
        extensions: ['.png'],
      },
      {
        description: 'WebP (*.webp)',
        mimeTypes: ['image/webp'],
        extensions: ['.webp'],
      },
    ]);
  });

  test('gives copies that a caller may change', () => {
    const type = getFileType(PNG_FORMAT);
    type.extensions.push('.x');
    type.mimeTypes.push('x/x');

    expect(PNG_FORMAT.extensions).toEqual(['.png']);
    expect(PNG_FORMAT.mimeTypes).toEqual(['image/png', 'image/x-png']);
  });
});
