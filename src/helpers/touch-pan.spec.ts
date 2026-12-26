import {
  getAnchoredScroll,
  getLastTouchFrame,
  getTouchFrame,
  moveTouch,
  NO_TOUCHES,
  pressTouch,
  releaseTouch,
  type TouchFrame,
  type TouchPan,
} from './touch-pan';

// Not measured: Windows 95 has no touch. These are the application's own
// rules for two fingers on the picture's area.

/**
 * A press, a move or a release of a touch, or a frame of the screen, in
 * which the view is asked to follow the fingers. A lift or a cancel is
 * the release of a finger that pans, after its last frame, as the canvas
 * takes it.
 */
type Gesture =
  | ['down', number, number, number, boolean?, number?]
  | ['move', number, number, number]
  | ['up', number]
  | ['frame']
  | ['lift' | 'cancel', number];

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
    return summarizeFrame(getTouchFrame(state));
  }
  if (event[0] === 'lift' || event[0] === 'cancel') {
    const frame = getLastTouchFrame(state, event[0] === 'cancel');
    const [last, summary] = summarizeFrame(frame);
    return [releaseTouch(last, event[1]).state, summary];
  }

  let step;
  if (event[0] === 'down') {
    const [, id, x, y, isPrimary = false, zoom = 1] = event;
    step = pressTouch(state, id, { x, y }, isPrimary, zoom);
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

function summarizeFrame(frame: TouchFrame): [TouchPan, string] {
  if (!frame.scrollBy) {
    return [frame.state, '-'];
  }
  const { x, y } = frame.scrollBy;
  const zoom = frame.zoom ? ` zoom ${frame.zoom.zoom}` : '';
  return [frame.state, `scroll ${x},${y}${zoom}`];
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
    // the midpoint stays, and so does the view, which only zooms.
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
    ).toEqual(['scroll 0,0', 'scroll 0,0', 'scroll 0,0 zoom 4']);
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

/**
 * The zooms that two fingers 100 pixels apart at the given zoom ask for,
 * frame by frame, when they move apart to the given distances, both
 * fingers by half of the change, each finger's move an event of its own.
 * A zoom shows once two frames in a row ask for it.
 */
function zoomsFor(start: number, ...distances: number[]): string[] {
  const events: Gesture[] = [
    ['down', 1, 500, 400, true, start],
    ['down', 2, 600, 400, false, start],
  ];
  for (const distance of distances) {
    events.push(
      ['move', 1, 550 - distance / 2, 400],
      ['move', 2, 550 + distance / 2, 400],
      ['frame'],
    );
  }
  return getScrolls(play(...events)).map(
    (summary) => summary.replace(/^scroll 0,0 ?/, '') || '-',
  );
}

function getScrolls(summaries: string[]): string[] {
  return summaries.filter((summary) => summary.startsWith('scroll'));
}

/**
 * Two fingers at the given zoom that move side by side by the given step
 * in each round, where each finger's move comes in a frame of its own, in
 * the given order: 'AB' moves the first finger first.
 */
function splitFrames(
  zoom: number,
  apart: [number, number],
  step: [number, number],
  order: 'AB' | 'BA',
  rounds: number,
  ...ending: Gesture[]
): string[] {
  const points = [
    { id: 1, x: 500, y: 400 },
    { id: 2, x: 500 + apart[0], y: 400 + apart[1] },
  ];
  const events: Gesture[] = [
    ['down', 1, points[0].x, points[0].y, true, zoom],
    ['down', 2, points[1].x, points[1].y, false, zoom],
  ];
  const turns = order === 'AB' ? points : [...points].reverse();
  for (let round = 0; round < rounds; round++) {
    for (const point of turns) {
      point.x += step[0];
      point.y += step[1];
      events.push(['move', point.id, point.x, point.y], ['frame']);
    }
  }
  const at = (id: number): [number, number] => {
    const point = points[id - 1];
    point.x += step[0];
    point.y += step[1];
    return [point.x, point.y];
  };
  const moved = ending.map((event): Gesture => {
    return event[0] === 'move' ? ['move', event[1], ...at(event[1])] : event;
  });
  return getScrolls(play(...events, ...moved));
}

/**
 * Adds up the scrolls of the given frames.
 */
function sumScrolls(scrolls: string[]): string {
  const sum = scrolls
    .map((scroll) => scroll.slice(7).split(' ')[0].split(',').map(Number))
    .reduce(([x, y], [dx, dy]) => [x + dx, y + dy], [0, 0]);
  return sum.join(',');
}

/**
 * Two fingers 100 pixels apart at 100 %, which pan.
 */
function pressPair(): TouchPan {
  const { state } = pressTouch(NO_TOUCHES, 1, { x: 0, y: 0 }, true, 1);
  return pressTouch(state, 2, { x: 100, y: 0 }, false, 1).state;
}

/**
 * Moves both fingers of pressPair() the given distance apart around
 * their midpoint, each finger's move an event of its own.
 */
function spread(from: TouchPan, apart: number): TouchPan {
  const one = moveTouch(from, 1, { x: 50 - apart / 2, y: 0 }).state;
  return moveTouch(one, 2, { x: 50 + apart / 2, y: 0 }).state;
}

describe('touch pinch', () => {
  test('steps through the zoom levels and back, a frame later', () => {
    const distances = [142, 290, 700, 480, 200, 100];
    expect(
      zoomsFor(1, ...distances.flatMap((distance) => [distance, distance])),
    ).toEqual([
      '-',
      'zoom 2',
      '-',
      'zoom 4',
      '-',
      'zoom 8',
      '-',
      'zoom 4',
      '-',
      'zoom 2',
      '-',
      'zoom 1',
    ]);
  });

  test('reaches 600 % between 400 % and 800 %', () => {
    expect(zoomsFor(4, 140, 140, 200, 200)).toEqual([
      '-',
      'zoom 6',
      '-',
      'zoom 8',
    ]);
    expect(zoomsFor(6, 70, 70)).toEqual(['-', 'zoom 4']);
    expect(zoomsFor(6, 145, 145)).toEqual(['-', 'zoom 8']);
  });

  test('does not go to and fro where two zooms meet', () => {
    // 1.41 times asks for 141 %, still nearer to 100 % than to 200 %.
    expect(zoomsFor(1, 141, 141, 145, 145, 140, 102, 101, 101)).toEqual([
      '-',
      '-',
      '-',
      'zoom 2',
      '-',
      '-',
      '-',
      'zoom 1',
    ]);
  });

  test('a small change of the distance while panning never zooms', () => {
    expect(zoomsFor(1, 139, 139, 71, 71, 120, 80, 139, 139)).toEqual(
      Array(8).fill('-'),
    );
    expect(zoomsFor(4, 139, 139, 71, 71)).toEqual(Array(4).fill('-'));
  });

  test('a single frame that asks for a zoom does not zoom', () => {
    expect(zoomsFor(2, 150, 100, 150, 100, 50, 100)).toEqual(
      Array(6).fill('-'),
    );
  });

  test('a fast pinch shows the zoom that two frames in a row ask for', () => {
    // 300 pixels ask for 400 %, 600 pixels for 600 %, then 800 %.
    expect(zoomsFor(1, 300, 600, 800, 800)).toEqual(['-', '-', '-', 'zoom 8']);
    // One jump of the fingers zooms at the next frame, which comes with
    // the next move, however small, or when a finger is lifted.
    expect(zoomsFor(1, 800, 801)).toEqual(['-', 'zoom 8']);
    expect(zoomsFor(1, 800, 800)).toEqual(['-', 'zoom 8']);
  });

  test('zooms also when one finger stays where it is', () => {
    // 1.4 times the distance asks for 140 %, nearer to 100 %.
    const moves: Gesture[] = [110, 120, 130, 140, 150, 160].flatMap(
      (x): Gesture[] => [['move', 2, x, 0], ['frame']],
    );
    expect(
      getScrolls(play(['down', 1, 0, 0, true], ['down', 2, 100, 0], ...moves)),
    ).toEqual([
      'scroll -5,0',
      'scroll -5,0',
      'scroll -5,0',
      'scroll -5,0',
      'scroll -5,0',
      'scroll -5,0 zoom 2',
    ]);
  });

  test.each([
    ['100 pixels apart, 35 a frame', 100, [35, 0], 6],
    ['60 pixels apart, 25 a frame', 60, [25, 0], 6],
    ['14 pixels apart, 25 a frame', 14, [0, 25], 6],
    ['2 pixels apart, 40 a frame', 2, [-40, -40], 4],
  ])(
    'two fingers %s that move side by side never zoom',
    (_, apart, step, frames) => {
      const scrolls = panInFrames(apart, step as [number, number], frames);
      expect(scrolls.filter((scroll) => scroll.includes('zoom'))).toEqual([]);
    },
  );

  test.each([
    '100 % 60 apart 25 left AB',
    '100 % 60 apart 25 left BA',
    '200 % 60 apart 25 left AB',
    '200 % 60 apart 25 left BA',
    '200 % 60 apart 25 right AB',
    '200 % 60 apart 25 right BA',
    '400 % 60 apart 25 left AB',
    '400 % 60 apart 25 left BA',
    '200 % 100 apart 45 left AB',
    '200 % 100 apart 45 left BA',
    '400 % 100 apart 45 right AB',
    '400 % 100 apart 45 right BA',
    '400 % 42 diagonal 18 up AB',
    '400 % 42 diagonal 18 up BA',
    '200 % 42 diagonal 18 down AB',
    '200 % 42 diagonal 18 down BA',
  ])(
    'fingers whose moves come in frames of their own never zoom: %s',
    (row) => {
      const [zoom, , apart, kind, length, way, order] = row.split(' ');
      const gap = Number(apart);
      const size = Number(length);
      const sign = way === 'left' || way === 'up' ? -1 : 1;
      const diagonal = kind === 'diagonal';
      const scrolls = splitFrames(
        Number(zoom) / 100,
        diagonal ? [gap, gap] : [gap, 0],
        diagonal ? [sign * size, sign * size] : [sign * size, 0],
        order as 'AB' | 'BA',
        6,
        ['lift', 1],
        ['lift', 2],
      );
      expect(scrolls.filter((scroll) => scroll.includes('zoom'))).toEqual([]);
      // The view ends where both fingers have taken it, to the pixel.
      const sum = -sign * size * 6;
      expect(sumScrolls(scrolls)).toBe(diagonal ? `${sum},${sum}` : `${sum},0`);
    },
  );

  test('a frame in which both fingers have moved and that asks for a new zoom asks for one more frame', () => {
    const two = pressPair();
    const first = getTouchFrame(spread(two, 150));
    expect([first.again, first.zoom]).toEqual([true, undefined]);
    // Held still, the next frame shows the zoom and asks for no more.
    const second = getTouchFrame(first.state);
    expect([second.again, second.zoom?.zoom]).toEqual([undefined, 2]);
    expect(getTouchFrame(second.state).again).toBeUndefined();
    // Moved back, the next frame withdraws the zoom and asks for no more.
    const withdrawn = getTouchFrame(spread(first.state, 100));
    expect([withdrawn.again, withdrawn.zoom]).toEqual([undefined, undefined]);
    // Moved further, the next frame asks for another zoom, once.
    const other = getTouchFrame(spread(first.state, 400));
    expect([other.again, other.zoom]).toEqual([true, undefined]);
    expect(getTouchFrame(other.state).zoom?.zoom).toBe(4);
  });

  test('a frame in which one finger has moved asks for no more frames', () => {
    const two = pressPair();
    const once = moveTouch(two, 2, { x: 150, y: 0 }).state;
    // A finger heard twice is still one finger.
    const twice = moveTouch(once, 2, { x: 150, y: 0 }).state;
    expect(getTouchFrame(twice).again).toBeUndefined();
  });

  test('a third finger’s move does not count as a move of the fingers that pan', () => {
    const two = pressPair();
    const three = pressTouch(two, 3, { x: 50, y: 50 }, false, 1).state;
    const apart = moveTouch(three, 2, { x: 150, y: 0 }).state;
    const third = moveTouch(apart, 3, { x: 60, y: 60 }).state;
    expect(getTouchFrame(third).again).toBeUndefined();
  });

  test('the moves are forgotten once a frame has zoomed', () => {
    const two = pressPair();
    const asked = getTouchFrame(spread(two, 150)).state;
    const zoomed = getTouchFrame(spread(asked, 152));
    expect(zoomed.zoom?.zoom).toBe(2);
    // One finger alone then asks for 400 %: no frame is to follow.
    const alone = moveTouch(zoomed.state, 2, { x: 400, y: 0 }).state;
    expect(getTouchFrame(alone).again).toBeUndefined();
    expect(getLastTouchFrame(zoomed.state, false).scrollBy).toBeUndefined();
  });

  test('the limit: moves that keep coming with a frame between the fingers can zoom a pan once', () => {
    // 100 pixels apart, 45 a frame, at 100 %: each frame sees the first
    // finger a step ahead, 145 pixels from the other, as if they held
    // that distance. The zoom changes by one level and stays.
    const events: Gesture[] = [
      ['down', 1, 500, 400, true],
      ['down', 2, 600, 400],
      ['move', 1, 455, 400],
      ['frame'],
    ];
    for (let frame = 1; frame <= 5; frame++) {
      events.push(
        ['move', 2, 600 - 45 * frame, 400],
        ['move', 1, 455 - 45 * frame, 400],
        ['frame'],
      );
    }
    expect(getScrolls(play(...events))).toEqual([
      'scroll 22,0',
      'scroll 45,0 zoom 2',
      'scroll 45,0',
      'scroll 45,0',
      'scroll 45,0',
      'scroll 45,0',
    ]);
  });

  const endings: Record<string, Gesture[]> = {
    'lift 1': [['lift', 1]],
    'lift 2': [['lift', 2]],
    'lift both': [
      ['lift', 1],
      ['lift', 2],
    ],
    cancel: [['cancel', 1]],
  };
  test.each(
    ['100 %', '200 %', '400 %'].flatMap((zoom) =>
      ['60 apart 25', '100 apart 45', '42 diagonal 18'].flatMap((pair) =>
        ['AB', 'BA'].flatMap((order) =>
          ['1', '2'].flatMap((lone) =>
            Object.keys(endings).map(
              (ending) => `${zoom} ${pair} ${order} ${lone} ${ending}`,
            ),
          ),
        ),
      ),
    ),
  )(
    'a lift or a cancel after a frame between the moves of the fingers does not zoom: %s',
    (row) => {
      const [zoom, , apart, kind, length, order, lone, ...ending] =
        row.split(' ');
      const gap = Number(apart);
      const size = -Number(length);
      const diagonal = kind === 'diagonal';
      const scrolls = splitFrames(
        Number(zoom) / 100,
        diagonal ? [gap, gap] : [gap, 0],
        diagonal ? [size, size] : [size, 0],
        order as 'AB' | 'BA',
        3,
        ['move', Number(lone), 0, 0],
        ['frame'],
        ...endings[ending.join(' ')],
      );
      expect(scrolls.filter((scroll) => scroll.includes('zoom'))).toEqual([]);
    },
  );

  test('a pinch zooms while the fingers are held, a frame after it asks', () => {
    expect(zoomsFor(1, 150)).toEqual(['-']);
    // The frame after the one that asks comes while the fingers hold
    // still, as both have moved.
    const held: Gesture[] = [
      ['down', 1, 500, 400, true],
      ['down', 2, 600, 400],
      ['move', 1, 475, 400],
      ['move', 2, 625, 400],
      ['frame'],
      ['frame'],
      ['lift', 1],
    ];
    expect(play(...held).slice(4)).toEqual([
      'scroll 0,0',
      'scroll 0,0 zoom 2',
      '-',
    ]);
  });

  test('a pinch whose distance is reached less than a frame before the lift does not zoom', () => {
    const pressed: Gesture[] = [
      ['down', 1, 500, 400, true],
      ['down', 2, 600, 400],
    ];
    // The frame has asked, but the next has not come before the lift.
    expect(
      play(...pressed, ['move', 2, 650, 400], ['frame'], ['lift', 2]).slice(3),
    ).toEqual(['scroll -25,0', '-']);
    // Only the moves before the lift ask.
    expect(
      play(...pressed, ['move', 2, 650, 400], ['lift', 2]).slice(3),
    ).toEqual(['scroll -25,0']);
    // The frame has asked, and the moves before the lift ask again.
    expect(
      play(
        ...pressed,
        ['move', 2, 650, 400],
        ['frame'],
        ['move', 2, 660, 400],
        ['lift', 2],
      ).slice(3),
    ).toEqual(['scroll -25,0', 'handled', 'scroll -5,0 zoom 2']);
  });

  test('a cancel scrolls the view and does not zoom it', () => {
    expect(
      play(
        ['down', 1, 500, 400, true],
        ['down', 2, 600, 400],
        ['move', 2, 650, 400],
        ['frame'],
        ['move', 2, 660, 400],
        ['cancel', 2],
      ).slice(3),
    ).toEqual(['scroll -25,0', 'handled', 'scroll -5,0']);
  });

  test('fingers on the same spot are a pixel apart', () => {
    // Two pixels apart are twice as far as one: 200 %.
    expect(
      getScrolls(
        play(
          ['down', 1, 100, 100, true],
          ['down', 2, 100, 100],
          ['move', 2, 102, 100],
          ['frame'],
          ['frame'],
        ),
      ),
    ).toEqual(['scroll -1,0', 'scroll 0,0 zoom 2']);
  });

  test('begins at the zoom the picture shows in', () => {
    expect(zoomsFor(4, 60, 60)).toEqual(['-', 'zoom 2']);
    expect(zoomsFor(2, 50, 50)).toEqual(['-', 'zoom 1']);
  });

  test('goes no further than 100 % and 800 %', () => {
    expect(zoomsFor(8, 200, 200, 400, 400)).toEqual(Array(4).fill('-'));
    expect(zoomsFor(1, 50, 50, 10, 10)).toEqual(Array(4).fill('-'));
  });

  test('fingers on the same spot zoom from where they part', () => {
    const still: Gesture[] = [['frame'], ['frame']];
    const apart: Gesture[] = [
      ['move', 2, 150, 100],
      ['frame'],
      ['move', 2, 150, 100],
      ['frame'],
    ];
    const pressed: Gesture[] = [
      ['down', 1, 100, 100, true, 2],
      ['down', 2, 100, 100, false, 2],
    ];
    expect(getScrolls(play(...pressed, ...still))).toEqual([
      'scroll 0,0',
      'scroll 0,0',
    ]);
    expect(getScrolls(play(...pressed, ...apart))).toEqual([
      'scroll -25,0',
      'scroll 0,0 zoom 8',
    ]);
  });

  test('tells where the midpoint of the fingers is now', () => {
    const { state } = pressTouch(NO_TOUCHES, 1, { x: 10, y: 20 }, true, 1);
    const two = pressTouch(state, 2, { x: 110, y: 21 }, false, 1).state;
    const moved = moveTouch(two, 2, { x: 161, y: 24 }).state;
    const asked = getTouchFrame(moved).state;
    const again = moveTouch(asked, 2, { x: 163, y: 24 }).state;
    expect(getTouchFrame(again).zoom).toEqual({
      zoom: 2,
      midpoint: { x: 86.5, y: 22 },
    });
  });

  test('the fingers pan while they zoom', () => {
    expect(
      getScrolls(
        play(
          ['down', 1, 100, 100, true],
          ['down', 2, 200, 100],
          ['move', 1, 60, 140],
          ['move', 2, 260, 140],
          ['frame'],
          ['move', 1, 50, 140],
          ['frame'],
          ['frame'],
        ),
      ),
    ).toEqual(['scroll -10,-40', 'scroll 5,0 zoom 2', 'scroll 0,0']);
  });
});

describe('getAnchoredScroll', () => {
  test.each([
    ['100 % to 400 %', { x: 40, y: 0 }, { x: 100, y: 60 }, 1, 4, 340, 180],
    ['400 % to 200 %', { x: 340, y: 180 }, { x: 400, y: 240 }, 4, 2, 140, 60],
    [
      '200 % to 100 % at the corner',
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      2,
      1,
      0,
      0,
    ],
    [
      'a half pixel rounds up',
      { x: 0, y: 0 },
      { x: 33.5, y: 33.5 },
      1,
      2,
      34,
      34,
    ],
    ['a part of a pixel', { x: 0, y: 0 }, { x: 33.4, y: 12.6 }, 1, 2, 33, 13],
  ])('%s', (_, scroll, place, from, to, x, y) => {
    expect(getAnchoredScroll(scroll, place, from, to)).toEqual({ x, y });
  });
});
