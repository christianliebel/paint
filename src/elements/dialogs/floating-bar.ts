import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../../data/drawing-context';
import {
  getActiveToolWindow,
  isPaintActive,
  onActivity,
} from '../../helpers/active-window';
import { getWindowRoom, onAreaResize } from '../../helpers/app-room';
import {
  type BarHost,
  getShownBarPlace,
  isOnBarControl,
  startBarDrag,
} from '../../helpers/bar-drag';
import {
  type Bar,
  BAR_SIZE,
  getBarPlaceKey,
  getFloatingWindow,
  keepBarReachable,
} from '../../helpers/floating-bars';
import { isDialogOpen } from '../../helpers/dialog';
import { inlineStyle } from '../../helpers/inline-style';
import { setBarShown, storeBars } from '../../helpers/stored-bars';
import { updateContext } from '../../helpers/update-context';
import type { Point } from '../../models/point';
import type { WindowMover } from '../window/window';

/**
 * The window of a floating bar: the tool box or the colour box after it was
 * dragged off its place, see getBarOutline().
 *
 * Measured in Windows 95 Paint: a tool window titled "Tools" or "Colors"
 * with the frame of the thumbnail window, a small title bar and a close
 * button, of the bar's size plus the frame (65 by 293 and 263 by 71 pixels).
 * The bar keeps its look and works as it does docked: a click chooses a tool
 * or a colour, the options of a tool show under the tools. Its title is navy
 * like Paint's own, also after a click into it, and the keys still act on
 * the picture. The title, the frame and the free area move it with an
 * outline, not at once, and dock it again; a double click on the title does
 * nothing. The close button hides it,
 * like View > Tool Box (Color Box), which shows it again at the same place.
 * The right button on the title opens the menu of the title bar (Move,
 * Size, Close), see WindowTitleMenu. The title is grey while Paint's own
 * window is not the active one, see isPaintActive().
 */
@customElement('paint-dialog-floating-bar')
export class FloatingBarDialog extends LitElement {
  @property({ type: Object }) drawingContext = DRAWING_CONTEXT;
  @property() bar: Bar = 'toolBox';

  static get styles(): CSSResultGroup {
    return css`
      paint-window {
        top: 0;
        left: 0;
        /* Below the menus, which open over it. */
        z-index: calc(var(--z-index-menu) - 1);
        touch-action: none;
      }

      /* One silver row below the title bar. */
      .content {
        margin-top: 1px;
        overflow: hidden;
      }

      /*
       * Measured in Windows 95 Paint: the bar lies 3 columns and 19 rows
       * inside the window, so the window's silver row and its title bar's
       * last row cover the first two rows of the tool box, as the line at
       * the top of its column does while it is docked.
       */
      paint-tool-box {
        margin-top: -2px;
        height: 271px;
      }

      paint-color-box {
        margin-top: 7px;
      }
    `;
  }

  /**
   * Shows the window anew when the page or the application changes its
   * size: it stays where it can be reached, see getShownBarPlace().
   */
  private readonly resize = (): void => this.requestUpdate();
  private stopHearingActivity?: () => void;
  private stopHearingArea?: () => void;

  /**
   * Moves the window from the menu of its title bar: the bar floats at the
   * new place, where it can be reached, see keepBarReachable(), and keeps
   * it once the move has ended.
   */
  private readonly mover: WindowMover = {
    getPlace: (): Point => {
      const place = getShownBarPlace(this.getHost(), this.bar);
      return place.docked ? { x: 0, y: 0 } : { x: place.x, y: place.y };
    },
    setPlace: ({ x, y }: Point, done: boolean): void => {
      const { view } = this.drawingContext;
      view[getBarPlaceKey(this.bar)] = keepBarReachable(
        this.bar,
        { docked: false, x, y },
        0,
        getWindowRoom(this.getHost()),
      );
      if (done) {
        storeBars(view);
      }
      updateContext(this);
    },
  };

  connectedCallback(): void {
    super.connectedCallback();
    globalThis.addEventListener('resize', this.resize);
    this.stopHearingArea = onAreaResize(this, this.resize);
    this.stopHearingActivity = onActivity(() => this.requestUpdate());
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    globalThis.removeEventListener('resize', this.resize);
    this.stopHearingArea?.();
    this.stopHearingActivity?.();
  }

  /**
   * Starts a drag of the window with the left button, see startBarDrag(), by
   * its title, its frame or the free area of the bar, but not on its close
   * button or a control of the bar. Heard before the title hears of the
   * press, which would move the window at once: no other button moves it.
   *
   * Measured in Windows 95 Paint: a press on the free area or on the frame
   * takes the window like its title: the thick outline shows at once, moves
   * with the pointer, and the window moves or docks at the release. The
   * frame does not resize the window, and the pointer stays the arrow over
   * it. The right button on the title opens the menu of the title bar (Move,
   * Size, Close), see Window, and moves nothing; on the free area the right
   * button and a double click do nothing.
   */
  private onPointerDown(event: PointerEvent): void {
    const onButton = event
      .composedPath()
      .some(
        (target) =>
          target instanceof Element &&
          target.matches('paint-window-title-bar-button'),
      );
    if (onButton || isOnBarControl(event)) {
      return;
    }

    if (event.button === 0) {
      startBarDrag(this.getHost(), this.bar, event);
    } else {
      event.stopPropagation();
    }
  }

  /**
   * Returns the application's element, which lays out the bars.
   */
  private getHost(): BarHost {
    return (this.getRootNode() as ShadowRoot).host as BarHost;
  }

  /**
   * Hides the bar, which keeps its place for the next time it shows.
   */
  private hide(): void {
    setBarShown(this.drawingContext, this.bar, false);
    updateContext(this);
  }

  render(): TemplateResult {
    const place = getShownBarPlace(this.getHost(), this.bar);
    const position = place.docked ? { x: 0, y: 0 } : place;
    const { width, height } = getFloatingWindow({
      ...position,
      ...BAR_SIZE[this.bar],
    });
    return html`
      <paint-window
        caption="${this.bar === 'toolBox' ? 'Tools' : 'Colors'}"
        tool
        bar
        close
        ?inactive="${!isPaintActive(
          isDialogOpen(this) ? 1 : 0,
          getActiveToolWindow(),
        )}"
        .mover="${this.mover}"
        style="${inlineStyle({
          transform: `translate(${position.x}px, ${position.y}px)`,
          width: `${width}px`,
          height: `${height}px`,
        })}"
        @pointerdown="${{
          handleEvent: (event: PointerEvent) => this.onPointerDown(event),
          capture: true,
        }}"
        @contextmenu="${(event: Event) => event.preventDefault()}"
        @close="${this.hide}"
      >
        <div class="content">
          ${
            this.bar === 'toolBox'
              ? html`<paint-tool-box
                  .drawingContext="${this.drawingContext}"
                ></paint-tool-box>`
              : html`<paint-color-box
                  .drawingContext="${this.drawingContext}"
                ></paint-color-box>`
          }
        </div>
      </paint-window>
    `;
  }
}
