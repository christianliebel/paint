import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { keepFocus } from '../../helpers/dialog-focus';
import { centreOnActiveWindow, placeInRoom } from '../../helpers/dialog-place';
import { DialogKeys } from '../../helpers/dialog-key-controller';
import { getFocusedElement } from '../../helpers/get-focused-element';
import { inlineStyle } from '../../helpers/inline-style';
import { getFocusRoot, getOwnApp } from '../../helpers/own-app';
import { getAnswerByKey } from '../../helpers/message-box-keys';
import { getDialogTitleMenu } from '../../helpers/open-title-menu';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import type { Point } from '../../models/point';
import { INFORMATION_ICON } from '../help-icons';
import type { MenuBar } from '../menu-bar';
import { Window } from '../window/window';

export type MessageBoxIcon =
  'warning' | 'question' | 'error' | 'information' | null;
export type MessageBoxResult = 'ok' | 'yes' | 'no' | 'cancel';
export type DialogLayout = 'ok' | 'yes-no' | 'yes-no-cancel';

@customElement('paint-dialog-message-box')
export class MessageBox extends LitElement {
  @property({ type: String }) prompt = '';
  @property({ type: String }) title = '';
  @property({ type: String }) icon: MessageBoxIcon = null;
  @property({ type: String }) layout: DialogLayout = 'ok';
  /**
   * Whether the close button of the title bar is greyed and does nothing,
   * for a question that has to be answered.
   */
  @property({ type: Boolean }) closeDisabled = false;
  /**
   * The width of the message box in pixels, for one that is wider than
   * usual, or undefined.
   */
  @property({ type: Number }) width?: number;
  /**
   * The window that the message box is centred on, or undefined for the
   * active window of its application, see centreOnActiveWindow().
   *
   * Measured in Windows 95 Paint: the question to save and the question
   * about black and white are centred on Paint's window, the question to
   * save on the thumbnail while that is active, the message about more
   * than five characters on the Attributes dialog; each is kept on the
   * screen.
   */
  @property({ attribute: false }) over?: Element;
  /**
   * A fixed place of the box in its application's room, in place of
   * centring it, see placeInRoom().
   */
  @property({ attribute: false }) place?: Point;

  @query('paint-window') window?: Window;

  static get styles(): CSSResultGroup {
    return css`
      /*
       * The message box lies in front of everything else, the window of a
       * dialog included: nothing behind it can be pressed while it shows.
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
       * Measured in Windows 95 Paint and Windows 95's own message boxes: the
       * text is broken at a fixed width, and the box is as wide as its
       * longest line plus 76 to 80 pixels (the text from 63 pixels right of
       * the frame's left edge, 14 to 17 pixels from the longest line's ink
       * to the frame's right edge), up to 5/8 of the screen: 500 pixels at
       * 800 by 600, the screen the application stands for (five boxes read
       * at screens 640, 800 and 1024 pixels wide, among them two of Paint's
       * own: 306 pixels for one line of 229 and 497 for the question about
       * black and white at 800; the message about a file of the list that
       * is gone is 350 pixels for its longest line of 273, its text at 63
       * and 14 pixels to the right edge, 2 of 2). Here the box takes the
       * width of its text with the same margins, in the page's font, whose
       * lines are a few pixels shorter or longer, up to 500 pixels. Not
       * measured: a text that fills more than four lines.
       */
      paint-window {
        position: absolute;
        top: 0;

        max-width: 500px;
      }

      paint-window .content {
        margin: 11px;
        display: grid;

        grid-template-columns: auto 1fr;
        grid-row-gap: 17px;
        align-items: center;
      }

      paint-window img.icon,
      paint-window svg.icon {
        width: 32px;
        height: 32px;

        margin-right: 17px;

        image-rendering: pixelated;
      }

      /*
       * Measured in Windows 95 Paint, in the help's message: the information
       * icon 11 pixels from the frame's inner edge, the text 60.
       */
      paint-window svg.icon {
        margin-left: -1px;
        margin-right: 18px;
      }

      paint-window .prompt {
        grid-column-start: 2;
        grid-column-end: 3;

        white-space: pre-wrap;
      }

      paint-window .buttons {
        grid-row-start: 2;
        grid-row-end: 3;
        grid-column-start: 1;
        grid-column-end: 3;

        display: flex;
        justify-content: center;
      }

      paint-window .buttons paint-button + paint-button {
        margin-left: 6px;
      }
    `;
  }

  /**
   * What had the focus before the message box took it.
   */
  private previousFocus: Element | null = null;

  /**
   * Lets Esc close the message box: as Cancel where it has that button, and
   * as its only button where it has one. Y and N press Yes and No, the
   * buttons whose letters are underlined, see getAnswerByKey(). Enter and
   * the space bar press the button that has the focus, the default button.
   * Tab and the arrow keys go from button to button and stay in the message
   * box: nothing behind it can be reached with the keyboard either. See
   * DialogKeys and getArrowKeyAction(); the dialogs share them.
   *
   * Measured in Windows 95 Paint: the question about black and white, which
   * has Yes and No only, has to be answered: Esc left it open, Y answered
   * Yes and N No. The question to save took N as No (Y was not tried there,
   * as it would save). On the message of Image > Attributes about a text of
   * more than five characters, Enter closed it at the press, and the space
   * bar left it open while held and closed it at the release. Esc closed
   * the range message of Stretch and Skew.
   *
   * Alt pressed and released alone makes the message box wait as it makes a
   * dialog wait, see getAltTapKeyDownStep(). Measured in Windows 95 Paint,
   * in the question to save, two rounds each: nothing showed at the tap,
   * the first Esc did nothing and the second closed the box as Cancel; Down
   * after the tap opened the box's title menu below its title with Move
   * highlighted, the focus staying on Yes, and three Esc closed the box as
   * Cancel; Enter and the space bar opened it the same way. Left and Right
   * did nothing, and the box still waited (Esc 2). Tab, Y and N did
   * nothing (the focus not moved, nothing pressed) and ended the waiting
   * (Esc 1). A left click on No pressed No; a left click on the face did
   * nothing and ended the waiting, a right click there opened nothing and
   * left it waiting. F10 pressed and released started the same waiting.
   * The message about more than five characters of Image > Attributes
   * waited the same way. Not measured: the other keys, and the other
   * message boxes, which act here as the dialogs do.
   *
   * A message that opened while the menu bar was active does not wait
   * after Alt, see isOverActiveMenuBar(); F10 makes it wait.
   *
   * A press on the message's face leaves the focus on the button that has
   * it, as in the dialogs (see keepFocus()), so the default line stays on
   * the button that Enter presses.
   */
  protected readonly keys = new DialogKeys(this, {
    cancel: () => {
      if (this.layout !== 'yes-no') {
        this.onClose(this.layout === 'ok' ? 'ok' : 'cancel');
      }
    },
    cancels: () => this.layout !== 'yes-no',
    mnemonic: (event) => {
      const answer = getAnswerByKey(event, this.layout);
      return answer && (() => this.onClose(answer));
    },
    titleMenu: getDialogTitleMenu(this),
    altWaits: () => !this.isOverActiveMenuBar(),
  });

  /**
   * Returns whether the menu bar of the message's application is active
   * behind it, as it stays when the message opened while it was.
   *
   * Measured in Windows 95 Paint with the message about the font size that
   * Alt brought while the bar became active (3 of 3): a second Alt pressed
   * and released changed nothing, and Enter then closed the message, the
   * bar active with File highlighted. F10 instead made the message wait as
   * after Alt: Enter opened its menu with Move highlighted. The same with
   * Alt before F10 (3 of 3): Esc closed the menu, the next Esc changed
   * nothing and the third closed the message. F10 and then Alt (3 of 3):
   * Enter closed the message, the bar active. Alt+Space (3 of 3) opened the
   * menu, Esc closed it, and Enter opened it again. Known difference, read
   * in all three: the menu showed the one entry Move (whether an entry
   * Close was left undrawn cannot be told); here it has Close as well. Not
   * measured: the other keys after that Alt.
   */
  private isOverActiveMenuBar(): boolean {
    const bar =
      getOwnApp(this)?.shadowRoot?.querySelector<MenuBar>('paint-menu-bar');
    return !!bar?.active;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.previousFocus = getFocusedElement(getFocusRoot(this));
  }

  protected firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    // The window shows its content once it has rendered itself, and a
    // button can take the focus only then. The first button is the one that
    // Enter presses.
    requestAnimationFrame(() => {
      if (this.place) {
        placeInRoom(this, this.window, this.place);
      } else {
        centreOnActiveWindow(this, this.window, this.over);
      }
      this.shadowRoot?.querySelector<HTMLElement>('paint-button')?.focus();
    });
  }

  /**
   * The close button of the title bar closes the message box without an
   * answer. The focus goes back as after a button.
   */
  private onWindowClose(event: Event): void {
    event.stopPropagation();
    if (this.closeDisabled) {
      return;
    }
    this.onClose();
  }

  render(): TemplateResult {
    return html`
      <paint-window
        caption="${this.title}"
        close
        ?closeDisabled="${this.closeDisabled}"
        style="${inlineStyle(
          this.width ? { width: `${this.width}px`, 'max-width': 'none' } : {},
        )}"
        role="alertdialog"
        aria-describedby="prompt"
        @close="${this.onWindowClose}"
        @mousedown="${keepFocus}"
      >
        <div class="content">
          ${this.getIcon()}
          <div class="prompt" id="prompt">${this.prompt}</div>
          <div class="buttons">${this.getDialogLayout()}</div>
        </div>
      </paint-window>
    `;
  }

  getIcon(): TemplateResult {
    if (this.icon === 'warning') {
      return html` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAElBMVEUAAAAAAAAAgACAgIDAwMD//wCJvpKsAAAAAXRSTlMAQObYZgAAAIxJREFUKJFlj9EJAjAMREN1gXy4gf0vZAGhOoCQ7L+KNpWkZ+6vD+71QrRzJ0yzxz+YA0A3LUCwYTYLGNAwlDgQaDBImr35dkq6Ay1ADsUCKQkworGBFiC5W/mV5yywhoVk7TayPMeBZ0uaZWYCtpB4w7/9SQBIKDgkp9MlHYAWIHR9nplfq2CILvAeH0wjUtKxjmmsAAAAAElFTkSuQmCC"
      />`;
    }

    if (this.icon === 'question') {
      return html` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAD1BMVEX///////8AAP/AwMAAAACA2A1yAAAAAXRSTlMAQObYZgAAAIJJREFUeNqtk8EKwyAUBLPu/v83F5LQTacWC8lcPMyoCM/tOZIy1brwnUQg0+3jhIdE9S0UBoNBDI9AsXlB1500OIwY2NdA9Q2MYNQ3gF8HWgSaBKWeQWHAO+C9fRR4wz8Bx6k+9fOJ8s7PmawveUtoHHLKeiaBBkex+l8IiO2bBXkBpqwEhmxT96QAAAAASUVORK5CYII="
      />`;
    }

    if (this.icon === 'error') {
      return html` <img
        class="icon"
        alt=""
        src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgBAMAAACBVGfHAAAAD1BMVEUAAAD/AAD///+AAACAgICtm8JGAAAAAXRSTlMAQObYZgAAAKNJREFUeNp1UcENxCAMi0QXMExQJrgqDIDU7D/TKSRQLtX5FRsbEkKkSMz8oQd8ASi8eIJhetLlQnFlcqD8BFZoF5on8mAnULoZ6gkgV8skLbWuKjd31NPV1sejSoZBLxldVAU2IVczoIj36Yb/wivyXCrxWYmNSWxdwnCth/Glhw96C+GT1bCvoZlA9wqILebwVYobiI6bmdvDicSw7f+Qef4FegMs5RkDsM0AAAAASUVORK5CYII="
      />`;
    }

    if (this.icon === 'information') {
      return INFORMATION_ICON;
    }

    return html``;
  }

  getDialogLayout(): TemplateResult {
    if (this.layout === 'ok') {
      return html` <paint-button
        @click="${() => this.onClose('ok')}"
        tabindex="0"
        >OK
      </paint-button>`;
    }

    const yesNo = html`
      <paint-button @click="${() => this.onClose('yes')}" tabindex="0"
        >${renderMnemonic('Yes', 'Y')}
      </paint-button>
      <paint-button @click="${() => this.onClose('no')}" tabindex="0"
        >${renderMnemonic('No', 'N')}
      </paint-button>
    `;
    if (this.layout === 'yes-no') {
      return yesNo;
    }

    if (this.layout === 'yes-no-cancel') {
      return html`
        ${yesNo}
        <paint-button @click="${() => this.onClose('cancel')}" tabindex="0"
          >Cancel
        </paint-button>
      `;
    }

    throw new Error('Unsupported Layout.');
  }

  onClose(detail?: MessageBoxResult): void {
    const previous = this.previousFocus;
    this.dispatchEvent(new CustomEvent('close', { detail }));
    // The focus goes back to where it was. Whoever asked may put it
    // somewhere else afterwards.
    if (previous instanceof HTMLElement && previous.isConnected) {
      previous.focus();
    }
  }
}
