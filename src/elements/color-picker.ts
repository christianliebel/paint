import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { inlineStyle } from '../helpers/inline-style';
import { renderPattern } from '../helpers/pattern-graphic';
import { chooseSecondaryColor } from '../helpers/selection';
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

  @query('input') colorInput!: HTMLInputElement;

  connectedCallback() {
    super.connectedCallback();

    this.addEventListener('click', () => {
      this.dispatchColorEvent('primary');
    });
    this.addEventListener('contextmenu', (event) => {
      this.dispatchColorEvent('secondary');
      event.preventDefault();
    });
    this.addEventListener('dblclick', () => {
      this.openColorPicker();
    });

    this.drawingContext.element?.addEventListener(
      'edit-color',
      this.onEditColor,
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    this.drawingContext.element?.removeEventListener(
      'edit-color',
      this.onEditColor,
    );
  }

  private readonly onEditColor = () => {
    const selectedPaletteIndex = this.drawingContext.selectedPaletteIndex;
    if (this.index === selectedPaletteIndex) {
      this.openColorPicker();
    }
  };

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

      input {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        pointer-events: none;
      }
    `;
  }

  openColorPicker(): void {
    try {
      this.colorInput.showPicker();
    } catch {
      this.colorInput.focus();
      this.colorInput.click();
    }
  }

  onChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.drawingContext.palette[this.index] = input.value;
    this.drawingContext.colors.primary = input.value;
    updateContext(this);
  }

  dispatchColorEvent(type: 'primary' | 'secondary'): void {
    this.drawingContext.selectedPaletteIndex = this.index;
    if (type === 'secondary') {
      chooseSecondaryColor(this.drawingContext, this.color);
    } else {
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
      </div>
      <input type="color" .value="${this.color}" @change="${this.onChange}" />`;
  }
}
