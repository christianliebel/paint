import type { DrawingContext } from '../models/drawing-context';
import {
  getOpenPolygonCommand,
  isPointerOverPicture,
  PointerPlace,
} from './open-polygon-command';

describe('getOpenPolygonCommand', () => {
  // Measured in Windows 95 Paint (every scene twice): a grey entry does
  // nothing; the pointer over the picture leaves the polygon alone, off the
  // picture the polygon is closed first.
  test.each([
    'grey, off the picture: nothing',
    'grey, over the picture: nothing',
    'enabled, over the picture: leave-on-screen',
    'enabled, off the picture: close-first',
  ])('%s', (row) => {
    const [entry, place] = row.split(': ')[0].split(', ');
    const command = getOpenPolygonCommand(
      entry === 'enabled',
      place === 'over the picture',
    );

    expect(`${entry}, ${place}: ${command}`).toBe(row);
  });
});

describe('isPointerOverPicture', () => {
  const places: Record<string, boolean | undefined> = {
    'over the picture': true,
    'off the picture': false,
    'not seen yet': undefined,
  };

  test.each([
    'over the picture: over',
    'off the picture: off',
    // Not measurable: no pointer seen yet counts as off the picture.
    'not seen yet: off',
  ])('tells a pointer %s', (row) => {
    const [place] = row.split(': ');
    const element = {
      isPointerOverPicture: places[place],
    } as unknown as DrawingContext['element'];
    const isOver = isPointerOverPicture({ element } as DrawingContext);

    expect(`${place}: ${isOver ? 'over' : 'off'}`).toBe(row);
  });

  test('asks the canvas of the current drawing context', () => {
    const current = {
      element: { isPointerOverPicture: true },
    } as unknown as DrawingContext;
    const element = { isPointerOverPicture: false, drawingContext: current };

    expect(isPointerOverPicture({ element } as unknown as DrawingContext)).toBe(
      true,
    );
  });
});

describe('PointerPlace', () => {
  // Measured in Windows 95 Paint (every scene twice, the same both times):
  // where the pointer was at its last movement before the menu bar became
  // active counts; movements while it is active do not. "picture" and the
  // other places are where the pointer moves to; "Alt+E", "Alt", "F10" and
  // a click on the menu's title make the bar active, "Esc Esc" closes it
  // without a choice: the place at that moment counts afterwards.
  test.each([
    'picture, menu bar, picture, Alt+E: over',
    'picture, menu bar, Alt+E: off',
    'tool box, Alt+E, picture: off',
    'picture, Alt+E, tool box: over',
    'picture, Alt, tool box: over',
    'tool box, Alt, picture: off',
    'picture, F10, tool box: over',
    'tool box, F10, picture: off',
    'picture, menu bar, click on Edit, picture: off',
    'picture, Alt+E, menu: over',
    'status bar, Alt+E: off',
    'picture: over',
    'picture, tool box: off',
    'tool box, Alt+E, picture, Esc Esc: over',
    'picture, Alt+E, tool box, Esc Esc: off',
    'tool box, Alt, picture, Esc Esc: over',
    'picture, Alt, tool box, Esc Esc: off',
    'tool box, Alt+E, picture, Esc Esc, Alt+E: over',
  ])('%s', (row) => {
    const [steps] = row.split(': ');
    const place = new PointerPlace();
    for (const step of steps.split(', ')) {
      if (['Alt+E', 'Alt', 'F10', 'click on Edit'].includes(step)) {
        place.setMenuBarActive(true);
      } else if (step === 'Esc Esc') {
        place.setMenuBarActive(false);
      } else {
        place.move(step === 'picture');
      }
    }

    expect(`${steps}: ${place.isOverPicture ? 'over' : 'off'}`).toBe(row);
  });
});
