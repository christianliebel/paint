/**
 * A format of picture files that the application opens.
 */
export interface ImageFormat {
  /**
   * The name that the file dialogs show. Its file name patterns, such as
   * "(*.bmp;*.dib)", are not part of it: the browser's dialog adds them
   * from the extensions where the system shows them (Chrome on Windows
   * does; on macOS the name shows alone). Not seen on Windows here.
   */
  readonly name: string;
  /** The extensions of the format's file names, the usual one first. */
  readonly extensions: readonly string[];
  /**
   * The media types that systems give files of the format, the usual one
   * first.
   */
  readonly mimeTypes: readonly string[];
  /** Returns whether the first bytes of a file are those of the format. */
  readonly matches: (header: Uint8Array) => boolean;
}

/**
 * Returns whether the header holds the given bytes at the given place.
 */
function hasBytes(
  header: Uint8Array,
  offset: number,
  bytes: number[],
): boolean {
  return (
    header.length >= offset + bytes.length &&
    bytes.every((byte, index) => header[offset + index] === byte)
  );
}

/** "BM". */
const BITMAP_SIGNATURE = [0x42, 0x4d];
/** The start of the first marker of a JPEG file. */
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
/** "GIF8", of "GIF87a" and "GIF89a". */
const GIF_SIGNATURE = [0x47, 0x49, 0x46, 0x38];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
/** "RIFF", then the size of the file in four bytes, then "WEBP". */
const RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46];
const WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50];

export const BITMAP_FORMAT: ImageFormat = {
  name: '24-bit Bitmap',
  extensions: ['.bmp', '.dib'],
  mimeTypes: ['image/bmp', 'image/x-bmp', 'image/x-ms-bmp'],
  matches: (header) => hasBytes(header, 0, BITMAP_SIGNATURE),
};

export const JPEG_FORMAT: ImageFormat = {
  name: 'JPEG',
  extensions: ['.jpg', '.jpeg', '.jpe', '.jfif'],
  mimeTypes: ['image/jpeg', 'image/jpg', 'image/pjpeg'],
  matches: (header) => hasBytes(header, 0, JPEG_SIGNATURE),
};

export const GIF_FORMAT: ImageFormat = {
  name: 'GIF',
  extensions: ['.gif'],
  mimeTypes: ['image/gif'],
  matches: (header) => hasBytes(header, 0, GIF_SIGNATURE),
};

export const PNG_FORMAT: ImageFormat = {
  name: 'PNG',
  extensions: ['.png'],
  mimeTypes: ['image/png', 'image/x-png'],
  matches: (header) => hasBytes(header, 0, PNG_SIGNATURE),
};

export const WEBP_FORMAT: ImageFormat = {
  name: 'WebP',
  extensions: ['.webp'],
  mimeTypes: ['image/webp'],
  matches: (header) =>
    hasBytes(header, 0, RIFF_SIGNATURE) && hasBytes(header, 8, WEBP_SIGNATURE),
};

/**
 * The formats that the application opens, in the order of the file dialogs:
 * its own choice, the formats that browsers decode and that the owner of
 * the application chose, named as a later Paint names them, without the
 * patterns, see ImageFormat.name. Any other file, an icon, a cursor, an
 * AVIF, an SVG or a text, cannot be read, whatever its name, even where the
 * browser could decode it.
 *
 * Not on the list yet, the owner's decision is pending: TIFF, which a later
 * Paint names "TIFF" and whose files start with "II*\0" or
 * "MM\0*". Chrome and Firefox do not decode it (createImageBitmap rejects a
 * TIFF file in Chrome), so it would take a decoder of the application's own
 * or a library; Safari decodes it. Once it is decoded, it is one more entry
 * here.
 */
export const IMAGE_FORMATS: readonly [ImageFormat, ...ImageFormat[]] = [
  BITMAP_FORMAT,
  JPEG_FORMAT,
  GIF_FORMAT,
  PNG_FORMAT,
  WEBP_FORMAT,
];

/**
 * The number of bytes at the start of a file that getImageFormat() reads.
 */
export const IMAGE_HEADER_LENGTH = 12;

/**
 * Returns the format of a file by its first bytes, see IMAGE_FORMATS, or
 * nothing for a file of another kind. The name and the media type of the
 * file do not count: a PNG named .txt is a PNG, and a text named .png is
 * no picture.
 */
export function getImageFormat(header: Uint8Array): ImageFormat | undefined {
  return IMAGE_FORMATS.find((format) => format.matches(header));
}

/**
 * A type of a file dialog, in the form of the file library.
 */
export interface FileType {
  description: string;
  mimeTypes: string[];
  extensions: string[];
}

/**
 * The type of a file dialog for the given format: its name, with its usual
 * media type and its extensions. The dialog of the File System Access API
 * shows the name, with the patterns of the extensions where the system adds
 * them, see ImageFormat.name; without that API the browser's own dialog
 * gets the media types and the extensions only.
 */
export function getFileType({
  name,
  mimeTypes,
  extensions,
}: ImageFormat): FileType {
  return {
    description: name,
    mimeTypes: mimeTypes.slice(0, 1),
    extensions: [...extensions],
  };
}

/**
 * The first type of the file dialogs that open a picture, which they start
 * on: every format of the list, with all its media types and extensions.
 */
export const ALL_PICTURE_FILES = 'All Picture Files';

/**
 * The types of the file dialogs that open a picture: first all the formats
 * of the list together, see ALL_PICTURE_FILES, then each format of the
 * list, in its order.
 */
export function getOpenFileTypes(): [FileType, ...FileType[]] {
  return [
    {
      description: ALL_PICTURE_FILES,
      mimeTypes: IMAGE_FORMATS.flatMap(({ mimeTypes }) => mimeTypes),
      extensions: IMAGE_FORMATS.flatMap(({ extensions }) => extensions),
    },
    ...IMAGE_FORMATS.map((format) => getFileType(format)),
  ];
}
