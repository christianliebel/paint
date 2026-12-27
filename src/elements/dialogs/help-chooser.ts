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
import { getWindowRoom } from '../../helpers/app-room';
import { getMnemonicKey, setDefaultButton } from '../../helpers/dialog-keys';
import { getNextStop } from '../../helpers/get-next-stop';
import {
  choosesListRow,
  holdListRowPress,
  takesHelpFocus,
} from '../../helpers/help-focus';
import {
  addTypedLetter,
  findTypedRow,
  getListKeyRow,
  getTopAfterKey,
  keepRowInView,
  type TypedSearch,
} from '../../helpers/help-list-keys';
import { scrollByWheel } from '../../helpers/help-wheel';
import {
  getTopicsFoundLayout,
  getTopicsFoundPlace,
  getTopicsFoundWidth,
  TOPICS_FOUND_SIZE,
} from '../../helpers/help-windows';
import { inlineStyle } from '../../helpers/inline-style';
import { renderMnemonic } from '../../helpers/render-mnemonic';
import { getWidestText } from '../../helpers/widest-text';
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
 * bar's track: one row less than the list shows.
 *
 * Measured in Windows 95 Paint for the keys: nine rows (from the first row
 * to the tenth, then to the last one; from the 16th back to the seventh).
 * Measured in Windows' own help, which the same program shows, with 60
 * topics: from the first topic PgDn selects the tenth, then the 19th with
 * the tenth as the top row, and the 28th; PgUp goes back by nine as far
 * (2 of 2); a press in the track below the thumb scrolls by nine rows (top
 * row 1, 10, 19, 28) and one above it by nine as well (50, 41, 32, 23),
 * leaving the selection where it was (7 of 7).
 */
const TOPICS_FOUND_PAGE = 9;

/**
 * How far the window's inside begins from its frame's left edge, in
 * pixels: what the places of its parts, given from the frame, are moved
 * by.
 */
const INSIDE_LEFT = 3;

/**
 * Topics Found: the topics of an index keyword that has several, to choose
 * one of them. It closes with a "help-choose" event, whose detail is the
 * chosen topic's id, or nothing for Cancel.
 *
 * Measured in Windows 95 Paint's help, and for the width and the place in
 * Windows' own help, which the same program shows: 238 pixels high and as
 * wide as the longest title asks for, see getTopicsFoundWidth() (294
 * pixels with the titles of Paint's help), titled "Topics Found" with a
 * question-mark button and a close button; a line of text, a list from
 * (14, 55) of its frame, 135 pixels high, of rows of 13 pixels with the
 * topics in alphabetical order and the first one selected; the push
 * buttons Display (the default one, D underlined) and Cancel, 23 rows high
 * from 201; the list's width and the buttons' places follow the frame's
 * width, see getTopicsFoundLayout(). It opens at the place it is given,
 * moved left where its right edge would leave the room, see
 * getTopicsFoundPlace(); the width is measured in the font that the list
 * shows its rows in. Tab goes from the list to Display and Cancel; the
 * list keeps its navy selection without the focus; Esc goes back to the
 * Index tab as it was. Down and Up move the selection by a row, PgDn and
 * PgUp by nine, Home and End to the first and the last topic, all
 * stopping at the ends; a letter to the first topic beginning with it,
 * the same letter again to the next one (see findTypedRow()); a double
 * click on a row shows its topic. With more than ten topics the list has
 * a vertical scroll bar, whose arrow buttons scroll a row and repeat when
 * held, whose thumb scrolls the list while it is dragged and is as long
 * as the track times ten by the number of topics, rounded (17 pixels of
 * 99 for 60 topics, 12 for about 82; in Windows' own help). A press in
 * the track scrolls by a page, see TOPICS_FOUND_PAGE; held, it repeats a
 * page at a time and stops when the thumb reaches the pointer (one
 * reading each way: held 0.25 seconds one page, 0.5 seconds three, 1
 * second to the end, 2 of 2); a press on the thumb itself scrolls
 * nothing; a selected topic scrolled out of view stays selected, and Down
 * or Up then selects the next one and scrolls it to the top row.
 * A key that keeps the selection where it is does not scroll the list,
 * but a letter does, see getTopAfterKey(). Not measured: the least
 * height of the thumb, which no list was long enough to show.
 */
@customElement('paint-dialog-help-chooser')
export class HelpChooser extends LitElement {
  @property({ attribute: false }) topics: readonly HelpTopic[] = [];
  @property({ attribute: false }) place: Point = { x: 0, y: 0 };
  @state() private selected = 0;
  @state() private top = 0;
  /**
   * The width of the frame, see getTopicsFoundWidth().
   */
  @state() private width = TOPICS_FOUND_SIZE.width;
  /**
   * What the wheel has not scrolled yet, see scrollByWheel().
   */
  private wheelLeft = 0;
  private search?: TypedSearch;
  /**
   * The titles the window was last fitted to, see fitTitles().
   */
  private measuredTitles?: string;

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

        /*
         * Measured in Windows 95: the dotted rectangle of the focused
         * row alternates ffff7f with the navy of the selection, ffff7f
         * at its top left corner, over a row that is navy to its edges;
         * none while Display or Cancel has the focus (2 of 2).
         */
        .list-frame:focus .row.focused.selected {
          --focus-corner: rgb(255 255 127);
          --focus-dot: var(--highlight);
        }
      `,
    ];
  }

  connectedCallback(): void {
    super.connectedCallback();
    document.fonts?.addEventListener('loadingdone', this.measureLater);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.fonts?.removeEventListener('loadingdone', this.measureLater);
  }

  /**
   * Measures the titles again when fonts of the page have arrived: the
   * window may have been measured in another one. It is kept in the room
   * from where it lies then; one that a wider font moved left does not go
   * back right after a narrower one (the application's own).
   */
  private readonly measureLater = (): void => {
    const window = this.shadowRoot?.querySelector<Window>('paint-window');
    if (window) {
      this.fitTitles(window, window.position);
      // The window's place is drawn from this element's own style.
      this.requestUpdate();
    }
  };

  /**
   * Returns the frame's width for the titles in the font of the list's
   * rows, see getTopicsFoundWidth().
   */
  private measureWidth(): number {
    const inside = this.shadowRoot?.querySelector('.list-inside');
    return getTopicsFoundWidth(
      inside
        ? getWidestText(
            inside,
            this.topics.map((topic) => topic.title),
          )
        : 0,
    );
  }

  /**
   * Gives the window the width its titles ask for and puts it at the
   * given place, kept in the room for that width, see
   * getTopicsFoundPlace(). Not handled: a font that the page changes
   * otherwise while the window is open.
   */
  private fitTitles(window: Window, place: Point): void {
    this.measuredTitles = this.topics.map((topic) => topic.title).join('\n');
    this.width = this.measureWidth();
    window.position = getTopicsFoundPlace(
      place,
      this.width,
      getWindowRoom(this),
    );
  }

  protected firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    const window = this.shadowRoot?.querySelector<Window>('paint-window');
    if (window) {
      // The list shows once the window has drawn its slot, and its rows
      // have their font only then.
      void window.updateComplete.then(async () => {
        this.fitTitles(window, this.place);
        // The window's place is drawn from this element's own style: the
        // list takes the focus once it is drawn there, and without moving
        // the page, which would carry the window out of the view.
        this.requestUpdate();
        await this.updateComplete;
        this.shadowRoot
          ?.querySelector<HTMLElement>('.list-frame')
          ?.focus({ preventScroll: true });
      });
    }
  }

  /**
   * Fits the window to other topics given while it is open, as Help
   * Topics, which takes presses meanwhile, gives them for another entry,
   * kept in the room from where it lies. The titles are measured on a
   * canvas in the font of the rows drawn before, so this needs no
   * rendering first.
   */
  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const window = this.shadowRoot?.querySelector<Window>('paint-window');
    const titles = this.topics.map((topic) => topic.title).join('\n');
    if (
      changed.has('topics') &&
      this.measuredTitles !== undefined &&
      titles !== this.measuredTitles &&
      window
    ) {
      this.fitTitles(window, window.position);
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
    const letter = row === undefined && plain && event.key.length === 1;
    if (letter) {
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
    if (row === undefined) {
      return;
    }
    // A letter scrolls the row it selects into view, also the one already
    // selected; the other keys keep the view where they keep the
    // selection, see getTopAfterKey().
    const top = letter
      ? keepRowInView(this.top, row, TOPICS_FOUND_ROWS)
      : getTopAfterKey(this.top, this.selected, row, TOPICS_FOUND_ROWS);
    if (top !== undefined) {
      this.selected = row;
      this.top = top;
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
    const { width } = this;
    const { height } = TOPICS_FOUND_SIZE;
    const layout = getTopicsFoundLayout(width);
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
          style="${inlineStyle({ width: `${layout.list}px` })}"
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
                  @pointerdown="${(event: PointerEvent) => {
                    if (choosesListRow(event.button)) {
                      this.selected = index;
                    }
                  }}"
                  @mousedown="${holdListRowPress}"
                  @dblclick="${() => this.display()}"
                >
                  ${topic.title}
                </div>`;
              })}
          </div>
          ${this.renderScrollBar()}
        </div>
        <paint-button
          style="${inlineStyle({ left: `${layout.display - INSIDE_LEFT}px` })}"
          tabindex="0"
          @click="${() => this.display()}"
          >${renderMnemonic('Display', 'D')}</paint-button
        >
        <paint-button
          style="${inlineStyle({ left: `${layout.cancel - INSIDE_LEFT}px` })}"
          tabindex="0"
          @click="${() => this.close()}"
          >Cancel</paint-button
        >
      </div>
    </paint-window>`;
  }
}
