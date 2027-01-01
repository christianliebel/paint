import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { listenToPagePointer } from '../helpers/app-presses';
import { inlineStyle } from '../helpers/inline-style';
import {
  getEntryAfterKey,
  getEntryByLetter,
  getFirstShownEntry,
  LIST_ROWS,
} from '../helpers/list-keys';

/**
 * A field with a list that opens below it, in the look of Windows 95: the
 * font and the size field of the Fonts window.
 *
 * The field either shows the chosen entry, and a press on it opens the list,
 * or it can be typed into. While the list is open, the pointer and the keys
 * move a highlight through it. The field tells what happens with events
 * that bubble: "entry-highlight" when a key moves the highlight of a field
 * that cannot be typed into, "entry-choose" when an entry is chosen with a
 * click, or with Enter in such a field, and "field-commit" when a field that
 * can be typed into loses the focus; the detail is the entry or the text.
 * Esc closes the list and goes on to the application.
 *
 * Measured in Windows 95 Paint: the list shows five entries and scrolls; a
 * letter moves to the next entry that begins with it, see getEntryByLetter(),
 * and the other keys as getEntryAfterKey() says. The pointer only moves the
 * highlight. In the size field, a key shows the highlighted size in the field
 * without taking it, and a click on a size takes it at once. The size list
 * opens with nothing highlighted and the field's text selected (8 to 12 for
 * a size of 8, 26 to 72 for 28); the font list opens with the font
 * highlighted, as its first entry (Arial Narrow (Greek), the twelfth entry,
 * on top). The highlight of the size list has no dotted frame.
 */
@customElement('paint-combo-box')
export class ComboBox extends LitElement {
  @property({ attribute: false }) entries: readonly string[] = [];
  @property() value = '';
  @property({ type: Boolean, reflect: true }) editable = false;
  /**
   * Shows the symbol of a TrueType font before each entry.
   */
  @property({ type: Boolean, reflect: true }) symbol = false;
  @property({ type: Number }) rowHeight = 13;

  @property({ type: Boolean, reflect: true }) open = false;
  @state() private highlighted = -1;
  @state() private first = 0;

  /**
   * Whether a key has moved the highlight since the list opened, so that
   * the field shows the highlighted entry.
   */
  private keyed = false;

  @query('.field') private readonly field?: HTMLElement;

  /**
   * Closes the open list at a press outside of the field, heard before the
   * rest of the page, also where the application lies in a closed shadow
   * root, see listenToPagePointer(): a press beside the application there
   * is heard only once it has gone through the page.
   */
  private readonly documentPointerDown = (event: PointerEvent): void => {
    if (event !== this.keptPress && !event.composedPath().includes(this)) {
      this.closeList();
    }
  };

  /** Stops hearing the presses of the page, see documentPointerDown. */
  private stopHearingPresses?: () => void;

  /**
   * A press outside of the field that leaves its open list alone, see
   * keepListFor().
   */
  private keptPress?: Event;

  /**
   * Leaves the open list alone for the given press outside of the field,
   * which closes it otherwise.
   */
  keepListFor(event: Event): void {
    this.keptPress = event;
  }

  static get styles(): CSSResultGroup {
    return css`
      /*
       * The edges are shadows, so that the lower and the right edge cover
       * the corners they share with the upper and the left one. Measured in
       * Windows 95 Paint at True Color: the inner line below and right is
       * the light edge colour.
       */
      :host {
        position: relative;
        display: block;
        box-sizing: border-box;
        padding: 2px;
        box-shadow:
          inset -1px -1px var(--button-light),
          inset 1px 1px var(--button-dark),
          inset -2px -2px var(--button-face-light),
          inset 2px 2px var(--button-darker);
        color: black;
        line-height: 13px;
      }

      .inner {
        height: 100%;
        background-color: white;
        display: flex;
      }

      .field {
        flex: 1;
        min-width: 0;
        box-sizing: border-box;
        margin: 0;
        border: 0;
        outline: 0;
        padding: 0;
        font: inherit;
        color: inherit;
        background-color: transparent;
        white-space: nowrap;
        overflow: hidden;
      }

      input.field {
        padding: 1px 0 0 2px;
      }

      input.field::selection {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      div.field {
        position: relative;
        padding: 1px;
      }

      div.field .text {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        height: 14px;
        border: 1px solid transparent;
        padding-left: 1px;
      }

      /*
       * Measured in Windows 95 Paint: the field with the focus is navy with a
       * dotted frame whose pixels are black and inverted navy in turn,
       * inverted where the column and the row in the window add up to an
       * even number; while its list is open it is plain. At True Color
       * inverted navy is rgb(255 255 127); 256 colours showed yellow. The
       * highlighted entry of the font list has the same frame.
       */
      :host(:not([open])) div.field:focus .text,
      :host(:not([editable])) .entry.highlighted {
        border: 1px solid transparent;
        background:
          linear-gradient(var(--highlight), var(--highlight)) padding-box,
          conic-gradient(
              black 25%,
              rgb(255 255 127) 0 50%,
              black 0 75%,
              rgb(255 255 127) 0
            )
            0 0 / 2px 2px border-box;
        color: var(--highlight-text);
      }

      svg {
        shape-rendering: crispEdges;
      }

      svg.symbol {
        flex: none;
        width: 12px;
        height: 12px;
        margin-right: 6px;
      }

      div.field svg.symbol {
        margin-left: 2px;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the outer line above and
       * left is the light edge colour, as on the arrows of the scroll bars.
       */
      .arrow {
        flex: none;
        width: 16px;
        box-shadow:
          inset -1px -1px var(--button-darker),
          inset 1px 1px var(--button-face-light),
          inset -2px -2px var(--button-dark),
          inset 2px 2px var(--button-light);
        background-color: var(--button-face);
      }

      .arrow svg {
        display: block;
        width: 7px;
        height: 4px;
        margin: 6px 0 0 4px;
      }

      .arrow path {
        fill: var(--button-text);
      }

      .list {
        position: absolute;
        left: 0;
        right: 0;
        top: 100%;
        z-index: 1;
        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        background-color: white;
        display: flex;
      }

      .entries {
        flex: 1;
        min-width: 0;
      }

      /* Measured in Windows 95 Paint: a symbol lies 4 pixels into its entry. */
      .entry {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        border: 1px solid transparent;
        padding-left: 3px;
        white-space: nowrap;
        overflow: hidden;
      }

      .entry.highlighted {
        border-color: var(--highlight);
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      /* Measured in Windows 95 Paint: a size lies 6 pixels into its entry. */
      :host([editable]) .entry {
        padding-left: 5px;
      }

      paint-scroll-bar {
        flex: none;
        width: 16px;
      }
    `;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopHearingPresses?.();
    this.stopHearingPresses = undefined;
  }

  /**
   * Gives the field the focus.
   */
  focus(): void {
    const { field } = this;
    field?.focus({ preventScroll: true });
    // Measured in Windows 95 Paint: Tab selects the text of the size field.
    if (field instanceof HTMLInputElement) {
      field.select();
    }
  }

  /**
   * Whether the menu bar leaves Alt with a letter to the field, see
   * MenuBar.mayTakeKey(): a field that can be typed into and was emptied.
   *
   * Measured in Windows 95 Paint in the Fonts window's emptied size field
   * (3 of 3 each): Alt+O and Alt+V bring no message, open no menu and do
   * not make the bar active, and a letter typed afterwards goes into the
   * field. Not measured: a field that holds a text, where Alt with a
   * letter opens the menu here, and one that holds a text that is no
   * size, which is not taken for emptied here. A letter typed after Alt+O
   * goes into the field, and the Esc that follows brings the message about
   * the size with the box already gone, see TextToolbarDialog.discardText().
   */
  get keepsAltLetters(): boolean {
    const input = this.field;
    return (
      input instanceof HTMLInputElement &&
      input.value === '' &&
      this.value !== ''
    );
  }

  /**
   * Returns the text typed into a field that can be typed into, if it is
   * not the entry the field was given.
   */
  takeText(): string | undefined {
    const input = this.field;
    if (!(input instanceof HTMLInputElement) || input.value === this.value) {
      return undefined;
    }

    return input.value;
  }

  /**
   * Shows the entry it was given again in a field that can be typed into.
   */
  reset(): void {
    const input = this.field;
    if (input instanceof HTMLInputElement) {
      input.value = this.value;
    }
  }

  /**
   * The highlight and the first entry that shows follow their entries by
   * name when the entries change, as when the fonts arrive late.
   */
  protected willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    const before = changedProperties.get('entries') as
      readonly string[] | undefined;
    if (!before || !this.open) {
      return;
    }

    const follow = (index: number): number =>
      index < 0 ? index : this.entries.indexOf(before[index]);
    this.highlighted = follow(this.highlighted);
    const first = Math.max(0, follow(this.first));
    this.first = getFirstShownEntry(
      Math.max(0, this.highlighted),
      first,
      this.entries.length,
    );
  }

  protected updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    const input = this.field;
    if (
      changedProperties.has('value') &&
      input instanceof HTMLInputElement &&
      input.value !== this.value
    ) {
      input.value = this.value;
    }
  }

  render(): TemplateResult {
    return html`<div class="inner">
        ${
          this.editable
            ? html`<input
                class="field"
                .value="${this.value}"
                @keydown="${this.onKeyDown}"
                @blur="${this.onInputBlur}"
              />`
            : html`<div
                class="field"
                tabindex="0"
                @pointerdown="${this.onPress}"
                @keydown="${this.onKeyDown}"
              >
                <div class="text">${this.renderSymbol()}${this.value}</div>
              </div>`
        }
        <div class="arrow" @pointerdown="${this.onPress}">
          <svg viewBox="0 0 7 4">
            <path d="M0,0h7v1H6v1H5v1H4v1H3V3H2V2H1V1H0z" />
          </svg>
        </div>
      </div>
      ${this.open ? this.renderList() : ''}`;
  }

  /**
   * The symbol of a TrueType font: a grey and a black T.
   */
  private renderSymbol(): TemplateResult {
    if (!this.symbol) {
      return html``;
    }

    return html`<svg class="symbol" viewBox="0 0 12 12">
      <path
        fill="#808080"
        d="M0,0h8v1H0zM0,1h2v1H0zM3,1h2v1H3zM6,1h2v1H6zM0,2h1v2H0zM3,2h2v1H3zM7,2h1v1H7zM3,3h1v4H3zM3,7h2v1H3zM1,8h6v1H1z"
      />
      <path
        fill="#000"
        d="M4,3h8v1H4zM4,4h2v1H4zM7,4h2v1H7zM10,4h2v1H10zM4,5h1v2H4zM7,5h3v2H7zM11,5h1v2H11zM7,7h2v4H7zM5,11h6v1H5z"
      />
    </svg>`;
  }

  private renderList(): TemplateResult {
    const shown = this.entries.slice(this.first, this.first + LIST_ROWS);
    const height = `${this.rowHeight}px`;
    const listHeight = `${LIST_ROWS * this.rowHeight + 2}px`;
    return html`<div
      class="list"
      style="${inlineStyle({ height: listHeight })}"
      @pointerdown="${this.keepFocus}"
    >
      <div class="entries">
        ${shown.map(
          (entry, row) =>
            html`<div
              class="entry ${
                this.first + row === this.highlighted ? 'highlighted' : ''
              }"
              style="${inlineStyle({ height })}"
              @pointermove="${() => (this.highlighted = this.first + row)}"
              @click="${() => this.choose(this.first + row)}"
            >
              ${this.renderSymbol()}${entry}
            </div>`,
        )}
      </div>
      ${
        this.entries.length > LIST_ROWS
          ? html`<paint-scroll-bar
              .position="${this.first}"
              .visible="${LIST_ROWS}"
              .content="${this.entries.length}"
              @scroll-position="${(event: CustomEvent<number>) =>
                (this.first = event.detail)}"
            ></paint-scroll-bar>`
          : ''
      }
    </div>`;
  }

  /**
   * A press keeps the focus in the field.
   */
  private keepFocus(event: PointerEvent): void {
    event.preventDefault();
    this.focus();
  }

  /**
   * A press on the arrow, or on a field that cannot be typed into, opens
   * the list or closes it. The other buttons do nothing there, and the
   * focus stays where it is.
   *
   * Measured in Windows 95 Paint, in the Fonts window: the right button on
   * the font name box and on its arrow opened nothing, the list did not
   * drop, and nothing changed on the screen (two rounds). The same with the
   * keys in the size field, where they stayed (2 of 2). The middle button on
   * the font name box and its arrow showed nothing either (2 of 2), with the
   * keys in the box's text or in the size field; whether that press reaches
   * Windows 95 there is not known.
   */
  private onPress(event: PointerEvent): void {
    if (event.button !== 0) {
      event.preventDefault();
      return;
    }

    this.keepFocus(event);
    if (this.open) {
      // Measured in Windows 95 Paint: the size list closed with its arrow
      // without a key leaves the size field empty, also after the pointer
      // has moved over its entries.
      const input = this.field;
      if (input instanceof HTMLInputElement && !this.keyed) {
        input.value = '';
      }
      this.closeList();
    } else {
      this.openList();
    }
  }

  private openList(): void {
    const index = this.entries.indexOf(this.value);
    this.highlighted = this.editable ? -1 : index;
    this.keyed = false;
    const input = this.field;
    if (input instanceof HTMLInputElement) {
      input.select();
    }
    this.first = getFirstShownEntry(
      Math.max(0, index),
      Math.max(0, index),
      this.entries.length,
    );
    this.open = true;
    this.stopHearingPresses?.();
    this.stopHearingPresses = listenToPagePointer(
      this,
      'pointerdown',
      this.documentPointerDown,
      document,
    );
  }

  private closeList(): void {
    this.open = false;
    this.stopHearingPresses?.();
    this.stopHearingPresses = undefined;
  }

  /**
   * Moves the highlight of the open list to an entry with a key. The field
   * shows it at once.
   */
  private highlight(index: number): void {
    if (index === this.highlighted || index < 0) {
      return;
    }

    this.highlighted = index;
    this.keyed = true;
    this.first = getFirstShownEntry(index, this.first, this.entries.length);
    this.showEntry(index);
    if (!this.editable) {
      this.tell('entry-highlight', this.entries[index]);
    }
  }

  private choose(index: number): void {
    this.closeList();
    if (index >= 0) {
      this.showEntry(index);
      this.tell('entry-choose', this.entries[index]);
    }
  }

  /**
   * Shows an entry in the field: a field that can be typed into shows it
   * selected.
   */
  private showEntry(index: number): void {
    const input = this.field;
    if (input instanceof HTMLInputElement) {
      input.value = this.entries[index];
      input.select();
    }
  }

  private tell(type: string, detail: string): void {
    this.dispatchEvent(
      new CustomEvent(type, { detail, bubbles: true, composed: true }),
    );
  }

  /**
   * The keys of the field and of its open list, see onClosedKey() for a
   * closed list. Tab and Esc close the list, and go on to the application.
   * Enter chooses the highlighted font; in the size field it closes the
   * list, and the size shown is taken like a typed one, see
   * takeShownText(). Alt+Down and Alt+Up drop the list of the size field
   * and close it, see toggleByAltArrow().
   */
  private onKeyDown(event: KeyboardEvent): void {
    if (this.toggleByAltArrow(event)) {
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    if (!this.open) {
      this.onClosedKey(event);
      return;
    }

    const { key } = event;
    if (key === 'Escape' || key === 'Tab') {
      this.closeList();
      return;
    }

    if (key === 'Enter') {
      if (this.editable) {
        this.takeShownText();
      } else {
        this.choose(this.highlighted);
      }
    } else {
      const index = this.getEntryAfter(key);
      if (index === undefined) {
        return;
      }
      this.highlight(index);
    }

    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * Closes the open list of a field that can be typed into and tells the
   * text that the field shows, as when the field loses the focus.
   *
   * Measured in Windows 95 Paint in the size field, with "14" typed, the
   * list dropped down and Down pressed twice (3 of 3): Enter closes the
   * list and takes the 18 highlighted, the box stays, and the field keeps
   * the keys with "18" selected. Seen once, with "abc" typed into the
   * dropped list: Enter closes the list and brings the message about the
   * size with the box kept behind it, and Esc on the message gives the
   * field "8" back with the box kept.
   */
  private takeShownText(): void {
    this.closeList();
    const text = this.takeText();
    if (text !== undefined) {
      this.tell('field-commit', text);
    }
  }

  /**
   * Drops or closes the list of a field that can be typed into for Alt+Down
   * and Alt+Up alike, and returns whether the key did that.
   *
   * Measured in Windows 95 Paint in the size field (3 of 3): Alt+Down drops
   * the list with nothing highlighted, Alt+Up closes it with the field's
   * text selected as before, and F4 does not drop it. Seen once each:
   * Alt+Down with the list dropped closes it, "8" selected and the box
   * kept, and Alt+Up with the list closed drops it, so that both keys drop
   * and close the list in turn. Known difference, seen once: with "2"
   * typed, Alt+Up dropped the list with 20 highlighted and "20" in the
   * field, and Tab then took 20; here the list drops with nothing
   * highlighted and the field keeps "2". Not measured: the font field,
   * where neither does anything here (the caret does not move to the end
   * or the start of the text, as the browser moves it on some systems),
   * and a text typed before Alt+Up closes the list, which stays in the
   * field untaken here.
   */
  private toggleByAltArrow(event: KeyboardEvent): boolean {
    const { key, altKey, ctrlKey, metaKey } = event;
    const isArrow = key === 'ArrowDown' || key === 'ArrowUp';
    if (!this.editable || !altKey || ctrlKey || metaKey || !isArrow) {
      return false;
    }
    if (this.open) {
      this.closeList();
    } else {
      this.openList();
    }
    event.preventDefault();
    event.stopPropagation();
    return true;
  }

  /**
   * The keys of a field that cannot be typed into while its list is closed.
   *
   * Measured in Windows 95 Paint in the font field: Down chose the next font
   * and Up the one before, "t" the first font with T, and the text took them
   * at once, as in the open list. Home chose the first font, End the last,
   * PgDn went four entries on and PgUp four back (the list's five rows less
   * one), the text taking each at once.
   */
  private onClosedKey(event: KeyboardEvent): void {
    if (this.editable) {
      return;
    }

    this.highlighted = this.entries.indexOf(this.value);
    const index = this.getEntryAfter(event.key);
    if (index !== undefined) {
      this.highlight(index);
      event.preventDefault();
    }
  }

  /**
   * Returns which entry a key highlights in the open list, or in the font
   * field while its list is closed, see getEntryAfterKey() and
   * getEntryByLetter(), or undefined if the key is not for the list.
   *
   * Measured in Windows 95 Paint: in the size list Home goes to the field's
   * caret, and the keys go on from the size in the field.
   */
  private getEntryAfter(key: string): number | undefined {
    const { editable, entries, field, highlighted } = this;
    if (editable && (key === 'Home' || key === 'End')) {
      return undefined;
    }

    const from =
      highlighted < 0 && field instanceof HTMLInputElement
        ? entries.indexOf(field.value)
        : highlighted;
    const byLetter = key.length === 1 && !editable;
    return (
      getEntryAfterKey(key, from, entries.length) ??
      (byLetter ? getEntryByLetter(entries, from, key) : undefined)
    );
  }

  /**
   * A field that can be typed into tells its text when it loses the focus
   * to another part of the page. A field that is taken away, or a page that
   * loses the focus, tells nothing.
   */
  private onInputBlur(): void {
    this.closeList();
    if (!this.isConnected || !document.hasFocus()) {
      return;
    }

    const text = this.takeText();
    if (text !== undefined) {
      this.tell('field-commit', text);
    }
  }
}
