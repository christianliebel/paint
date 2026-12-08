import { getNextStop } from './get-next-stop';

const STOPS = ['field', 'ok', 'cancel'];

describe('getNextStop', () => {
  test.each<[string, string | null, 1 | -1, string]>([
    ['the next stop', 'field', 1, 'ok'],
    ['the stop before', 'cancel', -1, 'ok'],
    ['the first stop after the last one', 'cancel', 1, 'field'],
    ['the last stop before the first one', 'field', -1, 'cancel'],
    ['the first stop from somewhere else', 'title bar', 1, 'field'],
    ['the last stop from somewhere else with Shift', null, -1, 'cancel'],
  ])('goes to %s', (_case, current, step, stop) => {
    expect(getNextStop(STOPS, current, step)).toBe(stop);
  });

  test('stays on the only stop', () => {
    expect(getNextStop(['ok'], 'ok', 1)).toBe('ok');
    expect(getNextStop(['ok'], 'ok', -1)).toBe('ok');
  });

  test('goes nowhere without a stop', () => {
    expect(getNextStop([], null, 1)).toBeUndefined();
  });
});
