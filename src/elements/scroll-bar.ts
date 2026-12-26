import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  nothing,
  PropertyValues,
  svg,
  TemplateResult,
} from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { inlineStyle } from '../helpers/inline-style';
import {
  clampPosition,
  getArrowLength,
  getArrowStep,
  getKeyPosition,
  getMaxPosition,
  getPageStep,
  getPositionFromThumbOffset,
  getThumb,
  getTrackDirection,
  ScrollMetrics,
  SCROLL_BAR_SIZE,
  Thumb,
  THUMB_DRAG_REACH,
} from '../helpers/scroll-bar';

/**
 * How long an arrow button or the track has to be held before the press
 * repeats, in milliseconds. Measured in Windows 95 Paint, as exactly as the
 * clock of a virtual machine allows: an arrow that is held for less than
 * about 0.4 seconds scrolls one step.
 */
const FIRST_REPEAT_DELAY = 400;

/**
 * How often a held arrow button or track repeats its press, in milliseconds.
 * Measured in Windows 95 Paint: about 16 steps in a second.
 */
const REPEAT_INTERVAL = 60;

/**
 * The parts of a bar a press can hit: the arrow button at the start (up or
 * left), the one at the end, the track before or after the thumb, and the
 * thumb.
 */
type Part = 'start' | 'end' | 'track-before' | 'track-after' | 'thumb';

/**
 * A thumb that is being dragged: where the pointer and the thumb were when
 * the drag began, and where the picture was. The picture may have been
 * between two positions the bar can ask for, scrolled there by other means.
 */
interface ThumbDrag {
  pointer: number;
  offset: number;
  position: number;
}

/**
 * A scroll bar in the look of Windows 95: an arrow button at either end, and
 * a track between them with a thumb that shows which part of the picture is
 * visible. The bar only shows the position it is given and asks for another
 * one with a "scroll-position" event, whose detail is the position wanted.
 * The element that scrolls decides and gives the bar the new position.
 */
@customElement('paint-scroll-bar')
export class ScrollBar extends LitElement {
  @property({ reflect: true }) orientation: 'horizontal' | 'vertical' =
    'vertical';
  /**
   * How far the picture is scrolled, in the unit the bar counts in: for the
   * picture, a pixel of it.
   */
  @property({ attribute: false }) position = 0;
  /**
   * How much of the picture shows, in that unit.
   */
  @property({ attribute: false }) visible = 0;
  /**
   * How large the picture is with its margin, in that unit.
   */
  @property({ attribute: false }) content = 0;
  /**
   * Whether the bar shows no thumb and does nothing when it is pressed.
   * Measured in Windows 95 Paint: while a box for a text is open, both bars
   * lose their thumbs, and their arrows neither scroll nor end the text.
   */
  @property({ type: Boolean, reflect: true }) frozen = false;
  /**
   * Whether the bar has nothing to scroll and shows it: its arrows grey
   * and embossed, no thumb, and a press does nothing. Measured in Windows
   * 95 Paint, on the help's Find tab: a list whose rows all fit keeps its
   * bar in this look. The picture's bars never show it.
   */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /**
   * How far a press of an arrow button scrolls, in that unit, where it is
   * not Paint's own rule for the picture, see getArrowStep(): one row in a
   * list box.
   */
  @property({ attribute: false }) arrowStep?: number;
  /**
   * How far a press in the track scrolls, in that unit, where it is not
   * Paint's own rule for the picture, see getPageStep().
   */
  @property({ attribute: false }) pageStep?: number;

  /**
   * The length of the bar, in pixels of the screen.
   */
  @state() private length = 0;
  /**
   * The part a press has hit while the button is held.
   */
  @state() private pressedPart?: Part;
  /**
   * Where the pointer is while a press is held, in pixels of the screen
   * counted from the upper left corner of the bar.
   */
  @state() private pointer?: { along: number; across: number };
  /**
   * Where the thumb lies while it is dragged.
   */
  @state() private dragOffset?: number;
  private drag?: ThumbDrag;
  /**
   * The pointer that holds the bar. What other pointers do meanwhile, a
   * second finger for example, is not the bar's business.
   */
  private pointerId?: number;
  private repeatTimer?: ReturnType<typeof setTimeout>;
  private readonly resizeObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    this.length = Math.round(this.isVertical ? height : width);
  });

  static get styles(): CSSResultGroup {
    return css`
      :host {
        display: flex;
        background-color: var(--button-face);
        color: var(--button-text);
        touch-action: none;
      }

      :host([orientation='vertical']) {
        flex-direction: column;
        width: 16px;
      }

      :host([orientation='horizontal']) {
        height: 16px;
      }

      /* A bar that is used with the keyboard shows that it has the focus. */
      :host(:focus-visible) {
        outline: 1px dotted var(--button-text);
        outline-offset: -2px;
      }

      /*
       * Measured in Windows 95 Paint: the arrow buttons and the thumb are
       * raised. They are the button face with a light line along the top
       * and the left of their inner edge, a dark one along the bottom and
       * the right, and the darkest color along the bottom and the right of
       * their outer edge. The outer edge is the light edge colour along the
       * top and the left (at True Color). The bottom and the right reach
       * into the corners.
       */
      div.button,
      div.thumb {
        box-sizing: border-box;
        background-color: var(--button-face);
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-light);
      }

      div.button {
        flex: none;
        overflow: hidden;
      }

      :host([orientation='vertical']) div.button {
        width: 16px;
      }

      :host([orientation='horizontal']) div.button {
        height: 16px;
      }

      /*
       * Measured in Windows 95 Paint: a button that is held down is flat
       * with a dark line around it, and its arrow lies one pixel further
       * right and one further down.
       */
      div.button.pressed {
        box-shadow: inset 0 0 0 1px var(--button-dark);
      }

      div.button.pressed svg {
        transform: translate(1px, 1px);
      }

      /*
       * A grey arrow with a light copy one pixel right of and below it, as
       * the measured picture of a disabled list's bar shows.
       */
      :host([disabled]) svg {
        fill: var(--button-dark);
      }

      svg path.emboss {
        fill: var(--button-light);
        transform: translate(1px, 1px);
      }

      svg {
        display: block;
        width: 16px;
        height: 16px;
        fill: currentColor;
        shape-rendering: crispEdges;
      }

      /*
       * The track is a chessboard of single pixels in the button face and
       * the light color. Measured in Windows 95 Paint: in both bars, the
       * light color lies on the pixels whose column and row on the screen
       * add up to an even number. Here the columns and rows are counted in
       * the window of the browser.
       */
      div.track {
        flex: 1;
        position: relative;
        min-width: 0;
        min-height: 0;
        background-image: conic-gradient(
          var(--button-face) 25%,
          var(--button-light) 0 50%,
          var(--button-face) 0 75%,
          var(--button-light) 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }

      div.thumb,
      div.held-track {
        position: absolute;
      }

      :host([orientation='vertical']) div.thumb,
      :host([orientation='vertical']) div.held-track {
        left: 0;
        width: 100%;
      }

      :host([orientation='horizontal']) div.thumb,
      :host([orientation='horizontal']) div.held-track {
        top: 0;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint: the part of the track that is held
       * down, from the thumb to the end of the track, shows the chessboard
       * in the darkest color where it is light otherwise, and in the dark
       * color where it has the button face.
       */
      div.held-track {
        background-image: conic-gradient(
          var(--button-dark) 25%,
          var(--button-darker) 0 50%,
          var(--button-dark) 0 75%,
          var(--button-darker) 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }
    `;
  }

  private get isVertical(): boolean {
    return this.orientation === 'vertical';
  }

  private get metrics(): ScrollMetrics {
    const { position, visible, content } = this;
    return { position, visible, content };
  }

  private get arrowLength(): number {
    return getArrowLength(this.length);
  }

  private get trackLength(): number {
    return Math.max(0, this.length - 2 * this.arrowLength);
  }

  private get thumb(): Thumb | undefined {
    if (this.frozen || this.disabled) {
      return undefined;
    }

    const thumb = getThumb(this.trackLength, this.metrics);
    if (thumb && this.dragOffset !== undefined) {
      return { ...thumb, offset: this.dragOffset };
    }
    return thumb;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', 'scrollbar');
    // The bar can be reached and used with the keyboard. A press of the
    // pointer does not give it the focus, see onPointerDown().
    this.tabIndex = 0;
    this.resizeObserver.observe(this);
    this.addEventListener('keydown', this.onKeyDown);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('pointermove', this.onPointerMove);
    this.addEventListener('pointerup', this.onPointerUp);
    this.addEventListener('pointercancel', this.onPointerUp);
    this.addEventListener('lostpointercapture', this.onPointerUp);
    this.addEventListener('contextmenu', this.onContextMenu);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver.disconnect();
    this.endPress();
  }

  /**
   * Tells assistive technology which way the bar lies and how far the
   * picture is scrolled. The element that uses the bar names the area it
   * scrolls with aria-controls.
   */
  updated(changedProperties: PropertyValues): void {
    if (changedProperties.has('orientation')) {
      this.setAttribute('aria-orientation', this.orientation);
    }
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', `${getMaxPosition(this.metrics)}`);
    this.setAttribute(
      'aria-valuenow',
      `${clampPosition(this.position, this.metrics)}`,
    );
  }

  /**
   * Draws the bar. Every pixel of an arrow is one CSS pixel. Measured in
   * Windows 95 Paint: the arrows are triangles of four rows of 1, 3, 5 and
   * 7 pixels, or of four columns. The arrows of the vertical bar begin in
   * the seventh row of their button and in its fifth column. The left arrow
   * begins in the sixth column of its button and the right arrow in the
   * seventh, both in the fifth row.
   */
  render(): TemplateResult {
    const vertical = this.isVertical;
    return html`
      ${this.renderButton(
        'start',
        vertical
          ? 'M7,6h1v1h1v1h1v1h1v1H4V9h1V8h1V7h1z'
          : 'M8,4h1v7H8V10H7V9H6V8H5V7h1V6h1V5h1z',
      )}
      <div class="track">${this.renderHeldTrack()} ${this.renderThumb()}</div>
      ${this.renderButton(
        'end',
        vertical
          ? 'M4,6h7v1h-1v1H9v1H8v1H7V9H6V8H5V7H4z'
          : 'M6,4h1v1h1v1h1v1h1v1H9v1H8v1H7v1H6z',
      )}
    `;
  }

  private renderButton(part: 'start' | 'end', arrow: string): TemplateResult {
    const style = inlineStyle({
      [this.isVertical ? 'height' : 'width']: `${this.arrowLength}px`,
    });
    const pressed = this.pressedPart === part && this.isPressOver(part);
    return html`
      <div class="button ${pressed ? 'pressed' : ''}" style="${style}">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          ${this.disabled ? svg`<path class="emboss" d="${arrow}" />` : nothing}
          <path d="${arrow}" />
        </svg>
      </div>
    `;
  }

  private renderThumb(): TemplateResult {
    const { thumb } = this;
    if (!thumb) {
      return html``;
    }

    return html`<div
      class="thumb"
      style="${inlineStyle(this.getTrackSpan(thumb.offset, thumb.length))}"
    ></div>`;
  }

  /**
   * Draws the part of the track that is held down, from the thumb to the
   * end of the track towards the pointer.
   */
  private renderHeldTrack(): TemplateResult {
    const { pressedPart, thumb } = this;
    const isTrack =
      pressedPart === 'track-before' || pressedPart === 'track-after';
    if (!thumb || !isTrack || !this.isPressOver(pressedPart)) {
      return html``;
    }

    const span =
      pressedPart === 'track-before'
        ? this.getTrackSpan(0, thumb.offset)
        : this.getTrackSpan(
            thumb.offset + thumb.length,
            this.trackLength - thumb.offset - thumb.length,
          );
    return html`<div class="held-track" style="${inlineStyle(span)}"></div>`;
  }

  /**
   * Returns the style of a part of the track that begins at the given
   * offset and has the given length.
   */
  private getTrackSpan(offset: number, length: number): Record<string, string> {
    return this.isVertical
      ? { top: `${offset}px`, height: `${length}px` }
      : { left: `${offset}px`, width: `${length}px` };
  }

  /**
   * Returns which part of the bar lies under the given position, counted
   * along the bar from its start.
   */
  private getPart(along: number): Part {
    const { arrowLength } = this;
    if (along < arrowLength) {
      return 'start';
    }
    if (along >= this.length - arrowLength) {
      return 'end';
    }

    const thumb = getThumb(this.trackLength, this.metrics);
    const direction = thumb ? getTrackDirection(along - arrowLength, thumb) : 0;
    if (direction === 0) {
      return thumb ? 'thumb' : 'track-after';
    }
    return direction < 0 ? 'track-before' : 'track-after';
  }

  /**
   * Returns whether the pointer is on the given part of the bar, which keeps
   * a held button or track going.
   */
  private isPressOver(part: Part): boolean {
    const { pointer } = this;
    if (!pointer) {
      return false;
    }

    const isOnBar =
      pointer.across >= 0 &&
      pointer.across < SCROLL_BAR_SIZE &&
      pointer.along >= 0 &&
      pointer.along < this.length;
    return isOnBar && this.getPart(pointer.along) === part;
  }

  /**
   * Returns where the pointer is, counted from the upper left corner of the
   * bar along it and across it.
   */
  private getPointer({ clientX, clientY }: PointerEvent): {
    along: number;
    across: number;
  } {
    const { left, top } = this.getBoundingClientRect();
    const x = clientX - left;
    const y = clientY - top;
    return this.isVertical ? { along: y, across: x } : { along: x, across: y };
  }

  /**
   * Starts what a press of the primary button does on the part it hits.
   * The press never reaches the picture. Measured in Windows 95 Paint: the
   * right button does nothing on a bar and opens no menu.
   */
  private readonly onPointerDown = (event: PointerEvent): void => {
    event.preventDefault();
    if (
      event.button !== 0 ||
      this.pressedPart ||
      this.frozen ||
      this.disabled
    ) {
      return;
    }

    this.pointerId = event.pointerId;
    this.setPointerCapture(event.pointerId);
    this.pointer = this.getPointer(event);
    const part = this.getPart(this.pointer.along);
    this.pressedPart = part;
    if (part === 'thumb') {
      const thumb = getThumb(this.trackLength, this.metrics);
      this.drag = {
        pointer: this.pointer.along,
        offset: thumb?.offset ?? 0,
        position: this.position,
      };
      return;
    }

    this.step();
    this.repeatTimer = setTimeout(() => this.repeat(), FIRST_REPEAT_DELAY);
  };

  private repeat(): void {
    this.step();
    this.repeatTimer = setTimeout(() => this.repeat(), REPEAT_INTERVAL);
  }

  /**
   * Scrolls one step for the held button or track, if the pointer is still
   * on it. A held track stops when the thumb has reached the pointer.
   */
  private step(): void {
    const { pressedPart } = this;
    if (!pressedPart || !this.isPressOver(pressedPart)) {
      return;
    }

    const isArrow = pressedPart === 'start' || pressedPart === 'end';
    const distance = isArrow
      ? (this.arrowStep ?? getArrowStep(this.metrics))
      : (this.pageStep ?? getPageStep(this.metrics));
    const isBackwards =
      pressedPart === 'start' || pressedPart === 'track-before';
    this.requestPosition(this.position + (isBackwards ? -distance : distance));
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.pressedPart || event.pointerId !== this.pointerId) {
      return;
    }

    // The drawing tools do not follow a pointer that holds the bar.
    event.stopPropagation();
    // A mouse button that is released while another one is still held
    // arrives as a move. The press ends with its own button.
    if ((event.buttons & 1) === 0) {
      this.endPress();
      return;
    }

    this.pointer = this.getPointer(event);
    if (this.drag) {
      this.moveThumb(this.drag, this.pointer);
    }
  };

  /**
   * Moves the thumb with the pointer, and the picture with it. A pointer
   * too far away from the bar puts both back where the drag began.
   */
  private moveThumb(
    drag: ThumbDrag,
    pointer: { along: number; across: number },
  ): void {
    const thumb = getThumb(this.trackLength, this.metrics);
    if (!thumb) {
      return;
    }

    const reachAcross = THUMB_DRAG_REACH.across * SCROLL_BAR_SIZE;
    const reachAlong = THUMB_DRAG_REACH.along * SCROLL_BAR_SIZE;
    const isNear =
      pointer.across >= -reachAcross &&
      pointer.across < SCROLL_BAR_SIZE + reachAcross &&
      pointer.along >= -reachAlong &&
      pointer.along < this.length + reachAlong;
    if (!isNear) {
      this.dragOffset = drag.offset;
      this.restorePosition(drag.position);
      return;
    }

    const room = this.trackLength - thumb.length;
    const offset = drag.offset + pointer.along - drag.pointer;
    this.dragOffset = Math.min(room, Math.max(0, Math.round(offset)));
    // Several positions share a pixel of the track. A thumb that lies where
    // it lay when the drag began has not scrolled the picture: the pointer
    // may have moved across the bar only.
    if (this.dragOffset === drag.offset) {
      this.restorePosition(drag.position);
      return;
    }

    this.requestPosition(
      getPositionFromThumbOffset(
        this.dragOffset,
        this.trackLength,
        thumb.length,
        this.metrics,
      ),
    );
  }

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (this.pressedPart && event.pointerId === this.pointerId) {
      event.stopPropagation();
      this.endPress();
    }
  };

  /**
   * Scrolls with the keys while the bar has the focus, see getKeyPosition().
   * Keys with Ctrl, Alt or Shift are left to the application.
   */
  private readonly onKeyDown = (event: KeyboardEvent): void => {
    const hasModifier =
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
    if (hasModifier || this.frozen || this.disabled) {
      return;
    }

    const position = getKeyPosition(event.key, this.isVertical, this.metrics);
    if (position !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      this.requestPosition(position);
    }
  };

  /**
   * Ends a press: a held button or track stops, and a dragged thumb is
   * placed for the position the picture has.
   */
  private endPress(): void {
    clearTimeout(this.repeatTimer);
    this.repeatTimer = undefined;
    this.pressedPart = undefined;
    this.pointer = undefined;
    this.drag = undefined;
    this.dragOffset = undefined;
    const { pointerId } = this;
    this.pointerId = undefined;
    if (pointerId !== undefined && this.hasPointerCapture(pointerId)) {
      this.releasePointerCapture(pointerId);
    }
  }

  private readonly onContextMenu = (event: MouseEvent): void => {
    event.preventDefault();
  };

  /**
   * Asks for the picture to be scrolled to the given position, or to the
   * nearest one it can be scrolled to.
   */
  private requestPosition(position: number): void {
    this.restorePosition(clampPosition(position, this.metrics));
  }

  /**
   * Asks for the picture to be scrolled to exactly the given position: the
   * one it was at when a drag began, which need not be a whole number.
   */
  private restorePosition(detail: number): void {
    if (detail !== this.position) {
      this.dispatchEvent(new CustomEvent('scroll-position', { detail }));
    }
  }
}
