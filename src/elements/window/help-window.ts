import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import {
  breakHelpText,
  getHelpLineHeight,
  getHelpWindowSize,
  HELP_SHADOW,
  HELP_WINDOW,
  placeHelpWindow,
} from '../../helpers/dialog-help';
import { inlineStyle } from '../../helpers/inline-style';
import type { Box } from '../../models/selection';

/**
 * The small window with the help text of a part of a dialog. Its size
 * follows its text and its place follows the part, see breakHelpText(),
 * getHelpWindowSize() and placeHelpWindow().
 *
 * Measured in Windows 95 Paint: a black line, a line of button face inside
 * it, and a light yellow inside, which Windows 95 shows in 256 colours as
 * white with 5 of every 64 pixels pure yellow; that is (255, 255, 235) on
 * average. Its shadow is the window's box 6 pixels right of and below it,
 * every second pixel of the screen black and the others showing what lies
 * under it, black where x and y add up to an even number. The text is
 * black, about 9 points high. The window lets the pointer through: a press
 * of the left button on it is taken by WindowHelp, see getHelpStep(), and
 * one of the right button goes to the part under it. In Windows 95 the
 * right button opens the window's own menu (Copy, Print Topic...), which is
 * not built here.
 */
@customElement('paint-help-window')
export class HelpWindow extends LitElement {
  @property() text = '';
  /**
   * The box of the part on the page.
   */
  @property({ attribute: false }) partBox?: Box;

  private static canvas?: CanvasRenderingContext2D | null;

  /**
   * Breaks the text again when fonts of the page have arrived: a window
   * shown before its font arrived was measured in another one.
   */
  private readonly fontsListener = (): void => this.requestUpdate();

  connectedCallback(): void {
    super.connectedCallback();
    document.fonts.addEventListener('loadingdone', this.fontsListener);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.fonts.removeEventListener('loadingdone', this.fontsListener);
  }

  static get styles(): CSSResultGroup {
    return css`
      :host {
        display: contents;
      }

      div {
        position: fixed;
        box-sizing: border-box;
        pointer-events: none;
      }

      div.shadow {
        background-image: conic-gradient(
          transparent 0 25%,
          black 0 50%,
          transparent 0 75%,
          black 0
        );
        background-size: 2px 2px;
        background-attachment: fixed;
      }

      div.window {
        border: 1px solid black;
        box-shadow: inset 0 0 0 1px rgb(192 192 192);
        background-color: rgb(255 255 235);
        color: black;
        white-space: nowrap;
        /* Inside the black line: the text's first line lies 7 pixels lower. */
        padding: 7px 0 0 ${HELP_WINDOW.textLeft - 1}px;
      }

      div.window > div {
        position: static;
      }
    `;
  }

  render(): TemplateResult {
    const part = this.partBox;
    if (!part || !this.text) {
      return html``;
    }

    const { measure, lineHeight } = this.getMeasure();
    const lines = breakHelpText(this.text, measure);
    const size = getHelpWindowSize(lines.map(measure), lineHeight);
    const { x, y } = placeHelpWindow(part, size, {
      width: innerWidth,
      height: innerHeight,
    });
    const box = (left: number, top: number) => ({
      left: `${left}px`,
      top: `${top}px`,
      width: `${size.width}px`,
      height: `${size.height}px`,
    });
    return html`<div
        class="shadow"
        style="${inlineStyle(box(x + HELP_SHADOW, y + HELP_SHADOW))}"
      ></div>
      <div
        class="window"
        role="tooltip"
        style="${inlineStyle({
          ...box(x, y),
          'line-height': `${lineHeight}px`,
        })}"
      >
        ${lines.map((line) => html`<div>${line}</div>`)}
      </div>`;
  }

  /**
   * Returns a function that measures a text in the window's font, and how
   * far apart the lines lie in it.
   */
  private getMeasure(): {
    measure: (text: string) => number;
    lineHeight: number;
  } {
    HelpWindow.canvas ??= document.createElement('canvas').getContext('2d');
    const context = HelpWindow.canvas;
    const { fontStyle, fontWeight, fontSize, fontFamily } =
      getComputedStyle(this);
    const lineHeight = getHelpLineHeight(Number.parseFloat(fontSize));
    if (!context) {
      return {
        measure: (text) => text.length * Number.parseFloat(fontSize) * 0.5,
        lineHeight,
      };
    }

    context.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
    return { measure: (text) => context.measureText(text).width, lineHeight };
  }
}
