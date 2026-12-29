import type { DrawingContext } from '../models/drawing-context';
import { createStorage, createThrowingStorage } from '../testing/storage';
import {
  getStoredThumbnailShown,
  hideThumbnailAtNormalSize,
  isThumbnailShown,
  setThumbnailShown,
  SHOW_THUMBNAIL_KEY,
} from './show-thumbnail';

/**
 * A drawing context whose picture is enlarged that many times, with the
 * thumbnail turned on or off.
 */
function createContext(magnifierSize: number, thumbnail: boolean) {
  return { magnifierSize, view: { thumbnail } } as DrawingContext;
}

describe('isThumbnailShown', () => {
  // Measured in Windows 95 Paint: the window shows only while the picture is
  // enlarged.
  test.each([
    [1, true, false],
    [2, true, true],
    [4, true, true],
    [8, true, true],
    [4, false, false],
  ])('at %i times the size, turned on: %s, is %s', (size, on, shown) => {
    expect(isThumbnailShown(createContext(size, on))).toBe(shown);
  });
});

describe('setThumbnailShown', () => {
  test('turns the thumbnail on and off and remembers it', () => {
    const storage = createStorage();
    const drawingContext = createContext(4, false);

    setThumbnailShown(drawingContext, true, storage);
    expect(drawingContext.view.thumbnail).toBe(true);
    expect(getStoredThumbnailShown(storage)).toBe(true);

    setThumbnailShown(drawingContext, false, storage);
    expect(drawingContext.view.thumbnail).toBe(false);
    expect(getStoredThumbnailShown(storage)).toBe(false);
  });

  test('turns it on without a storage', () => {
    const drawingContext = createContext(4, false);
    setThumbnailShown(drawingContext, true, null);
    expect(drawingContext.view.thumbnail).toBe(true);
  });
});

describe('getStoredThumbnailShown', () => {
  test.each([
    ['true', true],
    ['false', false],
    ['1', false],
  ])('reads %s as %s', (value, expected) => {
    const storage = createStorage({ [SHOW_THUMBNAIL_KEY]: value });
    expect(getStoredThumbnailShown(storage)).toBe(expected);
  });

  // Measured in Windows 95 Paint: with nothing stored, at a first start,
  // the thumbnail is on.
  test('reads nothing as on', () => {
    expect(getStoredThumbnailShown(createStorage())).toBe(true);
    expect(getStoredThumbnailShown(null)).toBe(true);
    expect(getStoredThumbnailShown(createThrowingStorage())).toBe(true);
  });

  test('turns the thumbnail on although the storage throws', () => {
    const drawingContext = createContext(4, false);
    setThumbnailShown(drawingContext, true, createThrowingStorage());
    expect(drawingContext.view.thumbnail).toBe(true);
  });
});

describe('hideThumbnailAtNormalSize', () => {
  // Measured in Windows 95 Paint: back at 100 % from 400 %, by Normal Size,
  // Custom 100 %, the Magnifier or File > New, the thumbnail was off. Not
  // measured: the other sizes, and 100 % after 100 %.
  test.each([
    [1, 4, false],
    [1, 2, false],
    [1, 1, true],
    [4, 8, true],
    [8, 1, true],
  ])('at %i times the size after %i keeps it on: %s', (size, before, on) => {
    const storage = createStorage({ [SHOW_THUMBNAIL_KEY]: 'true' });
    const drawingContext = createContext(size, true);

    hideThumbnailAtNormalSize(drawingContext, before, storage);

    expect(drawingContext.view.thumbnail).toBe(on);
    expect(getStoredThumbnailShown(storage)).toBe(on);
  });

  test('writes nothing when the thumbnail is off already', () => {
    const storage = createStorage();
    hideThumbnailAtNormalSize(createContext(1, false), 4, storage);
    expect(storage.getItem(SHOW_THUMBNAIL_KEY)).toBeNull();
  });
});
