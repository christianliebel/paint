import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * A sunken frame: a dark line at the top and on the left, a light line at the
 * bottom and on the right. The lines are drawn as backgrounds under a
 * transparent border, so that the two corners where they meet (bottom left
 * and top right) get one colour instead of a blend of both.
 */
@customElement('paint-inset-container')
export class InsetContainer extends LitElement {
  /**
   * Which lines own the corners bottom left and top right: the light lines,
   * the dark lines, or none, so that what lies beneath shows there.
   * Measured in Windows 95 Paint: the light lines own them in the first field
   * of the status bar, the dark lines in its two other fields, and the options
   * box of the tool box leaves them in the face colour.
   */
  @property({ reflect: true }) corners: 'light' | 'dark' | 'none' = 'none';

  // TODO: InsetContainer should not define align-items, maybe not even display: flex.
  static get styles(): CSSResultGroup {
    return css`
      :host {
        --paint-inset-dark-length: calc(100% - 1px);
        --paint-inset-light-length: calc(100% - 1px);

        box-sizing: border-box;
        border: 1px solid transparent;
        background:
          linear-gradient(var(--button-dark), var(--button-dark)) left top /
            var(--paint-inset-dark-length) 1px no-repeat border-box,
          linear-gradient(var(--button-dark), var(--button-dark)) left top / 1px
            var(--paint-inset-dark-length) no-repeat border-box,
          linear-gradient(var(--button-light), var(--button-light)) right
            bottom / var(--paint-inset-light-length) 1px no-repeat border-box,
          linear-gradient(var(--button-light), var(--button-light)) right
            bottom / 1px var(--paint-inset-light-length) no-repeat border-box;

        display: flex;
        align-items: flex-end;
      }

      :host([corners='light']) {
        --paint-inset-light-length: 100%;
      }

      :host([corners='dark']) {
        --paint-inset-dark-length: 100%;
      }
    `;
  }

  render(): TemplateResult {
    return html`<slot></slot>`;
  }
}
