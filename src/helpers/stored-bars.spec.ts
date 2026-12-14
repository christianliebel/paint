import type { DrawingContext } from '../models/drawing-context';
import { createStorage, createThrowingStorage } from '../testing/storage';
import { FIRST_BAR_PLACES } from './floating-bars';
import {
  BARS_KEY,
  getStoredBars,
  setBarShown,
  type StoredBars,
  storeBars,
} from './stored-bars';

const FIRST: StoredBars = {
  toolBox: true,
  colorBox: true,
  toolBoxPlace: FIRST_BAR_PLACES.toolBox,
  colorBoxPlace: FIRST_BAR_PLACES.colorBox,
};

describe('storeBars and getStoredBars', () => {
  // Measured in Windows 95 Paint: closed and started again, Paint showed the
  // bars exactly as they were in each of these states, shown or hidden, with
  // the View menu's check marks to match.
  test.each`
    case                                | bars
    ${'both at their first places'}     | ${FIRST}
    ${'both docked along their edges'}  | ${{ ...FIRST, toolBoxPlace: { docked: true, side: 'left', offset: 93 }, colorBoxPlace: { docked: true, side: 'bottom', offset: 200 } }}
    ${'both docked at the other sides'} | ${{ ...FIRST, toolBoxPlace: { docked: true, side: 'right', offset: 0 }, colorBoxPlace: { docked: true, side: 'top', offset: 200 } }}
    ${'both floating'}                  | ${{ ...FIRST, toolBoxPlace: { docked: false, x: 296, y: 124 }, colorBoxPlace: { docked: false, x: 350, y: 426 } }}
    ${'hidden docked and floating'}     | ${{ toolBox: false, colorBox: false, toolBoxPlace: FIRST_BAR_PLACES.toolBox, colorBoxPlace: { docked: false, x: 350, y: 426 } }}
    ${'hidden floating, docked on top'} | ${{ toolBox: false, colorBox: true, toolBoxPlace: { docked: false, x: 296, y: 124 }, colorBoxPlace: { docked: true, side: 'top', offset: 200 } }}
  `('keeps $case', ({ bars }) => {
    const storage = createStorage();
    storeBars(bars, storage);
    expect(getStoredBars(storage)).toEqual(bars);
  });

  test('keeps nothing of the view but the bars', () => {
    const storage = createStorage();
    storeBars({ ...FIRST, statusBar: false } as StoredBars, storage);
    expect(Object.keys(JSON.parse(storage.getItem(BARS_KEY) ?? ''))).toEqual([
      'toolBox',
      'colorBox',
      'toolBoxPlace',
      'colorBoxPlace',
    ]);
  });
});

describe('getStoredBars', () => {
  // Not measured: the application's own rule for values it cannot read.
  test.each`
    case                           | value
    ${'nothing'}                   | ${null}
    ${'no JSON'}                   | ${'{'}
    ${'no object'}                 | ${'7'}
    ${'the word null'}             | ${'null'}
    ${'a side of the other bar'}   | ${'{"toolBox":false,"toolBoxPlace":{"docked":true,"side":"top","offset":0}}'}
    ${'a negative offset'}         | ${'{"toolBox":false,"toolBoxPlace":{"docked":true,"side":"left","offset":-1}}'}
    ${'a broken offset'}           | ${'{"toolBox":false,"toolBoxPlace":{"docked":true,"side":"left","offset":1.5}}'}
    ${'a place without numbers'}   | ${'{"toolBox":false,"toolBoxPlace":{"docked":false,"x":"1","y":2}}'}
    ${'a place with a broken row'} | ${'{"toolBox":false,"toolBoxPlace":{"docked":false,"x":1,"y":2.5}}'}
    ${'a number for docked'}       | ${'{"toolBox":false,"toolBoxPlace":{"docked":1,"side":"left","offset":0}}'}
    ${'no word whether it shows'}  | ${'{"toolBox":1,"toolBoxPlace":{"docked":false,"x":1,"y":2}}'}
    ${'a place of no kind'}        | ${'{"toolBox":false,"toolBoxPlace":{"x":1,"y":2}}'}
  `('shows the tool box at its first place for $case', ({ value }) => {
    const storage = createStorage(value === null ? {} : { [BARS_KEY]: value });
    expect(getStoredBars(storage)).toEqual(FIRST);
  });

  test('reads each bar on its own and drops what does not belong', () => {
    const storage = createStorage({
      [BARS_KEY]: JSON.stringify({
        toolBox: 'yes',
        colorBox: false,
        colorBoxPlace: { docked: true, side: 'top', offset: 4, extra: 1 },
      }),
    });
    expect(getStoredBars(storage)).toEqual({
      ...FIRST,
      colorBox: false,
      colorBoxPlace: { docked: true, side: 'top', offset: 4 },
    });
  });

  test('drops what does not belong to a floating place', () => {
    const storage = createStorage({
      [BARS_KEY]: JSON.stringify({
        toolBox: true,
        toolBoxPlace: { docked: false, x: 5, y: 6, side: 'left', offset: 3 },
      }),
    });
    expect(getStoredBars(storage)).toEqual({
      ...FIRST,
      toolBoxPlace: { docked: false, x: 5, y: 6 },
    });
  });

  test('shows both at their first places without a storage', () => {
    expect(getStoredBars(null)).toEqual(FIRST);
    expect(getStoredBars(createThrowingStorage())).toEqual(FIRST);
  });
});

describe('setBarShown', () => {
  test('hides and shows a bar and remembers it with its place', () => {
    // Measured in Windows 95 Paint: a bar hidden when Paint was closed was
    // hidden after the start, and showed again at its place.
    const storage = createStorage();
    const drawingContext = {
      view: { ...FIRST, toolBoxPlace: { docked: false, x: 296, y: 124 } },
    } as DrawingContext;
    setBarShown(drawingContext, 'toolBox', false, storage);
    expect(drawingContext.view.toolBox).toBe(false);
    expect(getStoredBars(storage)).toEqual(drawingContext.view);
    setBarShown(drawingContext, 'toolBox', true, storage);
    expect(getStoredBars(storage).toolBox).toBe(true);
  });

  test('changes the bar also when nothing can be stored', () => {
    const drawingContext = { view: { ...FIRST } } as DrawingContext;
    setBarShown(drawingContext, 'colorBox', false, createThrowingStorage());
    expect(drawingContext.view.colorBox).toBe(false);
  });
});
