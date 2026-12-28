import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  nothing,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import {
  getMenuKeyResult,
  isMenuEntryEnabled,
  MenuKey,
} from '../helpers/menu-keys';
import { getMenuMargin, getScale } from '../helpers/menu-on-page';
import {
  isLeftReleaseDuringRightButton,
  isRightPress,
  isRightReleaseDuringOtherButton,
} from '../helpers/mouse-buttons';
import { renderMnemonic } from '../helpers/render-mnemonic';
import { isOnSeparator } from '../helpers/menu-separator';
import type { MenuEntry, MenuSeparator } from '../models/menu';

/**
 * What the pointer does on an entry of a menu that the menu bar controls,
 * see Menu.controlled.
 */
export interface MenuPointerDetail {
  type:
    | 'highlight'
    | 'enter'
    | 'leave'
    | 'leave-frame'
    | 'release'
    | 'click'
    | 'separator';
  level: 0 | 1;
  index: number;
  button: number;
  pointerType: string;
  clientX: number;
  clientY: number;
}

@customElement('paint-menu')
export class Menu extends LitElement {
  @property() entries: (MenuEntry | MenuSeparator)[] = [];
  @property() drawingContext = DRAWING_CONTEXT;
  /**
   * Whether the shortcuts of the entries are left out, as in the menu of a
   * selection.
   */
  @property({ type: Boolean }) hideShortcuts = false;
  /**
   * What the menu is called for those who cannot see it.
   */
  @property() label?: string;
  /**
   * The index of the entry that is highlighted, by the pointer or by the
   * keyboard, or -1.
   */
  @state() highlighted = -1;
  /**
   * Whether the menu bar decides what the pointer does in this menu: the
   * menu tells it with "menu-pointer" events what the pointer does and shows
   * the highlight and the sub menu it is given.
   */
  @property({ type: Boolean }) controlled = false;
  /**
   * 0 for a menu of the menu bar, 1 for its sub menu.
   */
  @property({ type: Number }) level = 0;
  /**
   * Whether the menu keeps off the page's right edge by itself, see
   * keepOnPage(): the menus of the menu bar and their sub menus. The other
   * menus are placed by those who show them.
   */
  @property({ type: Boolean }) fitsPage = false;

  /** The margin on the left that keepOnPage() gives the menu. */
  private marginLeft = 0;
  /**
   * Whether a menu of the menu bar was opened by the pointer, not by keys,
   * see getMenuBesideTitleLeft().
   */
  @property({ type: Boolean }) byPointer = false;
  /**
   * The entry whose sub menu shows, or -1.
   */
  @property({ type: Number }) openSubmenu = -1;
  /**
   * The highlighted entry of the sub menu that shows, or -1.
   */
  @property({ type: Number }) subHighlighted = -1;
  /**
   * Whether a left click while the right button is held makes the right
   * release choose nothing, as in the menu of a selection, see
   * followButtons().
   */
  @property({ type: Boolean }) leftClickStopsRightChoice = false;
  /**
   * Whether the release of the right button that is held now chooses the
   * entry it happens on, see chooseAtRightRelease(). Each press of the right
   * button begins with it set, see rightPressListener.
   */
  private rightReleaseChooses = true;
  private readonly rightPressListener = (event: PointerEvent): void => {
    if (isRightPress(event)) {
      this.rightReleaseChooses = true;
    }
  };

  static get styles(): CSSResultGroup {
    return css`
      /*
       * Measured in Windows 95 Paint at True Color: the frame's outer line is
       * the light edge colour above and left and black below and right.
       */
      :host {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: var(--z-index-menu);
        display: inline-block;
        box-sizing: border-box;
        border: 1px solid var(--button-darker);
        border-top: 1px solid var(--button-face-light);
        border-left: 1px solid var(--button-face-light);
        background-color: var(--button-face);
        color: var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint, on View > Zoom: the sub menu's frame
       * begins 5 columns left of the menu's last column and 3 rows above its
       * entry, so that its first entry is level with it.
       */
      :host(.submenu) {
        top: -3px;
        left: calc(100% - 3px);
      }

      div.frame {
        border: 1px solid var(--canvas);
        border-top: 1px solid var(--button-light);
        border-left: 1px solid var(--button-light);
        display: grid;
        grid-template-columns: 22px auto auto 19px;
        padding: 1px;
        white-space: nowrap;
      }

      div.frame:focus {
        outline: none;
      }

      /*
       * Measured in Windows 95 Paint, in the menu of a selection: a separator
       * is 9 pixels high, its dark and its light line in the fourth and the
       * fifth row.
       */
      paint-ruler {
        grid-column: 1 / span 4;
        margin: 3px 0 4px;
      }

      .menu-entry {
        display: contents;
      }

      /*
       * Measured in Windows 95 Paint, in the menu of a selection: an entry is
       * 17 pixels high and its capitals end in its twelfth row. The text's
       * line lies 2 pixels below the entry's top; a font whose line is higher
       * than 13 pixels makes the entry higher (the app's own).
       */
      .menu-entry span {
        box-sizing: border-box;
        min-height: 17px;
        padding: 2px 0;
        position: relative;
      }

      .menu-entry span .mnemonic {
        text-decoration: underline;
      }

      /*
       * Measured in Windows 95 Paint, in View: the check mark, 7 by 7 pixels,
       * lies in the entry's rows 5 to 11 and the menu's columns 9 to 15; the
       * arrow of an entry with a sub menu, 4 by 7 pixels, in the entry's rows
       * 4 to 10, its last column 9 columns left of the menu's last one.
       */
      .menu-entry .selection svg {
        height: 9px;
        width: 9px;
        margin-left: 5px;
        position: relative;
        top: 1px;
      }

      .menu-entry .opener svg {
        height: 7px;
        width: 4px;
        margin-left: 9px;
        position: relative;
        top: -1px;
      }

      .menu-entry span.shortcut {
        padding-left: 9px;
      }

      .menu-entry span {
        fill: var(--button-text);
      }

      .menu-entry.default span {
        font-weight: bold;
      }

      .menu-entry.highlighted span {
        background-color: var(--highlight);
        color: var(--highlight-text);
        fill: var(--highlight-text);
      }

      .menu-entry.disabled.highlighted span {
        color: var(--highlight-disabled-text);
        fill: var(--highlight-disabled-text);
        text-shadow: none;
      }

      .menu-entry.disabled.highlighted svg .shadow {
        fill: transparent;
      }

      .menu-entry.disabled span {
        color: var(--disabled-text);
        fill: var(--disabled-text);
        text-shadow: 1px 1px 0 var(--disabled-text-backdrop);
      }

      .disabled svg .shadow {
        fill: var(--disabled-text-backdrop);
      }
    `;
  }

  constructor() {
    super();
    this.addEventListener('click', (event) => event.stopPropagation());
    // The menu closes when an entry is chosen, here or in a menu it opens,
    // and the pointer has not left the entry. It opens without a highlight.
    this.addEventListener('action-executed', () => (this.highlighted = -1));
    // The window of a sub menu takes its outer line as well.
    this.addEventListener('pointerenter', (event) => this.enterWindow(event));
    // After the entries have heard of it, wherever on the menu it happens.
    this.addEventListener('pointermove', (event) => this.followButtons(event));
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Wherever the right button is pressed, also off the menu.
    window.addEventListener('pointerdown', this.rightPressListener, true);
    window.addEventListener('pointermove', this.rightPressListener, true);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('pointerdown', this.rightPressListener, true);
    window.removeEventListener('pointermove', this.rightPressListener, true);
  }

  /**
   * Notes a release of the left button while the right one is held, see
   * isLeftReleaseDuringRightButton(): the release of that right button
   * chooses nothing; the next press of the right button chooses again. Only
   * in the menu of a selection, see leftClickStopsRightChoice: in the menu
   * of a box for a text the right release chooses as before (not measured
   * with the left button). Not measured: the left button pressed and
   * released outside of the menu, which the menu does not hear of; the left
   * button pressed again and still held at the right release, which chooses
   * nothing here; the right button released off the menu after such a left
   * click, and a right click on an entry then, which chooses here.
   */
  private followButtons(event: PointerEvent): void {
    if (
      this.leftClickStopsRightChoice &&
      isLeftReleaseDuringRightButton(event)
    ) {
      this.rightReleaseChooses = false;
    }
  }

  /**
   * Chooses the entry on which the right button is released, unless the
   * left button was pressed and released while the right one was held, see
   * followButtons(): the menu then stays open, see
   * isLeftReleaseDuringRightButton().
   */
  private chooseAtRightRelease(entry: MenuEntry): void {
    if (this.rightReleaseChooses) {
      this.execute(entry);
    }
  }

  protected updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (this.fitsPage) {
      this.keepOnPage();
    }
  }

  /**
   * Keeps a menu of the menu bar and its sub menu on the page: moves a menu
   * that would reach past the page's right edge to the left, see
   * getMenuBarMenuLeft(), opens it above its title or pushes it up where it
   * would reach past the lower edge, see getMenuBarMenuTop() and
   * getMenuBesideTitleLeft(), and opens a sub menu to the left of its menu
   * or flipped up, see getSubMenuLeft() and getSubMenuTop(). The page's
   * edges are the edges of the browser's view, where the page is cut: a
   * menu may leave the box of the application, as a menu of Windows 95
   * leaves Paint's window.
   *
   * Where a transform turns the application, a menu would move the other
   * way: it is then left where it opens on that side, as it was before.
   *
   * Measured in Windows 95 Paint with the sub menu of View > Zoom at the
   * left: Right opens it with its first entry highlighted, Left closes it
   * and Zoom stays highlighted, and Left on Zoom with the sub menu closed
   * opens the Edit menu, as with the sub menu at the right (2 of 2). Not
   * measured: a title that lies above the page's first row, as where a
   * page that embeds the application was scrolled: its menu opens below
   * it, also where that is above the page in part.
   */
  private keepOnPage(): void {
    this.setMarginLeft(0);
    this.style.marginTop = '';
    const { left, top, width, height } = this.getBoundingClientRect();
    const ownWidth = Number.parseFloat(getComputedStyle(this).width);
    // The title of a menu of the menu bar holds it; the entry of a sub
    // menu holds the sub menu.
    const holder = this.parentElement?.getBoundingClientRect();
    const owner =
      this.level === 1 ? (this.getRootNode() as ShadowRoot).host : undefined;
    const view = document.documentElement;
    // A page may shrink or enlarge the application with a transform.
    const scale = getScale(width, ownWidth);
    const margin = getMenuMargin({
      left,
      top,
      width,
      height,
      ...(owner
        ? { menuLeft: owner.getBoundingClientRect().left, entry: holder }
        : { title: holder, byPointer: this.byPointer }),
      pageWidth: view.clientWidth,
      pageHeight: view.clientHeight,
      scale,
    });
    this.setMarginLeft(margin.x);
    if (margin.y !== 0) {
      this.style.marginTop = `${margin.y}px`;
    }
    const moved = this.getBoundingClientRect();
    if (Math.sign(moved.left - left) !== Math.sign(margin.x)) {
      this.setMarginLeft(0);
    }
    if (Math.sign(moved.top - top) !== Math.sign(margin.y)) {
      this.style.marginTop = '';
    }
    if (this.level) {
      this.alignToPixels(scale);
    }
  }

  /**
   * Moves the menu to the left or right by the given pixels of its own,
   * kept as a number, as the style's text keeps fewer digits.
   */
  private setMarginLeft(margin: number): void {
    this.marginLeft = margin;
    this.style.marginLeft = margin === 0 ? '' : `${margin}px`;
  }

  /**
   * Moves a sub menu whose edge next to its entry lies inside of a pixel
   * of the screen (a device pixel) onto the nearest whole one, where the
   * browser draws that edge anyway: otherwise the browser gives the pointer
   * in that whole pixel to the sub menu, which would take a column of its
   * entry from the menu, or leave a column of the drawn sub menu to the
   * menu. The drawing wins: the sub menu stays where it is when the move
   * would draw its other edge one pixel off, and where a pixel of the view
   * takes a part of a screen's pixel (a ratio such as 1.25), as the browser
   * then draws the frames of a moved sub menu otherwise; there the pointer
   * at its edge may go to the sub menu or to the menu by a pixel of the
   * screen.
   */
  private alignToPixels(scale: number): void {
    const ratio = window.devicePixelRatio || 1;
    if (!Number.isInteger(ratio)) {
      return;
    }
    const menu = (this.getRootNode() as ShadowRoot).host;
    const { left, right } = this.getBoundingClientRect();
    const opensLeft = left < menu.getBoundingClientRect().left;
    const [edge, other] = opensLeft ? [right, left] : [left, right];
    const toScreen = (x: number): number => Math.round(x * ratio);
    const part = toScreen(edge) / ratio - edge;
    if (part !== 0 && toScreen(other + part) === toScreen(other)) {
      this.setMarginLeft(this.marginLeft + part / scale);
    }
  }

  render(): TemplateResult {
    // A screen reader is told that this is a menu, which entries it has and
    // which of them is highlighted while the menu has the focus.
    return html` <div
      class="frame"
      @pointermove="${(event: PointerEvent) => this.onFramePointerMove(event)}"
      @pointerleave="${(event: PointerEvent) => this.leaveSeparator(event)}"
      role="menu"
      tabindex="-1"
      aria-label="${this.label ?? nothing}"
      aria-activedescendant="${this.isEntry(this.highlighted)
        ? `entry-${this.highlighted}`
        : nothing}"
    >
      ${this.entries.map((entry, index) => this.getMenuEntry(entry, index))}
    </div>`;
  }

  getMenuEntry(
    entry: MenuEntry | MenuSeparator,
    index: number,
  ): TemplateResult {
    if ('separator' in entry) {
      return html` <paint-ruler role="separator"></paint-ruler>`;
    }

    // An entry that opens another menu holds that menu, so it is named by
    // its caption alone.
    const hasCheck = !!entry.instance?.isChecked;
    return html`
      <div
        id="entry-${index}"
        class="${this.getEntryClass(entry, index)}"
        role="${hasCheck ? 'menuitemcheckbox' : 'menuitem'}"
        aria-checked="${hasCheck ? this.isChecked(entry) : nothing}"
        aria-disabled="${this.isDisabled(entry)}"
        aria-haspopup="${entry.entries ? 'menu' : nothing}"
        aria-expanded="${entry.entries ? index === this.openSubmenu : nothing}"
        aria-label="${entry.entries ? entry.caption : nothing}"
        @click="${(event: MouseEvent) => this.onClick(event, entry, index)}"
        @pointerup="${(event: PointerEvent) =>
          this.onPointerUp(event, entry, index)}"
        @pointerenter="${(event: PointerEvent) =>
          this.highlightUnderPointer(event, index)}"
        @pointermove="${(event: PointerEvent) =>
          this.onPointerMove(event, entry, index)}"
        @pointerdown="${(event: PointerEvent) =>
          this.highlightUnderPointer(event, index)}"
        @pointerleave="${(event: PointerEvent) => this.onPointerLeave(event)}"
      >
        <span class="selection">
          ${this.isChecked(entry)
            ? html` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">
                <path
                  class="shadow"
                  fill="transparent"
                  d="M4,7v2h1V8h1V7h1V6h1V5h1V2H8L4,7z"
                />
                <path
                  d="M1,3v3h1v1h1v1h1V7h1V6h1V5h1V4h1V1H7v1H6v1H5v1H4v1H3V4H2V3H1z"
                />
              </svg>`
            : ''}
        </span>
        <span>${renderMnemonic(entry.caption, entry.mnemonic)}</span>
        ${this.renderShortcut(entry)}
        <span class="opener">
          ${entry.entries
            ? html` <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 7">
                  <path d="M0,0v7h1V6h1V5h1V4h1V3H3V2H2V1H1V0H0z" />
                </svg>
                ${this.renderSubmenu(entry, index)}`
            : ''}
        </span>
      </div>
    `;
  }

  /**
   * Renders the sub menu of an entry while it shows.
   */
  private renderSubmenu(entry: MenuEntry, index: number): TemplateResult {
    return index === this.openSubmenu
      ? html`<paint-menu
          class="submenu"
          ?controlled="${this.controlled}"
          ?fitsPage="${this.fitsPage}"
          level="1"
          .highlighted="${this.subHighlighted}"
          .label="${entry.caption}"
          .entries="${entry.entries ?? []}"
          .drawingContext="${this.drawingContext}"
        ></paint-menu>`
      : html``;
  }

  isChecked(entry: MenuEntry): boolean {
    return !!(
      entry.instance?.isChecked && entry.instance.isChecked(this.drawingContext)
    );
  }

  isDisabled(entry: MenuEntry): boolean {
    return !isMenuEntryEnabled(entry, this.drawingContext);
  }

  /**
   * Carries out what the given key does in this menu: highlights an entry or
   * chooses one, see getMenuKeyResult(). Returns whether the menu is to be
   * closed. Choosing an entry closes it as well, see execute().
   */
  handleKey(key: MenuKey): boolean {
    const result = getMenuKeyResult(
      this.entries,
      this.highlighted,
      key,
      (entry) => isMenuEntryEnabled(entry, this.drawingContext),
    );
    if (result.type === 'highlight') {
      this.highlight(result.index);
    } else if (result.type === 'choose') {
      this.execute(this.entries[result.index] as MenuEntry);
    }
    return result.type === 'close';
  }

  /**
   * Gives the menu the focus, so that a screen reader says that a menu has
   * opened and reads out the entries as they are highlighted.
   */
  takeFocus(): void {
    this.renderRoot
      .querySelector<HTMLElement>('div.frame')
      ?.focus({ preventScroll: true });
  }

  private getEntryClass(entry: MenuEntry, index: number): string {
    return [
      'menu-entry',
      entry.isDefault ? 'default' : '',
      this.isDisabled(entry) ? 'disabled' : '',
      index === this.highlighted ? 'highlighted' : '',
    ].join(' ');
  }

  /**
   * Highlights the entry with the given index (-1 for none) and shows its
   * help text in the status bar.
   */
  private highlight(index: number): void {
    this.highlighted = index;
    const entry = this.entries[index];
    this.setHelpText(entry && 'helpText' in entry ? entry.helpText : undefined);
  }

  /**
   * Highlights the entry under the pointer, if it is not highlighted yet.
   * Measured in Windows 95 Paint: after a key has moved the highlight away
   * from the entry the pointer rests on, a move of the pointer inside of
   * that entry and a press on it take the highlight back, and the click
   * chooses that entry.
   */
  private highlightUnderPointer(event: PointerEvent, index: number): void {
    if (this.isFromSubmenu(event)) {
      return;
    }
    if (this.controlled) {
      this.tell('highlight', index, event);
    } else if (this.highlighted !== index) {
      this.highlight(index);
    }
  }

  /**
   * Highlights the entry under the pointer, and chooses it when the move
   * tells of the release of the right button while another button is still
   * held, see isRightReleaseDuringOtherButton(): the browser sends no
   * release of the pointer then. This holds for every menu that the menu
   * bar does not control: the menu of a selection, of an open box for a
   * text, "What's This?" and the menus of the title bars of the dialogs and
   * of the thumbnail. Measured in Windows 95 Paint for the menu of an open
   * box for a text and the title menu of a dialog: the right release with
   * the middle button held chooses the entry under the pointer, as without
   * it (2 of 2 each). Not measured for "What's This?" and the title menu of
   * the thumbnail: they follow their rule for a plain release of the right
   * button. The menus of the menu bar are left as they are.
   */
  private onPointerMove(
    event: PointerEvent,
    entry: MenuEntry,
    index: number,
  ): void {
    this.highlightUnderPointer(event, index);
    if (
      !this.controlled &&
      !this.isFromSubmenu(event) &&
      isRightReleaseDuringOtherButton(event)
    ) {
      this.chooseAtRightRelease(entry);
    }
  }

  /**
   * Returns whether the index is that of an entry, not of a separator.
   */
  private isEntry(index: number): boolean {
    const entry = this.entries[index];
    return !!entry && !('separator' in entry);
  }

  /**
   * Returns whether the index is that of a separator.
   */
  private isSeparator(index: number): boolean {
    const entry = this.entries[index];
    return !!entry && 'separator' in entry;
  }

  /**
   * Returns by how much a page shrinks or enlarges the menu, see getScale().
   */
  private getOwnScale(): number {
    return getScale(
      this.getBoundingClientRect().width,
      Number.parseFloat(getComputedStyle(this).width),
    );
  }

  /**
   * Tells the bar when the pointer is on a separator of the bar's menu, see
   * reachMenuBarSeparator(): the moves inside of the frame decide by where
   * the pointer is, from whichever side it comes. A pointer that an entry
   * holds (a finger) stays with that entry.
   */
  private onFramePointerMove(event: PointerEvent): void {
    const target = event.target as Element;
    if (
      !this.controlled ||
      this.level ||
      this.isFromSubmenu(event) ||
      target.hasPointerCapture?.(event.pointerId)
    ) {
      return;
    }
    const index = this.getSeparatorAt(event.clientX, event.clientY);
    if (index >= 0) {
      this.tell('separator', index, event);
    } else if (target.classList.contains('frame')) {
      this.leaveSeparator(event);
    }
  }

  /**
   * Tells the bar that the pointer has left the separator that is its
   * current place for the menu's frame or for outside of the menu, see
   * leaveMenuBarEntry(). Only the bar's menu has such a place: the pointer
   * on a separator of a sub menu highlights nothing there.
   */
  private leaveSeparator(event: PointerEvent): void {
    if (this.controlled && this.isSeparator(this.highlighted)) {
      this.tell('leave', -1, event);
    }
  }

  /**
   * Tells the bar that the pointer has come into the window of the sub
   * menu, see enterSubMenuWindow().
   */
  private enterWindow(event: PointerEvent): void {
    if (this.controlled && this.level) {
      this.tell('enter', -1, event);
    }
  }

  /**
   * Returns how the pointer leaves an entry: for another entry, or for no
   * entry of the sub menu, see leaveSubMenuEntryForFrame(), or for the frame
   * of the bar's menu, see leaveMenuBarEntry().
   */
  private getLeaveType(
    onto: Element | null,
    ontoEntry: boolean,
  ): MenuPointerDetail['type'] {
    if (ontoEntry) {
      return 'leave';
    }
    return this.level || onto?.getRootNode() === this.renderRoot
      ? 'leave-frame'
      : 'leave';
  }

  /**
   * Returns the index of the separator at a point, or -1.
   */
  private getSeparatorAt(x: number, y: number): number {
    const rulers = Array.from(this.renderRoot.querySelectorAll('paint-ruler'));
    const indexes = this.entries.flatMap((entry, index) =>
      'separator' in entry ? [index] : [],
    );
    const scale = this.getOwnScale();
    const at = rulers.findIndex((ruler) => {
      const { marginTop, marginBottom } = getComputedStyle(ruler);
      const { left, right, top, bottom } = ruler.getBoundingClientRect();
      return isOnSeparator(x, y, {
        left,
        right,
        top,
        bottom,
        marginTop: Number.parseFloat(marginTop) * scale,
        marginBottom: Number.parseFloat(marginBottom) * scale,
      });
    });
    return at < 0 ? -1 : (indexes[at] ?? -1);
  }

  private onPointerLeave(event: PointerEvent): void {
    if (this.controlled) {
      // On to another entry of the bar's menu, the highlight of that entry
      // follows; a sub menu stays until the delay has passed. A finger that
      // Zoom holds and that is lifted over the frame leaves Zoom here, and
      // its sub menu closes once the delay has passed: the application's
      // own choice.
      const onto = event.relatedTarget as Element | null;
      const ontoEntry = !!onto?.closest('.menu-entry');
      if (!this.level && ontoEntry) {
        return;
      }
      this.tell(this.getLeaveType(onto, ontoEntry), -1, event);
    } else {
      this.highlight(-1);
    }
  }

  /**
   * Chooses the entry on which the right mouse button is released, as the
   * left button does with a click. Measured in Windows 95 Paint: a menu that
   * opens with the press of the right button inside of a selection chooses
   * the entry the button is released on.
   */
  private onPointerUp(
    event: PointerEvent,
    entry: MenuEntry,
    index: number,
  ): void {
    if (this.isFromSubmenu(event)) {
      return;
    }
    if (this.controlled) {
      this.tell('release', index, event);
    } else if (event.button === 2) {
      this.chooseAtRightRelease(entry);
    }
  }

  private onClick(event: MouseEvent, entry: MenuEntry, index: number): void {
    if (this.isFromSubmenu(event)) {
      return;
    }
    if (this.controlled) {
      this.tell('click', index, event);
    } else {
      this.execute(entry);
    }
  }

  /**
   * Returns whether an event comes from the sub menu that this menu holds
   * in one of its entries, which tells of it itself.
   */
  private isFromSubmenu(event: MouseEvent): boolean {
    const path = event.composedPath();
    if (path.slice(0, path.indexOf(this)).some((t) => t instanceof Menu)) {
      return true;
    }
    // The pointer that enters the sub menu enters its entry as well.
    const rect = this.renderRoot
      .querySelector('paint-menu')
      ?.getBoundingClientRect();
    return (
      !!rect &&
      event.clientX >= rect.left &&
      event.clientX < rect.right &&
      event.clientY >= rect.top &&
      event.clientY < rect.bottom
    );
  }

  /**
   * Tells the menu bar what the pointer does on an entry of this menu (-1
   * for none), see controlled.
   */
  private tell(
    type: MenuPointerDetail['type'],
    index: number,
    event: MouseEvent,
  ): void {
    const pointerType = 'pointerType' in event ? event.pointerType : 'mouse';
    this.dispatchEvent(
      new CustomEvent<MenuPointerDetail>('menu-pointer', {
        detail: {
          type,
          level: this.level ? 1 : 0,
          index,
          button: event.button,
          pointerType: String(pointerType),
          clientX: event.clientX,
          clientY: event.clientY,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private renderShortcut({ shortcut }: MenuEntry): TemplateResult {
    return this.hideShortcuts || !shortcut
      ? html`<span></span>`
      : html`<span class="shortcut">${shortcut}</span>`;
  }

  execute(entry: MenuEntry): void {
    if (!this.isDisabled(entry) && entry.instance?.execute) {
      this.dispatchEvent(
        new CustomEvent('invoke-action', {
          detail: entry.instance.execute.bind(entry.instance),
          bubbles: true,
          composed: true,
        }),
      );
      this.dispatchEvent(
        new CustomEvent('action-executed', { bubbles: true, composed: true }),
      );
    }
  }

  setHelpText(value?: string): void {
    this.dispatchEvent(
      new CustomEvent('set-help-text', {
        detail: value,
        bubbles: true,
        composed: true,
      }),
    );
  }
}
