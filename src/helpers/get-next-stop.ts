/**
 * Returns the stop that Tab goes to from the given one: the next of the
 * list, or the one before with Shift, going on at the other end. From a
 * place that is not in the list, Tab goes to the first stop and Shift+Tab to
 * the last one. So the focus stays among the stops of a dialog.
 */
export function getNextStop<T>(
  stops: T[],
  current: unknown,
  step: 1 | -1,
): T | undefined {
  const index = stops.findIndex((stop) => stop === current);
  const start = step > 0 ? -1 : stops.length;
  const next = (index < 0 ? start : index) + step;
  return stops[(next + stops.length) % stops.length];
}
