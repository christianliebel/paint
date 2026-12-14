import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { stopAtPageEdge } from '../../helpers/page-edge';
import type { Point } from '../../models/point';
import type { PointerPosition } from '../../models/pointer-position';
import { attachHelp, detachHelp } from './window-help';

@customElement('paint-window')
export class Window extends LitElement {
  @property({ type: String }) caption = '';
  @property({ type: Boolean }) help = false;
  @property({ type: Boolean }) close = false;
  /**
   * Whether the close button is greyed and does nothing.
   */
  @property({ type: Boolean }) closeDisabled = false;
  /**
   * Shows the title bar of a window that does not have the focus.
   */
  @property({ type: Boolean, reflect: true }) inactive = false;

  position: Point = { x: 100, y: 50 };
  mousePosition: PointerPosition | null = null;

  pointerUpListener: (pointerPosition: PointerPosition) => void;
  pointerMoveListener: (pointerPosition: PointerPosition) => void;

  static get styles(): CSSResultGroup {
    return css`
      :host {
        border: 1px solid var(--button-face);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        background-color: var(--button-face);
        display: flex;
        position: absolute;
        z-index: var(--z-index-dialog);
        box-sizing: border-box;
      }

      .wrapper {
        border: 1px solid var(--button-light);
        border-right-color: var(--button-dark);
        border-bottom-color: var(--button-dark);
        padding: 1px;
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      div.title-bar {
        background-color: var(--highlight);
        color: var(--highlight-text);
        height: 18px;
        display: flex;
        font-weight: bold;
        align-items: center;
        box-sizing: border-box;
        padding: 1px 2px;
        margin-bottom: 1px;
      }

      :host([inactive]) div.title-bar {
        background-color: var(--button-dark);
        color: var(--button-face);
      }

      /*
       * A tool window. Measured in Windows 95 Paint, in the Fonts window: the
       * title bar is 15 pixels high, the controls lie right below it, and
       * the close button is 13 by 11 pixels, 2 pixels from its top and its
       * end. The lower and the right edge of the frame cover the corners
       * they share with the upper and the left one.
       */
      :host([tool]) {
        border: 0;
        padding: 1px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face);
      }

      :host([tool]) .wrapper {
        border: 0;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-dark),
          inset 1px 1px var(--button-light);
      }

      :host([tool]) div.title-bar {
        height: 15px;
        font-size: 9px;
        padding: 0 2px 0 3px;
        margin-bottom: 0;
      }

      /*
       * A tool window that can be resized. Measured in Windows 95 Paint, in
       * the thumbnail window: its frame is 4 pixels wide, one more silver
       * row and column inside, and the title is cut off where the window is
       * too narrow for it. The windows of the floating tool box and colour
       * box have the same frame.
       */
      :host([tool][sizable]) .wrapper,
      :host([tool][bar]) .wrapper {
        padding: 3px;
        min-width: 0;
      }

      :host([tool][sizable]) span.title {
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
      }

      div.title-bar span.title {
        flex: 1;
      }

      paint-window-title-bar-button:last-of-type {
        margin-left: 2px;
      }
    `;
  }

  constructor() {
    super();

    this.pointerMoveListener = this.onPointerMove.bind(this);
    this.pointerUpListener = this.onPointerUp.bind(this);
    document.addEventListener('pointermove', this.pointerMoveListener);
    document.addEventListener('pointerup', this.pointerUpListener);

    this.moveWindow();
  }

  render(): TemplateResult {
    return html`
      <div class="wrapper">
        <div class="title-bar" @pointerdown="${this.onPointerDown}">
          <span class="title">${this.caption}</span>
          ${this.help
            ? html`<paint-window-title-bar-button
                help
              ></paint-window-title-bar-button>`
            : ''}
          ${this.close
            ? html`<paint-window-title-bar-button
                close
                ?small="${this.hasAttribute('tool')}"
                ?disabled="${this.closeDisabled}"
                @click="${this.onClose}"
              ></paint-window-title-bar-button>`
            : ''}
        </div>
        <div class="content">
          <slot></slot>
        </div>
      </div>
    `;
  }

  /**
   * Tells assistive technology what the window is: a dialog that lies in
   * front of everything else until it is closed, with the caption as its
   * name. The window of a toolbar is none, and a window that says itself
   * what it is, like that of a message box, keeps that.
   */
  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasAttribute('help')) {
      attachHelp(this);
    }
    if (this.hasAttribute('tool')) {
      return;
    }

    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'dialog');
    }
    this.setAttribute('aria-modal', 'true');
  }

  protected updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (changedProperties.has('caption') && this.hasAttribute('role')) {
      this.setAttribute('aria-label', this.caption);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    detachHelp(this);

    document.removeEventListener('pointermove', this.pointerMoveListener);
    document.removeEventListener('pointerup', this.pointerUpListener);
  }

  onPointerDown({ clientX, clientY }: PointerPosition): void {
    this.mousePosition = { clientX, clientY };
  }

  onPointerMove({ clientX, clientY }: PointerPosition): void {
    if (this.mousePosition) {
      ({ x: clientX, y: clientY } = stopAtPageEdge(
        { x: clientX, y: clientY },
        { width: innerWidth, height: innerHeight },
      ));
      const deltaX = clientX - this.mousePosition.clientX;
      const deltaY = clientY - this.mousePosition.clientY;
      this.position.x = this.position.x + deltaX;
      this.position.y = this.position.y + deltaY;
      this.mousePosition = { clientX, clientY };
      this.moveWindow();
    }
  }

  onPointerUp(): void {
    this.mousePosition = null;
  }

  center(): void {
    const { width, height } = this.getBoundingClientRect();
    // On whole pixels, so that the frame's lines stay sharp. Measured in
    // Windows 95 Paint: the question about black and white, 497 pixels
    // wide on a screen of 800, lay at 152, rounded up from 151.5.
    this.position = {
      x: Math.round((innerWidth - width) / 2),
      y: Math.round((innerHeight - height) / 2),
    };
    this.moveWindow();
  }

  moveWindow(): void {
    this.style.transform = `translate(${this.position.x}px, ${this.position.y}px)`;
  }

  onClose(): void {
    if (this.closeDisabled) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent('close', { bubbles: true, composed: true }),
    );
  }
}
