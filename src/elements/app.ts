import hotkeys from 'hotkeys-js';
import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { createDrawingContext } from '../data/drawing-context';
import {
  connectApp,
  disconnectApp,
  isActiveApp,
} from '../helpers/active-app';
import { getShownBarOffset, pressDockedBar } from '../helpers/bar-drag';
import {
  changeToolSize,
  getToolSizeStep,
} from '../helpers/change-tool-size';
import { deselectTextToolWhenZoomedIn } from '../helpers/deselect-text-tool-when-zoomed-in';
import { getLaunchImage } from '../helpers/file-handling-api';
import {
  type Bar,
  type DockSide,
  getBarPlaceKey,
} from '../helpers/floating-bars';
import { hasUnsavedChanges } from '../helpers/handle-unsaved-changes';
import { isDialogOpen } from '../helpers/dialog';
import { History } from '../helpers/history';
import { isHotkeyHeard } from '../helpers/hotkeys-filter';
import { inlineStyle } from '../helpers/inline-style';
import { isHelpKey } from '../helpers/help-keys';
import { isPointerHeld } from '../helpers/is-pointer-held';
import { normalizeHotkey } from '../helpers/normalize-hotkey';
import {
  loadRecentFiles,
  onRecentFilesChange,
} from '../helpers/recent-files';
import { registerDragDrop } from '../helpers/register-drag-drop';
import {
  getSelectionScaleStep,
  scaleSelection,
} from '../helpers/scale-selection';
import { isThumbnailShown } from '../helpers/show-thumbnail';
import { getTextEditing } from '../helpers/text-editing';
import { updateContext } from '../helpers/update-context';
import { menus } from '../menus/all';
import { SELECTION_MENU_ENTRIES } from '../menus/selection';
import type { DrawingContext } from '../models/drawing-context';
import type { MenuEntry, MenuSeparator } from '../models/menu';
import type { Point } from '../models/point';
// The menu of a selection, which only the application shows.
import './context-menu';
import './help';
import type { HelpElement } from './help';
import type { MenuBar } from './menu-bar';

const defaultHelpText = 'For Help, click Help Topics on the Help Menu.';

/**
 * The application. It is at least as large as Paint's smallest window is
 * without its frame and title bar, 267 by 374 pixels (see its styles): a
 * page that gives it less room, or a box of a page that is smaller, is
 * overflowed by it, and the page decides whether it scrolls or cuts it off.
 */
@customElement('paint-app')
export class App extends LitElement {
  @state() areaText = '';
  @state() coordinateText = '';
  @state() helpText = defaultHelpText;
  /**
   * Whether the menu bar is active: an item marked or a menu open.
   */
  @state() private isMenuBarActive = false;
  @state() drawingContext = createDrawingContext();
  /**
   * Where the menu of a selection is open, in pixels of the window.
   */
  @state() selectionMenuPosition?: Point;

  /**
   * The listeners on the window, which an application on the page has and
   * one taken off it has not, see connectedCallback().
   */
  private readonly beforeUnloadListener = (event: BeforeUnloadEvent): void =>
    this.onBeforeUnload(event);
  private readonly keyDownListener = (event: KeyboardEvent): void =>
    this.onKeyDown(event);
  /**
   * Lays the bars out anew when the page changes its size, see
   * getShownBarOffset().
   */
  private readonly resizeListener = (): void => this.requestUpdate();
  /** Stops following the list of recent files, see connectedCallback(). */
  private stopRecentFiles?: () => void;
  private previousTitle = '';

  static get styles(): CSSResultGroup {
    return css`
      :host {
        --button-face: rgb(192 192 192);
        /*
         * The system's light colour of 3D edges, between the face and the
         * white of --button-light. Measured in Windows 95 Paint at True
         * Color: the outer upper and left line of windows, menus, the arrows
         * and the thumb of scroll bars and the arrows of combo boxes, the
         * inner upper and left line of push buttons and of title bar buttons
         * (their inner lower and right line while they are pushed), the
         * inner lower and right line of fields, of the picture's frame and
         * of the thumbnail's picture, and the light part of the inner ring
         * of option buttons. A screen of 256 colours shows the face colour
         * there instead.
         */
        --button-face-light: rgb(223 223 223);
        --button-light: white;
        --button-dark: rgb(128 128 128);
        --button-darker: black;
        --button-text: black;
        --canvas: rgb(128 128 128);
        --disabled-text: rgb(128 128 128);
        --highlight: rgb(0 0 128);
        --highlight-text: white;
        --highlight-disabled-text: rgb(128 128 128);
        --disabled-text-backdrop: white;
        --selected-background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAAAAABX3VL4AAAADklEQVQIHWP4f4DhwH8ACoADf16N/DIAAAAASUVORK5CYII=');

        --z-index-menu: 10;
        --z-index-dialog: 20;

        font-family:
          -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica,
          Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji',
          'Segoe UI Symbol';
        font-size: 9pt;

        display: inline-flex;
        flex-direction: column;
        /*
         * The windows of the application are placed on it, and its dialogs
         * cover it and nothing of the page around it: the application stands
         * for the screen of Windows 95. A page may place them on a box of its
         * own around the application instead, with "position: static" on it,
         * as the application's own page does on its body: the browser's view
         * then stands for the screen, see getAppRoom(). Placed on the
         * application, the windows are clipped by every box around it whose
         * overflow is not "visible" (one that scrolls, or one with "overflow:
         * hidden" or "clip"), and by the application itself with such an
         * overflow, also a dialog wider than the application, which such a
         * box without a position of its own did not clip before. Dragging
         * the dialog back inside brings the part that was cut off into reach.
         */
        position: relative;
        /*
         * Measured in Windows 95 Paint: the window can be made no smaller
         * than 275 by 400 pixels, with its frame of 4 pixels on each side
         * and its title bar in the 18 rows above the menu bar. What lies
         * inside, 267 by 374 pixels, holds every tool, the options, all
         * colours and the menu bar's titles; the bars are never cut.
         */
        min-width: 267px;
        min-height: 374px;
        background-color: var(--canvas);
        color: var(--button-text);
        isolation: isolate;

        user-select: none;
        -webkit-user-select: none;
        cursor: default;

        -webkit-tap-highlight-color: transparent;
      }

      @media (prefers-color-scheme: dark) {
        :host {
          --button-face: rgb(64 64 64);
          /* Not measured: the dark scheme keeps the face colour here. */
          --button-face-light: rgb(64 64 64);
          --button-light: rgb(128 128 128);
          --button-dark: rgb(32 32 32);
          --button-text: white;
          --canvas: rgb(32 32 32);
          --disabled-text: rgb(64 64 64);
          --highlight: rgb(0 0 128);
          --highlight-text: white;
          --highlight-disabled-text: rgb(128 128 128);
          --disabled-text-backdrop: rgb(192 192 192);
          --selected-background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAAAAABX3VL4AAAADklEQVQIHWNocGBwaAAABIYBga3c92oAAAAASUVORK5CYII=');
        }
      }

      /*
       * Printed, the application shows nothing but the picture, in its own
       * box, without a background: no bar, window or menu, also none that
       * a rule of its own shows on the screen. A page that embeds it prints
       * its own content around it as it is.
       */
      @media print {
        :host {
          background: none;
        }

        :host > :not(div.layout),
        div.layout > :not(div.work-area),
        div.work-area > :not(paint-canvas) {
          display: none !important;
        }

        /*
         * A topic of the help prints instead of the picture, whatever else
         * the rules above hide or show, in the application's place on the
         * page, which prints as it is. The application grows with the
         * printed text, so that it prints complete, over what follows it
         * where the page keeps it to a box; whether it runs over pages
         * depends on the page around it.
         */
        :host([printing-help]) {
          display: block !important;
          height: auto !important;
          overflow: visible !important;
          z-index: 1 !important;
          background: none !important;
        }

        :host([printing-help]) > div.layout,
        :host([printing-help]) paint-canvas {
          display: none !important;
        }

        :host([printing-help]) > paint-help.help {
          display: block !important;
        }
      }

      /*
       * The bars and the picture's area are laid out in a grid of their
       * own, whose rows do not depend on the display that a page gives the
       * application: with a block's display or without a height the area
       * would otherwise get no height at all. The grid is at least the
       * application's least size, also where a page lets the application
       * be smaller, which it then overflows.
       */
      div.layout {
        box-sizing: border-box;
        height: 100%;
        min-width: 267px;
        min-height: 374px;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto auto minmax(0, 1fr) auto auto;
      }

      div.layout > paint-menu-bar {
        grid-row: 1;
      }

      div.layout > paint-tool-bar {
        grid-row: 2;
      }

      div.work-area ~ paint-tool-bar {
        grid-row: 4;
      }

      div.layout > paint-status-bar {
        grid-row: 5;
      }

      div.work-area {
        grid-row: 3;
        overflow: hidden;
        display: flex;
      }

      div.work-area > paint-canvas {
        flex: 1;
      }

      div.work-area > paint-tool-bar {
        width: 57px;
        min-width: 57px;
      }

      paint-tool-bar {
        display: flex;
        flex-direction: column;
      }

      paint-tool-bar.color-box {
        height: 49px;
        justify-content: space-between;
      }

      paint-tool-bar.color-box paint-color-box {
        margin-top: 7px;
      }

      /*
       * Measured in Windows 95 Paint: docked at the top, the colour box's row
       * begins with the line of grey and white below the menu bar, and its
       * content lies 2 rows below it as at the bottom below the line there.
       */
      paint-tool-bar.color-box.top {
        justify-content: flex-start;
      }

      /*
       * Measured in Windows 95 Paint: docked at the right, the tool box is
       * the left one moved over, but its lines at the top and at the bottom
       * lie one column further right.
       */
      paint-tool-bar.right paint-ruler {
        position: relative;
        left: 1px;
      }

      paint-ruler {
        z-index: 1;
      }

      paint-tool-box {
        margin-top: -2px;
        flex: 1;
      }
    `;
  }

  constructor() {
    super();
    this.areaText = '';
    this.coordinateText = '';
    this.helpText = defaultHelpText;
    // The history keeps this first context. Later copies of it share the
    // canvases, the element and the document, which is all the history uses.
    this.drawingContext.history = new History(this.drawingContext);
    this.addEventListener('set-help-text', ((event: CustomEvent) => {
      const bar = this.shadowRoot?.querySelector<MenuBar>('paint-menu-bar');
      if (bar && !bar.takesHelpText(event)) {
        return;
      }
      this.helpText = event.detail ?? defaultHelpText;
    }) as EventListener);
    this.addEventListener('menu-bar-active', ((event: CustomEvent<boolean>) => {
      this.isMenuBarActive = event.detail;
      // The File menu shows the list of recent files as it is stored, also
      // with the changes of another tab, see loadRecentFiles().
      if (event.detail) {
        void loadRecentFiles();
      }
    }) as EventListener);
    this.addEventListener('coordinate', ((event: CustomEvent) => {
      // Measured in Windows 95 Paint: while a menu of the menu bar is open,
      // the coordinates in the status bar keep what they showed. Not
      // measured: the bar active without a menu, which keeps them as well.
      if (this.isMenuBarActive) {
        return;
      }
      this.coordinateText = event.detail
        ? `${event.detail.x},${event.detail.y}`
        : '';
    }) as EventListener);
    this.addEventListener('area', ((event: CustomEvent) => {
      this.areaText = event.detail
        ? `${event.detail.width}x${event.detail.height}`
        : '';
    }) as EventListener);
    this.addEventListener('drawing-context-changed', ((
      event: CustomEvent<DrawingContext>,
    ) => {
      const newContext = event.detail;
      deselectTextToolWhenZoomedIn(newContext);
      this.drawingContext = newContext;
    }) as EventListener);
    this.addEventListener('invoke-action', ((event: CustomEvent) => {
      event.detail(this.drawingContext);
    }) as EventListener);
    this.addEventListener('open-context-menu', ((event: CustomEvent<Point>) => {
      // A menu of the menu bar that is still open closes: one menu shows at
      // a time.
      this.shadowRoot?.querySelector<MenuBar>('paint-menu-bar')?.close();
      this.selectionMenuPosition = event.detail;
    }) as EventListener);
    this.addEventListener('close-context-menu', () => {
      this.selectionMenuPosition = undefined;
    });
    this.addEventListener('canvas-ready', () =>
      getLaunchImage(this.drawingContext),
    );

    registerDragDrop(this);

    // Which keys the shortcuts hear, see isHotkeyHeard(): those of the box
    // for a text and of the Fonts window, not those of a field of the page
    // or of an edit control of a dialog. The filter holds for every
    // application on the page: it looks at nothing but the event, so it is
    // the same for each one that sets it, and stays right when one is taken
    // off the page.
    hotkeys.filter = isHotkeyHeard;
    this.registerHotkeys(menus);
  }

  registerHotkeys(menus: (MenuEntry | MenuSeparator)[]): void {
    menus
      .filter((entry): entry is MenuEntry => {
        return !('separator' in entry && entry.separator);
      })
      .forEach((entry) => {
        if ('entries' in entry && Array.isArray(entry.entries)) {
          this.registerHotkeys(entry.entries);
        }

        if ('shortcut' in entry && typeof entry.shortcut === 'string') {
          hotkeys(normalizeHotkey(entry.shortcut), () => {
            // Only the active application acts on the key and takes it
            // from the page, see Activity; one that was taken off the page
            // is never active. The shortcuts stay registered for when it is
            // put back.
            if (!isActiveApp(this)) {
              return true;
            }
            // Measured in Windows 95 Paint: the shortcuts of the menus do
            // nothing while a mouse button is held in the picture. A dialog
            // takes the keys as well: Ctrl+I with a button of it in focus
            // must not invert the picture behind it.
            // An open box for a text can keep them back as well, see
            // TextBoxKeys.
            if (
              !isDialogOpen(this) &&
              !isPointerHeld(this.drawingContext) &&
              !getTextEditing(this.drawingContext)?.keepsShortcuts() &&
              this.canActionExecute(entry, this.drawingContext)
            ) {
              this.dispatchEvent(
                new CustomEvent('invoke-action', {
                  detail: entry.instance?.execute.bind(entry.instance),
                  bubbles: true,
                  composed: true,
                }),
              );
            }
            return false;
          });
        }
      });
  }

  canActionExecute(entry: MenuEntry, drawingContext: DrawingContext): boolean {
    if (!entry.instance) {
      return false;
    }

    if (!entry.instance.canExecute) {
      return true;
    }

    return entry.instance.canExecute(drawingContext);
  }

  render(): TemplateResult {
    return html`
      <div class="layout">
        <paint-menu-bar
          .entries="${menus}"
          .drawingContext="${this.drawingContext}"
        ></paint-menu-bar>
        ${this.renderDockedColorBox('top')}
        <div class="work-area">
          ${this.renderDockedToolBox('left')}
          <paint-canvas
            .drawingContext="${this.drawingContext}"
            .menuBarActive="${this.isMenuBarActive}"
          ></paint-canvas>
          ${this.renderDockedToolBox('right')}
        </div>
        ${this.renderDockedColorBox('bottom')}
        ${this.drawingContext.view.statusBar
          ? html` <paint-status-bar
              helpText="${this.helpText}"
              coordinateText="${this.coordinateText}"
              areaText="${this.areaText}"
            ></paint-status-bar>`
          : ''}
      </div>
      ${this.drawingContext.view.textToolbar
        ? html` <paint-dialog-text-toolbar
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-text-toolbar>`
        : ''}
      ${this.renderFloatingBar('toolBox')}
      ${this.renderFloatingBar('colorBox')}
      ${isThumbnailShown(this.drawingContext)
        ? html` <paint-dialog-thumbnail
            .drawingContext="${this.drawingContext}"
          ></paint-dialog-thumbnail>`
        : ''}
      <paint-help class="help"></paint-help>
      <paint-context-menu
        label="Selection"
        isSelectionMenu
        .entries="${SELECTION_MENU_ENTRIES}"
        .drawingContext="${this.drawingContext}"
        .position="${this.selectionMenuPosition}"
      ></paint-context-menu>
    `;
  }

  /**
   * Returns whether a bar shows docked at the given side.
   */
  private isDockedAt(bar: Bar, side: DockSide): boolean {
    const { view } = this.drawingContext;
    const place = view[getBarPlaceKey(bar)];
    return view[bar] && place.docked && place.side === side;
  }

  /**
   * Shows the tool box docked at the given side, if it is there: beside the
   * picture's area, at the left or the right.
   */
  private renderDockedToolBox(side: DockSide): TemplateResult | '' {
    return this.isDockedAt('toolBox', side)
      ? html` <paint-tool-bar
          class="${side}"
          @pointerdown="${(event: PointerEvent) =>
            pressDockedBar(this, 'toolBox', event)}"
        >
          <paint-ruler></paint-ruler>
          <paint-tool-box
            .drawingContext="${this.drawingContext}"
            style="${inlineStyle({
              'margin-top': `${getShownBarOffset(this, 'toolBox') - 2}px`,
            })}"
          ></paint-tool-box>
          <paint-ruler></paint-ruler>
        </paint-tool-bar>`
      : '';
  }

  /**
   * Shows the colour box docked at the given side, if it is there: below
   * the picture's area or above it, with its line below or above it.
   */
  private renderDockedColorBox(side: DockSide): TemplateResult | '' {
    return this.isDockedAt('colorBox', side) ? this.renderColorRow(side) : '';
  }

  /**
   * Returns the row of the docked colour box, see renderDockedColorBox().
   */
  private renderColorRow(side: DockSide): TemplateResult {
    const box = html`<paint-color-box
      .drawingContext="${this.drawingContext}"
      style="${inlineStyle({
        'margin-left': `${getShownBarOffset(this, 'colorBox')}px`,
      })}"
    ></paint-color-box>`;
    const ruler = html`<paint-ruler></paint-ruler>`;
    return html` <paint-tool-bar
      class="color-box ${side}"
      @pointerdown="${(event: PointerEvent) =>
        pressDockedBar(this, 'colorBox', event)}"
    >
      ${side === 'top' ? [ruler, box] : [box, ruler]}
    </paint-tool-bar>`;
  }

  /**
   * Shows the window of a bar that floats, see FloatingBarDialog.
   */
  private renderFloatingBar(bar: Bar): TemplateResult | '' {
    const { view } = this.drawingContext;
    return view[bar] && !view[getBarPlaceKey(bar)].docked
      ? html`<paint-dialog-floating-bar
          .bar="${bar}"
          .drawingContext="${this.drawingContext}"
        ></paint-dialog-floating-bar>`
      : '';
  }

  /**
   * Tells the page when the title of the document has changed, after the
   * application has been rendered.
   */
  protected updated(): void {
    this.dispatchTitleChangeEvent();
  }

  private dispatchTitleChangeEvent(): void {
    if (this.previousTitle !== this.drawingContext.document.title) {
      this.previousTitle = this.drawingContext.document.title;
      this.dispatchEvent(
        new CustomEvent<{ title: string }>('titlechange', {
          detail: { title: this.drawingContext.document.title },
          composed: true,
          bubbles: true,
        }),
      );
    }
  }

  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (hasUnsavedChanges(this.drawingContext)) {
      event.preventDefault();
      event.returnValue = '';
    }
  }

  /**
   * Lets the plus and the minus key make the selected box larger or smaller,
   * or else change the size of the selected tool, as in Windows 95 Paint.
   * Unlike there, the plus and the minus typed in the main block of the
   * keyboard count as well, see getToolSizeStep().
   */
  onKeyDown(event: KeyboardEvent): void {
    // A dialog takes the keys: with a link or a button of it in focus, they
    // would make the box behind it larger or change the size of a tool.
    // The keys of an application that is not active are the page's, see
    // Activity.
    if (!isActiveApp(this) || isDialogOpen(this)) {
      return;
    }

    // Measured in Windows 95 Paint: F1 opens Help Topics, but does nothing
    // while the button is held in the picture. In a dialog, F1 is the
    // dialog's own, see getKeyStep().
    if (isHelpKey(event)) {
      event.preventDefault();
      if (!isPointerHeld(this.drawingContext)) {
        this.shadowRoot?.querySelector<HelpElement>('paint-help')?.showTopics();
      }
      return;
    }

    const scaleStep = getSelectionScaleStep(event);
    if (scaleStep !== 0 && scaleSelection(this.drawingContext, scaleStep)) {
      event.preventDefault();
      updateContext(this);
      return;
    }

    const step = getToolSizeStep(event);
    if (step !== 0 && changeToolSize(this.drawingContext, step)) {
      event.preventDefault();
      // The canvas shows the new size at once. A tool that looks at the Shift
      // key then finds it as it is now, not as it was when the pointer moved.
      this.drawingContext.shiftKey = event.shiftKey;
      updateContext(this);
    }
  }

  /**
   * Adds the listeners on the window each time the application is put on the
   * page, also when it is put back after it was taken off. A listener that
   * is added twice is still heard once.
   */
  connectedCallback(): void {
    super.connectedCallback();

    window.addEventListener('beforeunload', this.beforeUnloadListener);
    window.addEventListener('keydown', this.keyDownListener);
    window.addEventListener('resize', this.resizeListener);
    connectApp(this);
    // The list of recent files of the File menu: an open menu shows a list
    // that has been read again.
    this.stopRecentFiles = onRecentFilesChange(() =>
      this.shadowRoot
        ?.querySelector<MenuBar>('paint-menu-bar')
        ?.requestUpdate(),
    );
    void loadRecentFiles();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();

    window.removeEventListener('beforeunload', this.beforeUnloadListener);
    window.removeEventListener('keydown', this.keyDownListener);
    window.removeEventListener('resize', this.resizeListener);
    disconnectApp(this);
    this.stopRecentFiles?.();
  }
}
