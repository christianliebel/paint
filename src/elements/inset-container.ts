import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('paint-inset-container')
export class InsetContainer extends LitElement {
  // TODO: InsetContainer should not define align-items, maybe not even display: flex.
  // TODO: The pixels in the corners bottom left and top right belong to the
  // light lines (measured in Windows 95 Paint, in the status bar).
  static get styles(): CSSResultGroup {
    return css`
      :host {
        box-sizing: border-box;
        border: 1px solid var(--button-dark);
        border-bottom-color: var(--button-light);
        border-right-color: var(--button-light);

        display: flex;
        align-items: flex-end;
      }
    `;
  }

  render(): TemplateResult {
    return html`<slot></slot>`;
  }
}
