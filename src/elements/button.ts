import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';

// TODO: Disabled State
// TODO: Check padding inside focus box
// TODO: Add attribute to autofocus button

@customElement('paint-button')
export class Button extends LitElement {
  static get styles(): CSSResultGroup {
    return css`
      :host,
      * {
        box-sizing: border-box;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the line inside the white
       * one, above and left, is the light edge colour; the grey line below
       * and right covers the corners it shares with it. With the focus it
       * lies one line further in; held, the button has none.
       */
      :host {
        display: inline-block;

        background-color: var(--button-face);
        color: var(--button-text);

        border: 1px solid var(--button-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        box-shadow: inset 1px 1px var(--button-face-light);

        width: 75px;
        height: 23px;
      }

      div.inline-border {
        width: 100%;
        height: 100%;

        padding: 2px;

        border: 1px solid transparent;
        border-right-color: var(--button-dark);
        border-bottom-color: var(--button-dark);
      }

      div.focus-border {
        display: flex;
        align-items: center;
        justify-content: center;

        width: 100%;
        height: 100%;
      }

      :host(:focus) {
        border-color: var(--button-darker);
        border-right-width: 2px;
        border-bottom-width: 2px;
        outline: none;
      }

      :host(:focus) div.inline-border {
        border-top-color: var(--button-light);
        border-left-color: var(--button-light);
        box-shadow: inset 1px 1px var(--button-face-light);

        padding-right: 1px;
        padding-bottom: 1px;
      }

      :host(:focus) div.focus-border {
        border: 1px dotted var(--button-text);
      }

      :host(:active:hover) {
        border-color: var(--button-darker);
        border-right-width: 1px;
        border-bottom-width: 1px;
      }

      :host(:active:hover) div.inline-border {
        border-color: var(--button-dark);
        box-shadow: none;

        padding-right: 2px;
        padding-bottom: 2px;
      }

      :host(:active:hover) div.focus-border {
        padding-top: 1px;
        padding-left: 1px;
      }

      path {
        color: currentColor;
      }

      ::slotted(.mnemonic) {
        text-decoration: underline;
      }
    `;
  }

  /**
   * Whether the space bar went down while the button had the focus and has
   * not come up yet.
   */
  private spaceHeld = false;

  /**
   * Lets both Enter keys and the space bar press the button that has the
   * focus. Neither key goes on to what has the focus once the button has
   * done its work, so that it never types into a field there.
   *
   * Measured in Windows 95 Paint, on the OK button of a message: Enter
   * presses it when it goes down, the space bar when it comes up again; the
   * message stays while the space bar is held. The text of the field that
   * gets the focus afterwards stays as it was.
   */
  constructor() {
    super();
    this.addEventListener('keydown', (e: KeyboardEvent) => {
      if (['Enter', 'NumpadEnter'].includes(e.code)) {
        e.preventDefault();
        this.dispatchEvent(new MouseEvent('click'));
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.spaceHeld = true;
      }
    });
    this.addEventListener('keyup', (e: KeyboardEvent) => {
      if (e.code === 'Space' && this.spaceHeld) {
        e.preventDefault();
        this.spaceHeld = false;
        this.dispatchEvent(new MouseEvent('click'));
      }
    });
    this.addEventListener('blur', () => {
      this.spaceHeld = false;
    });
  }

  render(): TemplateResult {
    return html` <div class="inline-border">
      <div class="focus-border">
        <slot></slot>
      </div>
    </div>`;
  }
}
