import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { getFocusedElement } from '../../helpers/get-focused-element';
import { getNextStop } from '../../helpers/get-next-stop';
import { inlineStyle } from '../../helpers/inline-style';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import { Window } from '../window/window';

export type MessageBoxIcon = 'warning' | 'question' | 'error' | null;
export type MessageBoxResult = 'ok' | 'yes' | 'no' | 'cancel';
export type DialogLayout = 'ok' | 'yes-no' | 'yes-no-cancel';

/**
 * The answers of the buttons whose letters are underlined, by the code of
 * the key.
 */
const LETTER_ANSWERS: Partial<Record<string, MessageBoxResult>> = {
  KeyY: 'yes',
  KeyN: 'no',
};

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

      paint-window {
        position: absolute;
        top: 0;

        max-width: 400px;
      }

      paint-window .content {
        margin: 11px;
        display: grid;

        grid-template-columns: auto 1fr;
        grid-row-gap: 17px;
        align-items: center;
      }

      paint-window img.icon {
        width: 32px;
        height: 32px;

        margin-right: 17px;

        image-rendering: pixelated;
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

  private readonly keyDownListener = (event: KeyboardEvent): void =>
    this.onKeyDown(event);

  connectedCallback(): void {
    super.connectedCallback();
    this.previousFocus = getFocusedElement();
    // The message box lies in front of everything else and takes Esc before
    // a dialog or the application behind it hears of the key.
    window.addEventListener('keydown', this.keyDownListener, true);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this.keyDownListener, true);
  }

  protected firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    // The window shows its content once it has rendered itself, and a
    // button can take the focus only then. The first button is the one that
    // Enter presses.
    requestAnimationFrame(() => {
      this.window?.center();
      this.shadowRoot?.querySelector<HTMLElement>('paint-button')?.focus();
    });
  }

  /**
   * Lets Esc close the message box: as Cancel where it has that button, and
   * as its only button where it has one. Y and N press Yes and No, the
   * buttons whose letters are underlined. Enter and the space bar press the
   * button that has the focus. Tab goes from button to button and stays in
   * the message box: nothing behind it can be reached with the keyboard
   * either.
   *
   * Measured in Windows 95 Paint: the question about black and white, which
   * has Yes and No only, has to be answered: Esc left it open, Y answered
   * Yes and N No. The question to save took N as No (Y was not tried there,
   * as it would save).
   */
  private onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (this.layout !== 'yes-no') {
        this.onClose(this.layout === 'ok' ? 'ok' : 'cancel');
      }
    } else if (this.answerByLetter(event)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.focusNextButton(event.shiftKey ? -1 : 1);
    }
  }

  /**
   * Presses Yes or No for its underlined letter, alone or with Alt, where
   * the message box has these buttons. Returns whether it did.
   */
  private answerByLetter(event: KeyboardEvent): boolean {
    if (this.layout === 'ok' || event.ctrlKey || event.metaKey) {
      return false;
    }
    const answer = LETTER_ANSWERS[event.code];
    if (answer) {
      this.onClose(answer);
    }
    return !!answer;
  }

  /**
   * Gives the focus to the button after the one that has it, or before it,
   * and goes on at the other end.
   */
  private focusNextButton(step: 1 | -1): void {
    const buttons = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>('paint-button') ?? []),
    ];
    getNextStop(buttons, this.shadowRoot?.activeElement, step)?.focus();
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
