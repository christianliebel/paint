import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { HelpTopic } from '../../data/help-topics';
import { getMnemonicKey, setDefaultButton } from '../../helpers/dialog-keys';
import { getNextStop } from '../../helpers/get-next-stop';
import { takesHelpFocus } from '../../helpers/help-focus';
import {
  addTypedLetter,
  findTypedRow,
  getListKeyRow,
  keepRowInView,
  type TypedSearch,
} from '../../helpers/help-list-keys';
import { scrollByWheel } from '../../helpers/help-wheel';
import { TOPICS_FOUND_SIZE } from '../../helpers/help-windows';
import { inlineStyle } from '../../helpers/inline-style';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import type { Point } from '../../models/point';
import type { Window } from '../window/window';
import { helpListStyles } from './help-list-styles';
import '../button';
import '../scroll-bar';

/**
 * How many rows the list of Topics Found shows. Measured in Windows 95
 * Paint: 10.
 */
const TOPICS_FOUND_ROWS = 10;

/**
 * How far PgDn and PgUp move in Topics Found, and a press in its scroll
 * bar's track. Measured in Windows 95 Paint for the keys: nine rows (from
 * the first row to the tenth, then to the last one; from the 16th back to
 * the seventh). Not measured: the track, which scrolls as far here.
 */
const TOPICS_FOUND_PAGE = 9;

/**
 * Topics Found: the topics of an index keyword that has several, to choose
 * one of them. It closes with a "help-choose" event, whose detail is the
 * chosen topic's id, or nothing for Cancel.
 *
 * Measured in Windows 95 Paint: 294 by 238 pixels, titled "Topics Found"
 * with a question-mark button and a close button; a line of text, a list
 * from (14, 55) of its frame, 267 by 135 pixels, of rows of 13 pixels with
 * the topics in alphabetical order and the first one selected; the push
 * buttons Display (the default one, D underlined) and Cancel, 23 rows high
 * from 201, at 125 and 206. Tab goes from the list to Display and Cancel;
 * the list keeps its navy selection without the focus; Esc goes back to
 * the Index tab as it was. Down and Up move the selection by a row, PgDn
 * and PgUp by nine, Home and End to the first and the last topic, all
 * stopping at the ends; a letter to the first topic beginning with it,
 * the same letter again to the next one (see findTypedRow()); a double
 * click on a row shows its topic. With more than ten topics the list has
 * a vertical scroll bar, whose arrow buttons scroll a row and repeat when
 * held, whose thumb scrolls the list while it is dragged and is as long
 * as the track times ten by the number of topics.
 * Not measured, as no keyword of the original has enough topics: how far
 * a press in the track scrolls, see TOPICS_FOUND_PAGE, and whether a
 * press held there repeats (it does here).
 */
@customElement('paint-dialog-help-chooser')
export class HelpChooser extends LitElement {
  @property({ attribute: false }) topics: readonly HelpTopic[] = [];
  @property({ attribute: false }) place: Point = { x: 0, y: 0 };
  @state() private selected = 0;
  @state() private top = 0;
  /**
   * What the wheel has not scrolled yet, see scrollByWheel().
   */
  private wheelLeft = 0;
  private search?: TypedSearch;

  static get styles(): CSSResultGroup {
    return [
      helpListStyles,
      css`
        paint-window {
          position: absolute;
          top: 0;
          left: 0;
          box-sizing: border-box;
          z-index: calc(var(--z-index-menu) - 1);
        }

        .content {
          position: relative;
          line-height: 13px;
        }

        .content > * {
          position: absolute;
        }

        .line {
          left: 11px;
          top: 9px;
          white-space: nowrap;
        }

        .list-frame {
          left: 11px;
          top: 33px;
          width: 267px;
          height: 135px;
        }

        /* A wider text is cut at the edges, whatever the font. */
        paint-button {
          white-space: nowrap;
          overflow: hidden;
          top: 179px;
          width: 75px;
          height: 23px;
        }

        span.mnemonic {
          text-decoration: underline;
        }
      `,
    ];
  }

  protected firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    const window = this.shadowRoot?.querySelector<Window>('paint-window');
    if (window) {
      // Before the window draws itself for the first time, at its place.
      window.position = { ...this.place };
      // The list shows once the window has drawn its slot.
      void window.updateComplete.then(() =>
        this.shadowRoot?.querySelector<HTMLElement>('.list-frame')?.focus(),
      );
    }
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    this.markDefaultButton();
  }

  private markDefaultButton(): void {
    if (this.shadowRoot) {
      setDefaultButton(this.shadowRoot);
    }
  }

  private close(topic?: string): void {
    this.dispatchEvent(
      new CustomEvent<string | undefined>('help-choose', { detail: topic }),
    );
  }

  private display(): void {
    this.close(this.topics[this.selected]?.id);
  }

  /**
   * Keeps the keys with the window when a press on it lands on no part
   * that takes the focus, see takesHelpFocus(): the list gets it.
   */
  private onWindowMouseDown(event: MouseEvent): void {
    const window = event.currentTarget as Window;
    if (!takesHelpFocus(event.composedPath() as HTMLElement[], window)) {
      event.preventDefault();
      const root = this.shadowRoot;
      if (!root?.activeElement) {
        root?.querySelector<HTMLElement>('.list-frame')?.focus();
      }
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    const target = event.composedPath()[0] as Element;
    event.stopPropagation();
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    } else if (
      (event.key === 'Enter' && target.localName !== 'paint-button') ||
      (event.altKey && getMnemonicKey(event) === 'd')
    ) {
      event.preventDefault();
      this.display();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const root = this.shadowRoot;
      // The scroll bar of the list takes no part: measured in Windows 95
      // Paint, Tab goes from the list to Display and Cancel.
      const stops = [
        ...(root?.querySelectorAll<HTMLElement>(
          '.list-frame, paint-button[tabindex="0"]',
        ) ?? []),
      ];
      getNextStop(stops, root?.activeElement, event.shiftKey ? -1 : 1)?.focus();
    } else if (target.classList.contains('list-frame')) {
      this.onListKey(event);
    }
  }

  /**
   * Moves the selection by the keys in the list: a row, a page of nine, to
   * the first or the last topic, or to the next one that begins with the
   * letters typed, scrolling no further than needed.
   */
  private onListKey(event: KeyboardEvent): void {
    const plain = !event.ctrlKey && !event.altKey && !event.metaKey;
    let row = getListKeyRow(
      event.key,
      this.selected,
      this.topics.length,
      TOPICS_FOUND_PAGE,
    );
    if (row === undefined && plain && event.key.length === 1) {
      this.search = addTypedLetter(this.search, event.key, event.timeStamp);
      row = findTypedRow(
        this.topics.map((topic) => topic.title),
        this.selected,
        this.search.text,
      );
    } else if (row === undefined) {
      return;
    }
    event.preventDefault();
    if (row !== undefined) {
      this.selected = row;
      this.top = keepRowInView(this.top, row, TOPICS_FOUND_ROWS);
    }
  }

  /**
   * Scrolls the list by the wheel over it, see scrollByWheel(): an
   * addition of the application's own, as Windows 95 has no wheel. The
   * focus and the selection stay.
   */
  private readonly onWheel = (event: WheelEvent): void => {
    this.wheelLeft = scrollByWheel(
      event,
      {
        top: this.top,
        visible: TOPICS_FOUND_ROWS,
        count: this.topics.length,
        left: this.wheelLeft,
      },
      (top) => (this.top = top),
    );
  };

  private renderScrollBar(): TemplateResult {
    if (this.topics.length <= TOPICS_FOUND_ROWS) {
      return html``;
    }
    return html`<paint-scroll-bar
      orientation="vertical"
      .position="${this.top}"
      .visible="${TOPICS_FOUND_ROWS}"
      .content="${this.topics.length}"
      .arrowStep="${1}"
      .pageStep="${TOPICS_FOUND_PAGE}"
      @scroll-position="${(event: CustomEvent<number>) =>
        (this.top = Math.round(event.detail))}"
    ></paint-scroll-bar>`;
  }

  render(): TemplateResult {
    const { width, height } = TOPICS_FOUND_SIZE;
    const place =
      this.shadowRoot?.querySelector<Window>('paint-window')?.position ??
      this.place;
    return html`<paint-window
      modeless
      help
      close
      caption="Topics Found"
      style="${inlineStyle({
        transform: `translate(${place.x}px, ${place.y}px)`,
        width: `${width}px`,
        height: `${height}px`,
      })}"
      @close="${() => this.close()}"
      @keydown="${this.onKeyDown}"
      @mousedown="${this.onWindowMouseDown}"
      @focusin="${this.markDefaultButton}"
    >
      <div
        class="content"
        style="${inlineStyle({
          width: `${width - 6}px`,
          height: `${height - 25}px`,
        })}"
      >
        <div class="line">Click a topic, then click Display.</div>
        <div
          class="list-frame"
          role="listbox"
          aria-label="Topics Found"
          aria-activedescendant="${ifDefined(
            this.topics[this.selected] ? `topic-${this.selected}` : undefined,
          )}"
          tabindex="0"
          @wheel="${this.onWheel}"
        >
          <div class="list-inside">
            ${this.topics
              .slice(this.top, this.top + TOPICS_FOUND_ROWS)
              .map((topic, offset) => {
                const index = this.top + offset;
                return html`<div
                  class="row ${
                    index === this.selected ? 'selected focused' : ''
                  }"
                  id="topic-${index}"
                  role="option"
                  aria-selected="${index === this.selected}"
                  @pointerdown="${() => (this.selected = index)}"
                  @dblclick="${() => this.display()}"
                >
                  ${topic.title}
                </div>`;
              })}
          </div>
          ${this.renderScrollBar()}
        </div>
        <paint-button
          style="${inlineStyle({ left: '122px' })}"
          tabindex="0"
          @click="${() => this.display()}"
          >${renderMnemonic('Display', 'D')}</paint-button
        >
        <paint-button
          style="${inlineStyle({ left: '203px' })}"
          tabindex="0"
          @click="${() => this.close()}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`;
  }
}
