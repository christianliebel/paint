import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { listenToPagePointer } from '../helpers/app-presses';
import { evaluateTextToolbarVisibility } from '../helpers/evaluate-text-toolbar-visibility';
import { getOwnApp } from '../helpers/own-app';
import {
  bringsToolTips,
  getToolTipPlace,
  ToolTipTimer,
} from '../helpers/tool-tip';
import { updateContext } from '../helpers/update-context';
import type { Point } from '../models/point';
import type { ToolDefinition } from '../models/tool-definition';
import type { MenuBar } from './menu-bar';
import {
  AIRBRUSH,
  BRUSH,
  CURVE,
  ELLIPSE,
  ERASER,
  FREE_FORM_SELECT,
  isEditingTool,
  LINE,
  MAGNIFIER,
  PICK_COLOR,
  POLYGON,
  RECTANGLE,
  ROUNDED_RECTANGLE,
  SELECT,
  TEXT,
  tools,
} from '../tools/all';
import { Tool } from './tool';

/**
 * Returns the pointer's hot spot: the pixel of the page it lies in. The
 * tool tips place themselves by it and take a pointer message at another
 * such pixel for a move, see ToolTipTimer; a move within the same pixel,
 * as fractional coordinates give it, is none (the application's own).
 * Another difference of the application's own: the browser merges the
 * moves of one frame into one pointer message, so moves that end at
 * another pixel and then back at the kept one within a frame begin no new
 * wait, where Windows 95 Paint begins one at every message. The merged
 * moves (coalesced events) are not read.
 */
function getHotSpot(event: PointerEvent): Point {
  return { x: Math.floor(event.clientX), y: Math.floor(event.clientY) };
}

@customElement('paint-tool-box')
export class ToolBox extends LitElement {
  @property() drawingContext = DRAWING_CONTEXT;
  @property({ attribute: false }) tool?: ToolDefinition;
  @state() private toolTip?: { text: string; hotSpot: Point };

  private readonly toolTips = new ToolTipTimer<ToolDefinition>({
    show: (tool, hotSpot) => {
      this.toolTip = { text: tool.tooltip, hotSpot };
      this.getButton(tool)?.tipShown();
    },
    hide: () => (this.toolTip = undefined),
    hearPage: (hear) => this.hearPage(hear),
  });

  constructor() {
    super();
    this.addEventListener('pointermove', (event) => this.onPointerMove(event));
    this.addEventListener('pointerleave', (event) =>
      this.toolTips.leave(false, getHotSpot(event)),
    );
    this.addEventListener('pointerdown', (event) => this.onPointerDown(event), {
      capture: true,
    });
    // Measured in Windows 95 Paint: a press of the right button on a tool
    // button opens no menu. Here no menu opens anywhere on the tool box,
    // also not on the options box below the buttons (not measured there).
    this.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  connectedCallback(): void {
    super.connectedCallback();
    const options = { capture: true };
    this.stopHearingPresses?.();
    this.stopHearingPresses = listenToPagePointer(
      this,
      'pointerdown',
      this.onPagePointerDown,
    );
    window.addEventListener('pointerup', this.onPagePointerUp, options);
    this.app = getOwnApp(this);
    this.app?.addEventListener('menu-bar-active', this.onMenuBarActive);
    this.app?.addEventListener('held-press-cancel', this.onHeldPressCancel);
    const bar = this.app?.shadowRoot?.querySelector<MenuBar>('paint-menu-bar');
    this.toolTips.holdBack(!!bar?.active);
  }

  /** The application whose menu bar holds the tips back, see holdBack(). */
  private app: HTMLElement | null = null;

  /**
   * The menu bar of the application has become active or ended: no tip
   * shows while it is active, see ToolTipTimer.holdBack(), and the buttons'
   * texts come again with their next tips, see Tool.menuBarTookField(). The
   * bar of another application inside this one does not count.
   */
  private readonly onMenuBarActive = (event: Event): void => {
    const [bar] = event.composedPath();
    if (getOwnApp(bar as Node) !== this.app) {
      return;
    }
    for (const button of this.getButtons()) {
      button.menuBarTookField();
    }
    this.toolTips.holdBack((event as CustomEvent<boolean>).detail);
  };

  /** Returns the buttons of this tool box. */
  private getButtons(): Tool[] {
    return [...this.renderRoot.querySelectorAll<Tool>('paint-tool')];
  }

  /**
   * Set while a held press that Esc cancelled with the pointer on a tool
   * button is still held, see onHeldPressCancel().
   */
  private cancelledOver = false;

  /** Sets whether a cancelled press is still held over the buttons. */
  private setCancelledOver(held: boolean): void {
    this.cancelledOver = held;
    for (const button of this.getButtons()) {
      button.heldAfterCancel = held;
    }
  }

  /**
   * Esc has cancelled a held press of the Magnifier by a mouse or a pen
   * with the button still held, see PaintCanvas.dispatchHeldPressCancel():
   * the button under the pointer shows its tip and text as after a rest on
   * it, and at the release the tip goes and the idle text comes back.
   *
   * Measured in Windows 95 Paint (2 of 2): the Magnifier pressed on the
   * picture and dragged onto the Rectangle's button, Esc while held: the
   * Rectangle's text and tip 0.8 seconds later, the button still held;
   * after the release there the idle text and no tip. Not measured: when
   * the tip comes after Esc, here after the tip's delay from the cancel;
   * a move onto another button before the release, which acts here as
   * without a held button (a shown tip gives way to the next button's tip
   * and text at once); the button under the pointer after the release,
   * which acts here as one the pointer has just entered.
   */
  private readonly onHeldPressCancel = (event: Event): void => {
    const [canvas] = event.composedPath();
    if (getOwnApp(canvas as Node) !== this.app) {
      return;
    }
    const { x, y } = (event as CustomEvent<Point>).detail;
    const tool = this.getToolAt(x, y);
    if (tool) {
      this.setCancelledOver(true);
      this.getButton(tool)?.enterAfterCancel();
      this.toolTips.move(tool, { x: Math.floor(x), y: Math.floor(y) });
    }
  };

  static get styles(): CSSResultGroup {
    return css`
      :host {
        display: flex;
        flex-flow: row wrap;
        align-content: flex-start;
        justify-content: center;
      }

      paint-inset-container {
        width: 41px;
        height: 66px;
        margin-top: 3px;
        display: block;
      }

      paint-inset-container * {
        height: 100%;
      }

      paint-tool.unavailable {
        filter: saturate(0%) opacity(50%);
        pointer-events: none;
      }

      /*
       * Measured in Windows 95 Paint: the tool tip has a black frame of one
       * pixel and the background ffffe1, the text is black in the dialogs'
       * font, and there is no shadow. With that font, the tip is 17 pixels
       * high, the text's ink begins 5 pixels right of the frame's left
       * column and 4 rows below its top row, and 4 pixels lie between the
       * last ink column and the right frame column. The space around the
       * text gives that with the main page's font, whose line is 12 pixels
       * high; another font makes the tip as large as its text needs (the
       * application's own). The text keeps its own line height, direction,
       * writing mode and wrapping whatever the page sets.
       */
      .tool-tip {
        position: fixed;
        z-index: calc(var(--z-index-dialog) + 1);
        padding: 2px 2px 1px 4px;
        border: 1px solid black;
        background-color: rgb(255 255 225);
        color: black;
        line-height: normal;
        white-space: nowrap;
        direction: ltr;
        writing-mode: horizontal-tb;
        text-align: left;
        pointer-events: none;
      }
    `;
  }

  render(): TemplateResult {
    return html`
      ${tools.map(
        (tool) =>
          html` <paint-tool
            .tool=${tool}
            .drawingContext=${this.drawingContext}
            role="button"
            aria-label="${tool.tooltip}"
            class="${this.drawingContext?.tool === tool
              ? 'active'
              : ''} ${tool.instance ? '' : 'unavailable'}"
            @click="${() => this.selectTool(tool)}"
          ></paint-tool>`,
      )}
      <paint-inset-container corners="none">
        ${this.getToolHtml(this.drawingContext.tool)}
      </paint-inset-container>
      <div class="tool-tip" aria-hidden="true" ?hidden="${!this.toolTip}">
        ${this.toolTip?.text}
      </div>
    `;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    const options = { capture: true };
    this.stopHearingPresses?.();
    this.stopHearingPresses = undefined;
    window.removeEventListener('pointerup', this.onPagePointerUp, options);
    this.app?.removeEventListener('menu-bar-active', this.onMenuBarActive);
    this.app?.removeEventListener('held-press-cancel', this.onHeldPressCancel);
    this.app = null;
    this.toolTips.reset();
  }

  protected updated(): void {
    const tip = this.renderRoot.querySelector<HTMLElement>('.tool-tip');
    if (tip && this.toolTip) {
      this.placeToolTip(tip, this.toolTip.hotSpot);
    }
  }

  /**
   * Puts the tool tip at its place in the page's pixels, see
   * getToolTipPlace(). A moved, scaled or zoomed parent moves where a fixed
   * element begins and scales its offsets, so the tip is measured at two
   * offsets first and the place is reached through what they show. A
   * rotated or skewed parent is not followed.
   */
  private placeToolTip(tip: HTMLElement, hotSpot: Point): void {
    const probe = 100;
    const moveTo = (left: number, top: number): void => {
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    };
    moveTo(0, 0);
    const origin = tip.getBoundingClientRect();
    moveTo(probe, probe);
    const moved = tip.getBoundingClientRect();
    const scaleX = (moved.left - origin.left) / probe || 1;
    const scaleY = (moved.top - origin.top) / probe || 1;
    const place = getToolTipPlace(hotSpot, origin, this.getToolTipBounds());
    moveTo((place.x - origin.left) / scaleX, (place.y - origin.top) / scaleY);
  }

  /**
   * A button of the pointer was pressed on the tool box.
   *
   * Measured in Windows 95 Paint: a press of the right button on a tool
   * keeps its tip, shown or waiting, and chooses nothing.
   *
   * Measured, not built: in Windows 95 Paint a press of the middle button
   * on a tool button chose nothing, and the tool's tip showed while it was
   * held (two runs each, on the docked and on the floating tool box); here
   * a middle press chooses nothing either, but stops the tip as a left
   * press does.
   *
   * The button's text in the status bar shows at once at a press of any
   * button on a tool button, also where the press stops the tip, see
   * ToolButtonHint.press() (not measured, as before).
   */
  private onPointerDown(event: PointerEvent): void {
    if (event.button !== 2) {
      this.toolTips.press();
    }
  }

  /** Set while a button of the pointer is held that was pressed here. */
  private pressedHere = false;

  /** Stops hearing the presses of the page, see onPagePointerDown. */
  private stopHearingPresses?: () => void;

  /**
   * A button of the pointer was pressed somewhere on the page: heard before
   * the rest of the page, also where the application lies in a closed
   * shadow root, see listenToPagePointer(): a press beside the application
   * there is heard only once it has gone through the page.
   */
  private readonly onPagePointerDown = (event: PointerEvent): void => {
    this.pressedHere = event.composedPath().includes(this);
  };

  /**
   * A button of the pointer was released somewhere on the page.
   *
   * Measured in Windows 95 Paint: with the left button pressed on the
   * picture, held onto a tool button and released there without a move, the
   * tip comes after the delay. Pressed on a tool button instead and
   * released on another one, no tip comes.
   *
   * Not measured: a press elsewhere off the tool box counts like one on the
   * picture, also one on a tool button of another application on the page
   * (the tip after the delay); one elsewhere on the tool box like one on a
   * tool button; the release of another button brings no tip.
   */
  private readonly onPagePointerUp = (event: PointerEvent): void => {
    const pressedHere = this.pressedHere;
    this.pressedHere = false;
    if (this.cancelledOver && event.buttons === 0) {
      this.setCancelledOver(false);
      this.toolTips.leave(false, getHotSpot(event));
      const tool = this.getToolAt(event.clientX, event.clientY);
      if (tool) {
        this.getButton(tool)?.releaseAfterCancel();
      }
      return;
    }
    if (
      pressedHere ||
      event.button !== 0 ||
      event.buttons !== 0 ||
      !bringsToolTips(event.pointerType)
    ) {
      return;
    }

    // The picture holds the pointer while its button is held, so the
    // release does not reach the button below it.
    const tool = this.getToolAt(event.clientX, event.clientY);
    if (tool) {
      this.toolTips.move(tool, getHotSpot(event));
    }
  };

  /** Returns the button of this tool box for the given tool, if any. */
  private getButton(tool: ToolDefinition): Tool | undefined {
    return this.getButtons().find((button) => button.tool === tool);
  }

  /**
   * Returns the tool of the button of this tool box that lies on top at
   * the given point of the page, if any.
   */
  private getToolAt(x: number, y: number): ToolDefinition | undefined {
    const hit =
      this.renderRoot instanceof ShadowRoot
        ? this.renderRoot.elementFromPoint(x, y)
        : null;
    return hit instanceof Tool && hit.parentNode === this.renderRoot
      ? hit.tool
      : undefined;
  }

  /**
   * The pointer moved: over a tool button or off the buttons. A finger
   * brings no tool tip, see bringsToolTips().
   *
   * Measured in Windows 95 Paint: a move while a button of the pointer is
   * held brings no tip, pressed on the picture or on a tool button; held
   * from a tool button onto another one, that one counts as pressed. The
   * options box below the buttons keeps a tip that showed for the next
   * button, the empty part of the tool box does not, see ToolTipTimer.
   */
  private onPointerMove(event: PointerEvent): void {
    if (!bringsToolTips(event.pointerType)) {
      return;
    }

    const path = event.composedPath();
    const button = path.find(
      (target): target is Tool => target instanceof Tool,
    );
    if (event.buttons !== 0 && !this.cancelledOver) {
      if (this.pressedHere) {
        this.toolTips.drag(button?.tool);
      }
    } else if (button) {
      this.toolTips.move(button.tool, getHotSpot(event));
    } else {
      const options = this.renderRoot.querySelector('paint-inset-container');
      this.toolTips.leave(
        !!options && path.includes(options),
        getHotSpot(event),
      );
    }
  }

  private readonly onKeyDown = (): void => this.toolTips.key();
  private readonly onResize = (): void => this.toolTips.reset();
  private readonly onScroll = (event: Event): void => {
    if (this.isMovedBy(event.target)) {
      this.toolTips.reset();
    }
  };
  private scrollTargets: EventTarget[] = [];

  /**
   * Returns whether a scroll of the given target moves the tool box: the
   * page itself, or an element that holds the tool box, in its own tree or
   * in a tree around it. Other scrolls, such as one of the picture or of a
   * part of the page beside the component, leave the buttons in place.
   * Known gaps: a page scroll counts although the component is fixed or
   * sticky and stays in place, and a scrolling element of a foreign shadow
   * tree that holds the component only through a slot is not heard, so the
   * tip stays until the pointer moves.
   */
  private isMovedBy(target: EventTarget | null): boolean {
    if (target instanceof Document) {
      return true;
    }
    const held = [this, ...this.getShadowRoots().map((root) => root.host)];
    return (
      target instanceof Element && held.some((node) => target.contains(node))
    );
  }

  /**
   * Hears the keys, the scrolls and the resizing of the page while a tool
   * tip waits to show or shows, see ToolTipTimer. A scroll is not composed,
   * so the shadow roots around the tool box are heard as well as the page;
   * only a scroll that moves the tool box counts, see isMovedBy(). Not
   * measured: a resize, which may move the buttons, counts like such a
   * scroll.
   */
  private hearPage(hear: boolean): void {
    const page = this.ownerDocument.defaultView;
    const listening = this.scrollTargets.length > 0;
    if (!page || hear === listening) {
      return;
    }

    const options = { capture: true };
    if (hear) {
      this.scrollTargets = [page, ...this.getShadowRoots()];
    }
    const listen = hear ? 'addEventListener' : 'removeEventListener';
    page[listen]('keydown', this.onKeyDown, options);
    page[listen]('resize', this.onResize, options);
    for (const target of this.scrollTargets) {
      target[listen]('scroll', this.onScroll, options);
    }
    if (!hear) {
      this.scrollTargets = [];
    }
  }

  /**
   * Returns the part of the page in which a tool tip lies: the application's
   * box, as far as it is seen.
   */
  private getToolTipBounds(): {
    left: number;
    top: number;
    right: number;
    bottom: number;
  } {
    const page = this.ownerDocument.documentElement;
    const bounds = {
      left: 0,
      top: 0,
      right: page.clientWidth,
      bottom: page.clientHeight,
    };
    const app = this.getApp();
    if (app) {
      const box = app.getBoundingClientRect();
      bounds.left = Math.max(bounds.left, box.left);
      bounds.top = Math.max(bounds.top, box.top);
      bounds.right = Math.min(bounds.right, box.right);
      bounds.bottom = Math.min(bounds.bottom, box.bottom);
    }
    return bounds;
  }

  /**
   * Returns the application this tool box belongs to: the nearest paint-app
   * around it, through the shadow roots of the windows.
   */
  private getApp(): Element | undefined {
    return this.getShadowRoots().find(
      (root) => root.host.localName === 'paint-app',
    )?.host;
  }

  /**
   * Returns the shadow roots around the tool box, the nearest first.
   */
  private getShadowRoots(): ShadowRoot[] {
    const roots: ShadowRoot[] = [];
    let root = this.getRootNode();
    while (root instanceof ShadowRoot) {
      roots.push(root);
      root = root.host.getRootNode();
    }
    return roots;
  }

  selectTool(tool: ToolDefinition): void {
    // Measured in Windows 95 Paint: while the picture is enlarged, the Text
    // tool cannot be chosen. Its button can be pressed, but the tool that was
    // chosen stays chosen.
    if (tool === TEXT && this.drawingContext.magnifierSize !== 1) {
      return;
    }

    this.drawingContext.text.active = false;
    evaluateTextToolbarVisibility(this.drawingContext);

    if (isEditingTool(this.drawingContext.tool)) {
      this.drawingContext.previousEditingTool = this.drawingContext.tool;
    }

    // Special case: Clicking pick color or magnifier twice resets to previous editing tool.
    if (
      this.drawingContext.tool === tool &&
      [PICK_COLOR, MAGNIFIER].includes(tool)
    ) {
      this.drawingContext.tool = this.drawingContext.previousEditingTool;
    } else {
      this.drawingContext.tool = tool;
    }

    updateContext(this);
  }

  getToolHtml(tool: ToolDefinition): TemplateResult | '' {
    if (PICK_COLOR === tool) {
      return html` <paint-tool-color-preview
        .drawingContext="${this.drawingContext}"
      ></paint-tool-color-preview>`;
    }

    if ([LINE, CURVE].includes(tool)) {
      return html` <paint-tool-line-width
        .drawingContext="${this.drawingContext}"
      ></paint-tool-line-width>`;
    }

    if ([RECTANGLE, ELLIPSE, POLYGON, ROUNDED_RECTANGLE].includes(tool)) {
      return html` <paint-tool-fill-style
        .drawingContext="${this.drawingContext}"
      ></paint-tool-fill-style>`;
    }

    if ([FREE_FORM_SELECT, SELECT, TEXT].includes(tool)) {
      return html` <paint-tool-draw-opaque
        .drawingContext="${this.drawingContext}"
      ></paint-tool-draw-opaque>`;
    }

    if (ERASER === tool) {
      return html` <paint-tool-eraser-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-eraser-size>`;
    }

    if (BRUSH === tool) {
      return html` <paint-tool-brush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-brush>`;
    }

    if (AIRBRUSH === tool) {
      return html` <paint-tool-airbrush
        .drawingContext="${this.drawingContext}"
      ></paint-tool-airbrush>`;
    }

    if (MAGNIFIER === tool) {
      return html` <paint-tool-magnifier-size
        .drawingContext="${this.drawingContext}"
      ></paint-tool-magnifier-size>`;
    }

    return '';
  }
}
