import {
  getTouchFrame,
  moveTouch,
  NO_TOUCHES,
  pressTouch,
  releaseTouch,
  type TouchPan,
} from './touch-pan';

// Not measured: Windows 95 has no touch. These are the application's own
// rules for two fingers on the picture's area.

/**
 * A press, a move or a release of a touch, or a frame of the screen, in
 * which the view is asked to follow the fingers.
 */
type Gesture =
  | ['down', number, number, number, boolean?]
  | ['move', number, number, number]
  | ['up', number]
  | ['frame'];

/**
 * Plays the given events from no touch on and returns what each one does.
 */
function play(...events: Gesture[]): string[] {
  let state: TouchPan = NO_TOUCHES;
  return events.map((event) => {
    const [next, summary] = playOne(state, event);
    state = next;
    return summary;
  });
}

function playOne(state: TouchPan, event: Gesture): [TouchPan, string] {
  if (event[0] === 'frame') {
    const frame = getTouchFrame(state);
    if (!frame.scrollBy) {
      return [frame.state, '-'];
    }
    const { x, y } = frame.scrollBy;
    return [frame.state, `scroll ${x},${y}`];
  }

  let step;
  if (event[0] === 'down') {
    const [, id, x, y, isPrimary = false] = event;
    step = pressTouch(state, id, { x, y }, isPrimary);
  } else if (event[0] === 'move') {
    const [, id, x, y] = event;
    step = moveTouch(state, id, { x, y });
  } else {
    step = releaseTouch(state, event[1]);
  }
  const parts = [step.handled ? 'handled' : 'pass'];
  if (step.cancel) parts.push('cancel');
  if (step.done) parts.push('done');
  return [step.state, parts.join(' ')];
}

/**
 * Two fingers that pan, the given distance apart side by side, at the
 * middle of the screen, and both moving the given distance in the given
 * number of frames, each finger's move an event of its own.
 */
function panInFrames(
  apart: number,
  step: [number, number],
  frames: number,
): string[] {
  const events: Gesture[] = [
    ['down', 1, 500, 400, true],
    ['down', 2, 500 + apart, 400],
  ];
  for (let frame = 1; frame <= frames; frame++) {
    const [dx, dy] = [step[0] * frame, step[1] * frame];
    events.push(
      ['move', 1, 500 + dx, 400 + dy],
      ['move', 2, 500 + apart + dx, 400 + dy],
      ['frame'],
    );
  }
  return play(...events).filter((summary) => summary.startsWith('scroll'));
}

describe('touch pan', () => {
  test('one finger is left to the tool', () => {
    expect(
      play(
        ['down', 1, 10, 10, true],
        ['move', 1, 20, 30],
        ['frame'],
        ['up', 1],
      ),
    ).toEqual(['pass', 'pass', '-', 'pass']);
  });

  test('a second finger cancels the first one and takes its events', () => {
    expect(
      play(
        ['down', 1, 10, 10, true],
        ['down', 2, 110, 10],
        ['move', 1, 0, 0],
        ['frame'],
      ),
    ).toEqual(['pass', 'handled cancel', 'handled', 'scroll 5,5']);
  });

  test('the view follows the midpoint once per frame', () => {
    expect(
      play(
        ['down', 1, 100, 100, true],
        ['down', 2, 200, 100],
        ['move', 1, 120, 110],
        ['move', 2, 220, 110],
        ['frame'],
        ['move', 2, 200, 200],
        ['frame'],
        ['frame'],
      ).slice(2),
    ).toEqual([
      'handled',
      'handled',
      'scroll -20,-10',
      'handled',
      'scroll 10,-45',
      'scroll 0,0',
    ]);
  });

  test.each([
    ['100 pixels apart, 35 a frame', 100, [35, 0], 6, -210, 0],
    ['60 pixels apart, 20 a frame', 60, [20, 0], 6, -120, 0],
    ['14 pixels apart, 25 a frame down', 14, [0, 25], 4, 0, -100],
    ['2 pixels apart, 40 a frame', 2, [-40, -40], 3, 120, 120],
    ['300 pixels apart, 3 a frame', 300, [3, 1], 10, -30, -10],
  ])(
    'two fingers %s scroll by all they moved',
    (_, apart, step, frames, x, y) => {
      const scrolls = panInFrames(apart, step as [number, number], frames);
      const sum = scrolls.reduce(
        (total, scroll) => {
          const [sx, sy] = scroll.slice(7).split(',').map(Number);
          return { x: total.x + sx, y: total.y + sy };
        },
        { x: 0, y: 0 },
      );
      expect(scrolls).toHaveLength(frames);
      expect(new Set(scrolls).size).toBe(1);
      expect(sum).toEqual({ x, y });
    },
  );

  test('parts of a pixel are kept for the next frame', () => {
    // The midpoint moves by 0.6 pixels a frame: no pixel is scrolled
    // before a whole one is reached.
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['move', 1, 1.2, 1.2],
        ['frame'],
        ['move', 1, 2.4, 2.4],
        ['frame'],
        ['move', 1, 3.6, 3.6],
        ['frame'],
      ).filter((summary) => summary.startsWith('scroll')),
    ).toEqual(['scroll 0,0', 'scroll -1,-1', 'scroll 0,0']);
  });

  test('a frame without a move scrolls nothing', () => {
    expect(
      play(['down', 1, 0, 0, true], ['down', 2, 100, 0], ['frame']).slice(2),
    ).toEqual(['scroll 0,0']);
  });

  test('the view owes nothing where it could not scroll', () => {
    // Pushed 100 pixels past the edge of the view, then back by 30: each
    // frame asks only for the move since the frame before, whatever the
    // view could do with it.
    expect(
      play(
        ['down', 1, 100, 100, true],
        ['down', 2, 200, 100],
        ['move', 1, 200, 100],
        ['move', 2, 300, 100],
        ['frame'],
        ['move', 1, 170, 100],
        ['move', 2, 270, 100],
        ['frame'],
      ).filter((summary) => summary.startsWith('scroll')),
    ).toEqual(['scroll -100,0', 'scroll 30,0']);
  });

  test('fingers that spread at the edge do not creep away from it', () => {
    // Each finger's move is an event of its own, but the frame sees both:
    // the midpoint stays, and so does the view.
    const spread: Gesture[] = [1, 2, 3].flatMap((frame): Gesture[] => [
      ['move', 1, 100 - 20 * frame, 100],
      ['move', 2, 140 + 20 * frame, 100],
      ['frame'],
    ]);
    expect(
      play(
        ['down', 1, 100, 100, true],
        ['down', 2, 140, 100],
        ...spread,
      ).filter((summary) => summary.startsWith('scroll')),
    ).toEqual(['scroll 0,0', 'scroll 0,0', 'scroll 0,0']);
  });

  test('a third finger changes nothing', () => {
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['down', 3, 50, 50],
        ['move', 3, 90, 90],
        ['frame'],
        ['move', 2, 110, 0],
        ['frame'],
      ).slice(2),
    ).toEqual(['handled', 'handled', 'scroll 0,0', 'handled', 'scroll -5,0']);
  });

  test('the pan ends when one of its fingers is up', () => {
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['up', 2],
        ['move', 1, 40, 40],
        ['frame'],
        ['up', 1],
      ).slice(2),
    ).toEqual(['handled', 'handled', '-', 'handled done']);
  });

  test('the finger left after a pan and a new one begin nothing', () => {
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['up', 1],
        ['down', 3, 30, 30],
        ['move', 3, 60, 60],
        ['move', 2, 60, 60],
        ['frame'],
        ['up', 2],
        ['up', 3],
      ).slice(2),
    ).toEqual([
      'handled',
      'handled',
      'handled',
      'handled',
      '-',
      'handled',
      'handled done',
    ]);
  });

  test('a third finger that stays does not pan alone', () => {
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['down', 3, 50, 50],
        ['up', 1],
        ['move', 3, 90, 90],
        ['move', 2, 90, 90],
        ['frame'],
      ).slice(3),
    ).toEqual(['handled', 'handled', 'handled', '-']);
  });

  test('a new gesture begins once every finger is up', () => {
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['up', 1],
        ['up', 2],
        ['down', 3, 5, 5, true],
        ['move', 3, 9, 9],
        ['down', 4, 105, 5],
      ).slice(3),
    ).toEqual(['handled done', 'pass', 'pass', 'handled cancel']);
  });

  test('a primary touch forgets touches whose release was lost', () => {
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['down', 3, 5, 5, true],
      ),
    ).toEqual(['pass', 'handled cancel', 'pass']);
  });

  test('also when it has the pointer of a lost touch', () => {
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['down', 2, 5, 5, true],
        ['move', 2, 300, 300],
        ['frame'],
      ),
    ).toEqual(['pass', 'handled cancel', 'pass', 'pass', '-']);
  });

  test('a press heard twice is the same press', () => {
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['down', 2, 100, 0],
      ),
    ).toEqual(['pass', 'pass', 'handled cancel', 'handled']);
  });

  test('a press of a first finger that is not the primary one, heard twice, is the same press', () => {
    // The press on the frame of a box for a text in the margin is heard
    // there and on the picture.
    expect(
      play(
        ['down', 7, 0, 0],
        ['down', 7, 0, 0],
        ['down', 8, 100, 0],
        ['move', 7, 10, 0],
        ['move', 8, 110, 0],
        ['frame'],
      ),
    ).toEqual([
      'pass',
      'pass',
      'handled cancel',
      'handled',
      'handled',
      'scroll -10,0',
    ]);
  });

  test('while the fingers pan, a touch that came down elsewhere is left to the tool', () => {
    // Its press was not on the picture's area, so nothing has begun that
    // its moves and its release could go on with.
    expect(
      play(
        ['down', 1, 0, 0, true],
        ['down', 2, 100, 0],
        ['move', 9, 50, 50],
        ['up', 9],
        ['frame'],
      ).slice(2),
    ).toEqual(['pass', 'pass', 'scroll 0,0']);
  });

  test('a touch that came down elsewhere is not the gesture’s', () => {
    // A finger on the tool box first: the finger on the picture is the
    // first one there, though not the primary one.
    expect(
      play(['down', 7, 0, 0], ['move', 8, 5, 5], ['up', 8], ['move', 7, 4, 4]),
    ).toEqual(['pass', 'pass', 'pass', 'pass']);
  });
});
