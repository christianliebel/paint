import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
  dispatchAreaSizeEvent,
} from './dispatch-area-event';

describe('dispatchAreaEvent', () => {
  let events: Record<string, unknown>;
  let element: HTMLElement;

  beforeEach(() => {
    events = {};
    element = {
      dispatchEvent: ({ type, detail, bubbles, composed }: CustomEvent) => {
        events[type] = { detail, bubbles, composed };
        return true;
      },
    } as unknown as HTMLElement;
  });

  test.each<[string, boolean, number, number, number, number]>([
    ['a shape dragged down and to the right', true, 40, 25, 31, 21],
    ['a shape dragged up and to the left', true, -20, -15, -31, -21],
    ['a shape dragged up and to the right', true, 40, -15, 31, -21],
    ['a shape without any movement', true, 10, 5, 1, 1],
    ['a selection dragged down and to the right', false, 40, 25, 31, 21],
    ['a selection dragged up and to the left', false, -20, -15, 31, 21],
  ])(
    'reports the start and the size of %s',
    (_drag, signed, x, y, width, height) => {
      dispatchAreaEvent({ x: 10, y: 5 }, { x, y }, element, signed);

      expect(events).toEqual({
        coordinate: { detail: { x: 10, y: 5 }, bubbles: true, composed: true },
        area: { detail: { width, height }, bubbles: true, composed: true },
      });
    },
  );

  test('reports a positive size unless told otherwise', () => {
    dispatchAreaEvent({ x: 10, y: 5 }, { x: 0, y: 0 }, element);

    expect(events.area).toMatchObject({ detail: { width: 11, height: 6 } });
  });

  test('reports a size without a position', () => {
    dispatchAreaSizeEvent(32, 22, element);

    expect(events).toEqual({
      area: {
        detail: { width: 32, height: 22 },
        bubbles: true,
        composed: true,
      },
    });
  });

  test('removes the size when the drag has ended', () => {
    dispatchAreaEvent({ x: 10, y: 5 }, { x: 40, y: 25 }, element);

    dispatchAreaEndEvent(element);

    expect(events.area).toEqual({
      detail: null,
      bubbles: true,
      composed: true,
    });
  });

  test('does nothing without an element', () => {
    expect(() => {
      dispatchAreaEvent({ x: 10, y: 5 }, { x: 40, y: 25 }, null);
      dispatchAreaSizeEvent(32, 22, null);
      dispatchAreaEndEvent(null);
    }).not.toThrow();
  });
});
