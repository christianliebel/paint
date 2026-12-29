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
import { centreOnApp, placeWhenShown } from '../../helpers/dialog-place';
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

      /*
       * Measured in Windows 95 Paint at True Color: the window is 348 by 283
       * pixels, its client area 342 by 258. In the client area: the icon at
       * (11, 11); the text from x 78, the ink of its first three lines
       * from rows 20, 36 and 52, of the line before the licensee from row
       * 101 and of the licensee's first line from row 115; a rule of 250
       * pixels at row 158; the two lines of the memory and the resources
       * from rows 171 and 192, their values from x 277; OK at (255, 224).
       * The texts are the application's own; each lies where the line of
       * the original lies that it stands for, its first row at the row
       * where the original's ink begins, which is where the ink of the
       * application's font begins.
       */
      /*
       * The lines follow each other with the measured gaps, so that a
       * larger font than the application's own moves the lines below it
       * down and makes the window larger instead of letting them overlap.
       * At the application's font, a line's box is 12 pixels high and its
       * ink begins at the box's first row.
       */
      .content {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        box-sizing: border-box;
        min-width: 342px;
        min-height: 258px;
        padding: 20px 0 11px 78px;
        white-space: nowrap;
      }

      .content > img {
        position: absolute;
        left: 11px;
        top: 11px;
      }

      .project,
      .licences {
        margin-top: 4px;
      }

      .licensed {
        margin-top: 37px;
      }

      .licence {
        margin-top: 2px;
      }

      paint-ruler {
        margin-top: 31px;
        width: 250px;
      }

      /*
       * The two values share a column that begins at x 277, as in the
       * original, or further left for both where one of them is too long
       * for the room, as the browser's storage can be. Measured in Windows
       * 95 Paint: the longer value ended at x 330, 11 pixels before the
       * client area's edge; that is where the room ends here. The second
       * row follows 9 pixels below the first. Not measured: a value too
       * long for the room after its label, which makes the rows wider
       * here.
       */
      .values {
        display: grid;
        grid-template-columns:
          minmax(max-content, 1fr)
          minmax(54px, max-content);
        row-gap: 9px;
        min-width: 253px;
        margin-top: 11px;
      }

      .row {
        display: contents;
      }

      .content > paint-button {
        align-self: flex-end;
        margin-top: 20px;
        margin-right: 12px;
      }

      a {
        color: var(--button-text);
      }
    `;
  }

  async firstUpdated(_changedProperties: PropertyValues): Promise<void> {
    super.firstUpdated(_changedProperties);
    placeWhenShown(this, (window) => centreOnApp(this, window));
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
          <span class="name">Paint</span>
          <a
            class="project"
            href="https://github.com/christianliebel/paint"
            target="_blank"
            rel="noopener noreferrer"
            >https://github.com/christianliebel/paint</a
          >
          <a
            class="licences"
            href="3rdpartylicenses.txt"
            target="_blank"
            rel="noopener noreferrer"
            >Made possible by third-party software</a
          >
          <span class="licensed">This project is licensed under:</span>
          <span class="licence">Apache 2.0</span>
          <paint-ruler></paint-ruler>
          <div class="values">
            <span class="row memory"
              ><span>Storage Available to Paint:</span
              ><span>${this.getFreeMemoryInKB()} KB</span></span
            >
            <span class="row resources"
              ><span>System Resources:</span
              ><span>${this.getFreeMemoryPercentage()}% Free</span></span
            >
          </div>
          <paint-button tabindex="0" @click="${this.onOK}">OK</paint-button>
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
