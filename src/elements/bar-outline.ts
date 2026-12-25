import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Box } from '../models/selection';

/**
 * The outline of a bar while it is dragged, over everything else, see
 * getBarOutline().
 *
 * Measured in Windows 95 Paint: the thin outline is one pixel wide and
 * inverts every pixel under it (white to black). The thick one is three
 * pixels wide and inverts a checker of pixels: those whose column and row on
 * the screen add up to an odd number. The screen there had 16 colours, so
 * silver turned grey; here every colour is inverted, as by the other
 * outlines of the application. The outline is placed in the frame of the
 * application's windows, see getWindowFrame(), where its owner puts it.
 */
@customElement('paint-bar-outline')
export class BarOutline extends LitElement {
  @property({ type: Object }) box?: Box;
  @property({ type: Boolean, reflect: true }) thin = false;

  static get styles(): CSSResultGroup {
    return css`
      :host {
        --width: 3px;
        position: absolute;
        z-index: calc(var(--z-index-dialog) + 1);
        pointer-events: none;
        mix-blend-mode: difference;
      }

      :host([thin]) {
        --width: 1px;
      }

      div {
        position: absolute;
        /* White on the pixels whose column and row add up to an odd number,
           counted on the page. */
        background: conic-gradient(
            white 25%,
            transparent 0 50%,
            white 0 75%,
            transparent 0
          )
          0 0 / 2px 2px fixed;
      }

      :host([thin]) div {
        background: white;
      }

      .top,
      .bottom {
        left: 0;
        right: 0;
        height: var(--width);
      }

      .top {
        top: 0;
      }

      .bottom {
        bottom: 0;
      }

      .left,
      .right {
        top: var(--width);
        bottom: var(--width);
        width: var(--width);
      }

      .left {
        left: 0;
      }

      .right {
        right: 0;
      }
    `;
  }

  protected updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    const { box, style } = this;
    style.setProperty('display', box ? '' : 'none');
    style.setProperty('left', `${box?.x ?? 0}px`);
    style.setProperty('top', `${box?.y ?? 0}px`);
    style.setProperty('width', `${box?.width ?? 0}px`);
    style.setProperty('height', `${box?.height ?? 0}px`);
  }

  render(): TemplateResult {
    return html`<div class="top"></div>
      <div class="right"></div>
      <div class="bottom"></div>
      <div class="left"></div>`;
  }
}
