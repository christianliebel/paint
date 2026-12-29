import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { blockNextContextMenu } from '../helpers/block-context-menu';
import { inlineStyle } from '../helpers/inline-style';
import { isKeptFromApp } from '../helpers/kept-from-app';
import { renderPattern } from '../helpers/pattern-graphic';
import { chooseSecondaryColor } from '../helpers/selection';
import { showEditColors } from '../helpers/show-edit-colors';
import { updateContext } from '../helpers/update-context';

/**
 * The size of a well's black frame in black and white, in pixels. Its upper
 * and left line is the frame of the well itself.
 */
const WELL_FRAME = 13;

@customElement('paint-color-picker')
export class ColorPicker extends LitElement {
  @property() drawingContext = DRAWING_CONTEXT;
  @property({ type: Number }) index = 0;

  constructor() {
    super();

    // A click or a request for the menu that the application keeps from
    // its elements chooses nothing, see keepNextFromApp().
    this.addEventListener('click', (event) => {
      if (!isKeptFromApp(event)) {
        this.dispatchColorEvent('primary');
      }
    });
    this.addEventListener('contextmenu', (event) => {
      if (!isKeptFromApp(event)) {
        this.dispatchColorEvent('secondary');
      }
      event.preventDefault();
    });
    // Measured in Windows 95 Paint: a double click of the left button and
    // two clicks of the right button in a row open Options > Edit Colors
    // for the well; the first click has made it the primary or the
    // secondary color. The time between the two clicks is the browser's:
    // the one of the right button was not measured.
    this.addEventListener('dblclick', () => {
      void showEditColors(this.drawingContext, 'left', this.index);
    });
    this.addEventListener('mousedown', (event) => {
      if (event.button === 2 && event.detail === 2) {
        // The browser asks for its menu of this press once the dialog lies
        // under the pointer, with the press or with the release.
        blockNextContextMenu();
        void showEditColors(this.drawingContext, 'right', this.index);
      }
    });
  }

  get color(): string {
    return this.drawingContext.palette[this.index];
  }

  static get styles(): CSSResultGroup {
    return css`
      :host {
        position: relative;
        border: 1px solid var(--button-light);
        border-top-color: var(--button-dark);
        border-left-color: var(--button-dark);
      }

      div.frame {
        box-sizing: border-box;
        border: 1px solid var(--button-face);
        border-top-color: var(--button-darker);
        border-left-color: var(--button-darker);
        height: 100%;
        position: relative;
        overflow: hidden;
      }
    `;
  }

  /**
   * Makes the well's color the primary or the secondary color.
   *
   * Measured in Windows 95 Paint: Options > Edit Colors changes the well
   * that was last clicked with the left button, see getEditColorsRequest();
   * a click of the right button does not count for that.
   */
  dispatchColorEvent(type: 'primary' | 'secondary'): void {
    if (type === 'secondary') {
      chooseSecondaryColor(this.drawingContext, this.color);
    } else {
      this.drawingContext.selectedPaletteIndex = this.index;
      this.drawingContext.colors.primary = this.color;
    }
    updateContext(this);
  }

  render(): TemplateResult {
    // In black and white, a well shows the pattern of its color.
    const pattern = this.drawingContext.blackAndWhite
      ? renderPattern(this.color, WELL_FRAME, 1)
      : undefined;
    return html`<div
      class="frame"
      style="${inlineStyle({ 'background-color': this.color })}"
    >
      ${pattern}
    </div>`;
  }
}
