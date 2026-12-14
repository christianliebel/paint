import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { inlineStyle } from '../helpers/inline-style';
import { renderPattern } from '../helpers/pattern-graphic';

/**
 * The size of a box's black frame in black and white, in pixels: the whole
 * part of the box that shows its color.
 */
const BOX_FRAME = 11;

@customElement('paint-color-switcher')
export class ColorSwitcher extends LitElement {
  @property() primaryColor = '';
  @property() secondaryColor = '';
  @property({ type: Boolean }) blackAndWhite = false;

  static get styles(): CSSResultGroup {
    return css`
      :host {
        border: 1px solid var(--button-light);
        border-top-color: var(--button-dark);
        border-left-color: var(--button-dark);
        background: var(--selected-background);
        image-rendering: pixelated;
      }

      div.frame {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        border-top-color: var(--button-darker);
        border-left-color: var(--button-darker);
        height: 100%;
        padding: 3px 2px;
        position: relative;
      }

      div.color {
        box-sizing: border-box;
        width: 15px;
        height: 15px;
        border: 1px solid var(--button-dark);
        border-top-color: var(--button-light);
        border-left-color: var(--button-light);
        position: absolute;
        z-index: 2;
      }

      div.color.secondary {
        z-index: 1;
        left: 9px;
        top: 10px;
      }

      div.color > div {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        height: 100%;
        position: relative;
        overflow: hidden;
      }
    `;
  }

  render(): TemplateResult {
    return html`
      <div class="frame">
        <div class="color primary">
          <div
            style="${inlineStyle({ 'background-color': this.primaryColor })}"
          >
            ${this.renderPattern(this.primaryColor)}
          </div>
        </div>
        <div class="color secondary">
          <div
            style="${inlineStyle({
              'background-color': this.secondaryColor,
            })}"
          >
            ${this.renderPattern(this.secondaryColor)}
          </div>
        </div>
      </div>
    `;
  }

  /**
   * In black and white, a box shows the pattern of its color.
   */
  private renderPattern(color: string): TemplateResult | undefined {
    return this.blackAndWhite ? renderPattern(color, BOX_FRAME, 0) : undefined;
  }
}
