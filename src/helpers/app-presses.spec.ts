import { getPressPlace } from './app-presses';

/**
 * A node of a fake page: it lies in the shadow root of the given host, or
 * in the document without one.
 */
function node(host?: Node): Node {
  return { getRootNode: () => ({ host }) } as unknown as Node;
}

describe('where a press lies that the page hears', () => {
  const page = node();
  const closedHost = node();
  const outerHost = node();
  const innerHost = node(outerHost);

  it('lies in the application where the path holds it', () => {
    const app = node();
    expect(getPressPlace(app, [node(app), app, page])).toBe('app');
  });

  it('lies outside where the path does not lead to the application', () => {
    const app = node(closedHost);
    expect(getPressPlace(app, [page])).toBe('outside');
    expect(getPressPlace(node(), [page])).toBe('outside');
    expect(getPressPlace(app, [])).toBe('outside');
  });

  // The page sees a press in a closed shadow root only on the root's host.
  it('may lie beside the application in a closed shadow root', () => {
    expect(getPressPlace(node(closedHost), [closedHost, page])).toBe('around');
    expect(getPressPlace(node(innerHost), [outerHost, page])).toBe('around');
    expect(getPressPlace(node(innerHost), [innerHost, page])).toBe('around');
  });

  it('counts only the host that the press landed on', () => {
    expect(getPressPlace(node(closedHost), [page, closedHost])).toBe('outside');
  });
});
