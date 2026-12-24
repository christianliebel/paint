import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { focusWhenShown } from '../../helpers/dialog-focus';
import {
  FIRST_DIALOG_PLACE,
  placeOnApp,
  placeWhenShown,
} from '../../helpers/dialog-place';
import { DialogKeys } from '../../helpers/dialog-key-controller';
import { getDialogTitleMenu } from '../../helpers/open-title-menu';

/**
 * The dialog of Help > About Paint.
 *
 * Measured in Windows 95 Paint: OK has the focus and the default line as it
 * opens; Tab and Shift+Tab leave the focus on OK; Enter, Esc, the space bar
 * (at its release) and the close button close it. The links are the
 * application's own: Tab goes to them as well, and Enter opens them.
 */
@customElement('paint-dialog-about')
export class About extends LitElement {
  @property({ attribute: false }) totalFreeMemory?: number;
  @property({ attribute: false }) freeMemoryPercentage?: number;

  protected readonly keys = new DialogKeys(this, {
    cancel: () => this.onOK(),
    titleMenu: getDialogTitleMenu(this),
  });

  static get styles(): CSSResultGroup {
    return css`
      /*
       * The dialog covers the whole application, also the parts of it that
       * lie above their surroundings, so that nothing behind it can be
       * pressed.
       */
      :host {
        position: absolute;
        left: 0;
        bottom: 0;
        top: 0;
        right: 0;
        z-index: var(--z-index-dialog);
      }

      .content {
        margin: 11px;
        display: grid;
        grid-template-columns: 67px 253px;
      }

      .info {
        margin-top: 6px;
      }

      .storage {
        display: grid;
        grid-template-columns: auto auto;
        grid-template-rows: auto auto;
      }

      paint-button {
        margin-right: 1px;
        float: right;
      }

      a {
        color: var(--button-text);
      }
    `;
  }

  async firstUpdated(_changedProperties: PropertyValues): Promise<void> {
    super.firstUpdated(_changedProperties);
    placeWhenShown(this, (window) =>
      placeOnApp(this, window, FIRST_DIALOG_PLACE, 'centred'),
    );
    focusWhenShown(this, 'paint-button');

    if ('storage' in navigator) {
      const { usage, quota } = await navigator.storage.estimate();
      this.totalFreeMemory = quota;
      this.freeMemoryPercentage = 100 - ((usage ?? 1) / (quota ?? 1)) * 100;
    }
  }

  render(): TemplateResult {
    return html`
      <paint-window caption="About Paint" close>
        <div class="content">
          <img src="assets/icon.png" width="32" height="32" alt="" />
          <div class="info">
            Paint<br />
            <a
              href="https://github.com/christianliebel/paint"
              target="_blank"
              rel="noopener noreferrer"
              >https://github.com/christianliebel/paint</a
            ><br />
            <a
              href="3rdpartylicenses.txt"
              target="_blank"
              rel="noopener noreferrer"
              >Made possible by third-party software</a
            ><br />
            <br />
            <br />
            This project is licensed under:<br />
            Apache 2.0
            <br />
            <br />
            <br />
            <paint-ruler></paint-ruler>
            <br />
            <div class="storage">
              <span>Storage Available to Paint:</span>
              <span>${this.getFreeMemoryInKB()} KB</span>
              <span>System Resources:</span>
              <span>${this.getFreeMemoryPercentage()}% Free</span>
            </div>
            <br />
            <paint-button tabindex="0" @click="${this.onOK}">OK</paint-button>
          </div>
        </div>
      </paint-window>
    `;
  }

  getFreeMemoryInKB(): string {
    if (typeof this.totalFreeMemory === 'undefined') {
      return '???';
    }

    const memory = Math.round(this.totalFreeMemory / 1024);
    return Intl.NumberFormat('en-US').format(memory);
  }

  getFreeMemoryPercentage(): number | '???' {
    if (typeof this.freeMemoryPercentage === 'undefined') {
      return '???';
    }

    return Math.round(this.freeMemoryPercentage);
  }

  onOK(): void {
    this.dispatchEvent(new CustomEvent('close'));
  }
}
