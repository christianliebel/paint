import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Returns the rows of a picture of a fixture. They are separated by "/"; a
 * row lists its runs of pixels as "<count><symbol>", without the count for a
 * single pixel.
 */
export function parseRows(rows: string): string[] {
  return rows.split('/').map((row) => {
    let pixels = '';
    let count = '';
    for (const character of row) {
      if (character >= '0' && character <= '9') {
        count += character;
      } else {
        pixels += character.repeat(Number(count || 1));
        count = '';
      }
    }
    return pixels;
  });
}

/**
 * Returns the lines of a fixture of the tools that are not comments, each
 * split into its parts.
 */
export function readFixture(fileName: string): string[][] {
  return readFileSync(
    join(__dirname, '..', 'tools', '__fixtures__', fileName),
    'utf8',
  )
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(' '));
}
