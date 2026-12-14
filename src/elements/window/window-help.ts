import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { DIALOG_HELP_TEXTS } from '../../data/dialog-help';
import {
  type DialogHelpKey,
  findHelpPart,
  getHelpStep,
  type HelpInput,
  type HelpPartBoxes,
  type HelpState,
  type HelpStep,
  type HelpTarget,
  hidesHelpWindow,
  joinBoxes,
} from '../../helpers/dialog-help';
import { DIALOG_HELP_PARTS } from '../../helpers/dialog-help-parts';
import { getFocusedElement } from '../../helpers/get-focused-element';
import { inlineStyle } from '../../helpers/inline-style';
import type { MenuEntry } from '../../models/menu';
import type { Point } from '../../models/point';
import type { Box } from '../../models/selection';
import type { Menu } from '../menu';
import type { Window } from './window';
import '../context-menu';
import './help-window';

/**
 * A part of a dialog with its help text's key and its box on the page.
 */
interface ShownPart {
  key: DialogHelpKey;
  box: Box;
}

const toBox = ({ left, top, width, height }: DOMRect): Box => ({
  x: left,
  y: top,
  width,
  height,
});

const inside = ({ x, y }: Point, box: DOMRect): boolean =>
  x >= box.left && x < box.right && y >= box.top && y < box.bottom;

/**
 * The question mark of a dialog's title bar and the help windows of the
 * dialog's parts, see getHelpStep(). It lies above everything else of the
 * application, the dialog included: the layer that catches the mouse while
 * the pointer has the question mark, the pointer itself, the help window
 * and the menu "What's This?".
 */
@customElement('paint-window-help')
export class WindowHelp extends LitElement {
  /**
   * The window of the dialog, whose title bar has the question-mark button.
   */
  window?: Window;

  @state() private helpState: HelpState = 'idle';
  /**
   * Where the pointer with the question mark is drawn, while it is over the
   * dialog's window.
   */
  @state() private pointer?: Point;
  @state() private shown?: ShownPart;
  @state() private menuPosition?: Point;
  /**
   * The part whose menu "What's This?" is open.
   */
  private menuPart?: ShownPart;
  /**
   * Whether the title bar was shown inactive before a help window made it
   * so.
   */
  private wasInactive = false;
  /**
   * What had the focus before the menu "What's This?" took it.
   */
  private focusBeforeMenu: Element | null = null;

  private readonly menuEntries: MenuEntry[] = [
    {
      caption: "What's This?",
      mnemonic: 'W',
      helpText: '',
      instance: {
        execute: () => {
          if (this.menuPart) {
            this.show(this.menuPart);
          }
        },
      },
    },
  ];

  static get styles(): CSSResultGroup {
    return css`
      :host {
        position: fixed;
        inset: 0;
        z-index: calc(var(--z-index-dialog) + 1);
        pointer-events: none;
      }

      div.catcher {
        position: fixed;
        inset: 0;
        pointer-events: auto;
        cursor: default;
        touch-action: none;
      }

      div.catcher.over-window {
        cursor: none;
      }

      svg.pointer {
        position: fixed;
        shape-rendering: crispEdges;
      }

      paint-context-menu {
        pointer-events: auto;
      }
    `;
  }

  constructor() {
    super();
    // Measured in Windows 95 Paint: the status bar keeps its text while the
    // entry of the menu "What's This?" is highlighted.
    this.addEventListener('set-help-text', (event) => event.stopPropagation());
  }

  render(): TemplateResult {
    const question = this.helpState === 'question';
    // Measured in Windows 95 Paint: over the menu "What's This?" and while
    // it is open, the pointer is the arrow.
    const pointer = this.menuPosition ? undefined : this.pointer;
    const catcherClass = pointer ? 'catcher over-window' : 'catcher';
    return html`${
        question
          ? html`<div
              class="${catcherClass}"
              @pointerdown="${this.onCatcherDown}"
              @pointerup="${this.onCatcherUp}"
              @pointermove="${this.onCatcherMove}"
              @contextmenu="${(event: Event) => event.preventDefault()}"
            ></div>`
          : ''
      }
      ${question && pointer ? this.renderPointer(pointer) : ''}
      <paint-help-window
        .text="${this.shown ? DIALOG_HELP_TEXTS[this.shown.key] : ''}"
        .partBox="${this.shown?.box}"
      ></paint-help-window>
      <paint-context-menu
        label="What's This?"
        .entries="${this.menuEntries}"
        .position="${this.menuPosition}"
        @close-context-menu="${this.onMenuClosed}"
      ></paint-context-menu>`;
  }

  /**
   * Draws the pointer with the question mark, its tip at the given place.
   * Measured in Windows 95 Paint: 22 by 19 pixels, the arrow's tip is its
   * hot spot.
   */
  private renderPointer({ x, y }: Point): TemplateResult {
    const style = inlineStyle({
      left: `${Math.floor(x)}px`,
      top: `${Math.floor(y)}px`,
    });
    return html`<svg
      class="pointer"
      style="${style}"
      viewBox="0 0 22 19"
      width="22"
      height="19"
      aria-hidden="true"
    >
      <path
        fill="#000"
        d="M0,0h1v1H0zM0,1h2v1H0zM0,2h1v11H0zM2,2h1v1H2zM12,2h7v1H12zM3,3h1v1H3zM11,3h3v1H11zM16,3h4v1H16zM4,4h1v1H4zM10,4h3v4H10zM17,4h4v3H17zM5,5h1v1H5zM6,6h1v1H6zM7,7h1v1H7zM17,7h3v1H17zM8,8h1v1H8zM16,8h3v1H16zM9,9h1v1H9zM15,9h3v1H15zM6,10h5v1H6zM14,10h3v3H14zM3,11h1v1H3zM6,11h1v1H6zM2,12h1v1H2zM4,12h1v2H4zM7,12h1v2H7zM0,13h2v1H0zM0,14h1v1H0zM5,14h1v2H5zM8,14h1v2H8zM14,14h3v1H14zM13,15h5v1H13zM6,16h1v2H6zM9,16h1v2H9zM14,16h3v1H14zM7,18h2v1H7z"
      />
      <path
        fill="#fff"
        d="M12,1h7v1H12zM1,2h1v1H1zM11,2h1v1H11zM19,2h1v1H19zM1,3h2v1H1zM10,3h1v1H10zM14,3h2v1H14zM20,3h1v1H20zM1,4h3v1H1zM9,4h1v4H9zM13,4h1v4H13zM16,4h1v4H16zM21,4h1v3H21zM1,5h4v1H1zM1,6h5v1H1zM1,7h6v1H1zM20,7h1v1H20zM1,8h7v1H1zM9,8h5v1H9zM15,8h1v1H15zM19,8h1v1H19zM1,9h8v1H1zM14,9h1v1H14zM18,9h1v1H18zM1,10h5v1H1zM13,10h1v3H13zM17,10h1v3H17zM1,11h2v1H1zM4,11h2v1H4zM1,12h1v1H1zM5,12h2v2H5zM14,13h3v1H14zM6,14h2v2H6zM13,14h1v1H13zM17,14h1v1H17zM12,15h1v1H12zM18,15h1v1H18zM7,16h2v2H7zM13,16h1v1H13zM17,16h1v1H17zM14,17h3v1H14z"
      />
    </svg>`;
  }

  /**
   * Returns the root of the dialog and its parts with their boxes on the
   * page.
   */
  private getParts(): HelpPartBoxes[] {
    const root = this.window?.getRootNode();
    if (!(root instanceof ShadowRoot)) {
      return [];
    }

    const parts = DIALOG_HELP_PARTS[root.host.localName] ?? [];
    return parts.map(({ key, selectors }) => ({
      key,
      boxes: selectors
        .map((selector) => root.querySelector(selector))
        .filter((element): element is Element => !!element)
        .map((element) => toBox(element.getBoundingClientRect())),
    }));
  }

  /**
   * Returns the part of the dialog under a point, if it has help.
   */
  private getPartAt(point: Point): ShownPart | undefined {
    const part = findHelpPart(point, this.getParts());
    const box = part && joinBoxes(part.boxes);
    return part && box ? { key: part.key, box } : undefined;
  }

  /**
   * Returns the part of the dialog that has the focus, if it has help.
   */
  private getFocusedPart(): ShownPart | undefined {
    const root = this.window?.getRootNode();
    const focused = getFocusedElement();
    if (!(root instanceof ShadowRoot) || !focused) {
      return undefined;
    }

    const index = (DIALOG_HELP_PARTS[root.host.localName] ?? []).findIndex(
      ({ selectors }) =>
        selectors.some((selector) =>
          root.querySelector(selector)?.contains(focused),
        ),
    );
    const part = this.getParts()[index];
    const box = part && joinBoxes(part.boxes);
    return part && box ? { key: part.key, box } : undefined;
  }

  /**
   * Returns where a point lies, for getHelpStep().
   */
  getTarget(point: Point, path: EventTarget[] = []): HelpTarget {
    const bar = this.window?.shadowRoot;
    const element = (selector: string) =>
      bar?.querySelector(selector) ?? undefined;
    const hits = (target?: Element) =>
      !!target &&
      (path.includes(target) || inside(point, target.getBoundingClientRect()));
    if (hits(element('paint-window-title-bar-button[help]'))) {
      return 'help-button';
    }
    if (hits(element('paint-window-title-bar-button[close]'))) {
      return 'close-button';
    }
    if (hits(element('div.title-bar'))) {
      return 'title-bar';
    }
    if (!this.window || !inside(point, this.window.getBoundingClientRect())) {
      return 'outside';
    }
    return this.getPartAt(point) ? 'part' : 'face';
  }

  /**
   * Follows an input and returns whether it was taken.
   */
  handle(input: HelpInput, point?: Point): HelpStep {
    const step = getHelpStep(this.helpState, input);
    this.setHelpState(step.state, point);
    if (step.close) {
      this.window?.onClose();
    }
    if (step.show) {
      const part =
        step.show === 'focused'
          ? this.getFocusedPart()
          : point && this.getPartAt(point);
      if (part) {
        this.show(part);
      }
    }
    if (step.menu && point) {
      this.menuPart = this.getPartAt(point);
      this.menuPosition = this.menuPart ? { ...point } : undefined;
      this.focusBeforeMenu = getFocusedElement();
    }
    return step;
  }

  private setHelpState(helpState: HelpState, point?: Point): void {
    this.helpState = helpState;
    const button = this.window?.shadowRoot?.querySelector(
      'paint-window-title-bar-button[help]',
    );
    button?.toggleAttribute('pressed', helpState === 'question');
    this.movePointer(point);
  }

  private movePointer(point?: Point): void {
    const box = this.window?.getBoundingClientRect();
    this.pointer =
      this.helpState === 'question' && point && box && inside(point, box)
        ? point
        : undefined;
  }

  /**
   * Shows the help window of a part. Measured in Windows 95 Paint: the
   * dialog's title bar is inactive while it shows.
   */
  private show(part: ShownPart): void {
    if (this.window && !this.shown) {
      this.wasInactive = this.window.inactive;
      this.window.inactive = true;
    }
    this.shown = part;
  }

  hide(): void {
    if (this.shown && this.window) {
      this.window.inactive = this.wasInactive;
    }
    this.shown = undefined;
  }

  get isShowing(): boolean {
    return !!this.shown;
  }

  get isMenuOpen(): boolean {
    return !!this.menuPosition;
  }

  get state(): HelpState {
    return this.helpState;
  }

  /**
   * Returns whether the focus is in the dialog, so that its keys are meant
   * for it and not for a message in front of it.
   */
  hasFocus(): boolean {
    const focused = getFocusedElement();
    const root = this.window?.getRootNode();
    return !!focused && root instanceof ShadowRoot && root.contains(focused);
  }

  private onCatcherDown(event: PointerEvent): void {
    event.preventDefault();
    if (event.button === 0 || event.button === 2) {
      this.handle(
        {
          type: 'press',
          button: event.button === 0 ? 'left' : 'right',
          target: this.getTarget(pointOf(event)),
        },
        pointOf(event),
      );
    }
  }

  private onCatcherUp(event: PointerEvent): void {
    if (event.button === 0 || event.button === 2) {
      this.handle(
        {
          type: 'release',
          button: event.button === 0 ? 'left' : 'right',
          target: this.getTarget(pointOf(event)),
        },
        pointOf(event),
      );
    }
  }

  private onCatcherMove(event: PointerEvent): void {
    this.movePointer(pointOf(event));
  }

  /**
   * Carries out a key in the menu "What's This?". The keys of a dialog are
   * heard before those of the menu, so the menu hears them from here.
   */
  handleMenuKey(event: KeyboardEvent): void {
    const menu = this.renderRoot
      .querySelector('paint-context-menu')
      ?.shadowRoot?.querySelector<Menu>('paint-menu');
    if (menu?.handleKey(event)) {
      this.onMenuClosed();
    }
  }

  /**
   * Measured in Windows 95 Paint: Esc on the menu ends the question mark,
   * and choosing its entry shows the help window, which ends it too.
   */
  private onMenuClosed(): void {
    if (!this.menuPosition) {
      return;
    }

    this.menuPosition = undefined;
    this.menuPart = undefined;
    this.setHelpState('idle');
    const previous = this.focusBeforeMenu;
    this.focusBeforeMenu = null;
    if (previous instanceof HTMLElement && previous.isConnected) {
      previous.focus({ preventScroll: true });
    }
  }
}

const pointOf = ({ clientX, clientY }: MouseEvent): Point => ({
  x: clientX,
  y: clientY,
});

/**
 * Returns whether an event happens on a field for text.
 */
const isTextField = (event: Event): boolean => {
  const target = event.composedPath()[0];
  return target instanceof HTMLInputElement && target.type === 'text';
};

/**
 * The help layers of the windows that are shown, the last one in front.
 */
const layers: WindowHelp[] = [];

const front = (): WindowHelp | undefined => layers[layers.length - 1];

/**
 * Gives a window with a question-mark button its help, see WindowHelp.
 */
export function attachHelp(window: Window): void {
  const layer = document.createElement('paint-window-help') as WindowHelp;
  layer.window = window;
  const app = document.querySelector('paint-app')?.shadowRoot ?? document.body;
  app.appendChild(layer);
  layers.push(layer);
}

/**
 * Takes the help of a window away again.
 */
export function detachHelp(window: Window): void {
  const index = layers.findIndex((layer) => layer.window === window);
  if (index >= 0) {
    layers[index].remove();
    layers.splice(index, 1);
  }
}

/**
 * The keys and the mouse are heard before anything else of the page, the
 * dialogs included: they are heard from the start, before any dialog.
 * While the pointer has the question mark, the layer catches the mouse
 * itself.
 */
addEventListener(
  'keydown',
  (event) => {
    const layer = front();
    if (!layer) {
      return;
    }

    const swallow = () => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    if (layer.isMenuOpen) {
      layer.handleMenuKey(event);
      swallow();
      return;
    }
    if (layer.isShowing) {
      if (hidesHelpWindow(event.key)) {
        layer.hide();
        swallow();
      }
      return;
    }
    if (layer.state === 'idle' && !layer.hasFocus()) {
      return;
    }

    const step = layer.handle({
      type: 'key',
      key: event.key,
      shiftKey: event.shiftKey,
    });
    if (step.swallow) {
      swallow();
    }
  },
  true,
);

addEventListener(
  'pointerdown',
  (event) => {
    const layer = front();
    if (!layer || layer.isMenuOpen) {
      return;
    }

    // Measured in Windows 95 Paint: a press anywhere takes a help window
    // away and acts where it is.
    layer.hide();
    // The right button keeps the focus where it is in the dialog, so that
    // it is there again when the menu "What's This?" closes.
    if (
      layer.state === 'idle' &&
      event.button === 2 &&
      !isTextField(event) &&
      layer.getTarget(pointOf(event), event.composedPath()) === 'part'
    ) {
      event.preventDefault();
    }
    if (layer.state === 'idle' && event.button === 0) {
      const step = layer.handle(
        {
          type: 'press',
          button: 'left',
          target: layer.getTarget(pointOf(event), event.composedPath()),
        },
        pointOf(event),
      );
      // The focus stays where it is in the dialog, as with the title bar.
      if (step.state === 'held') {
        event.preventDefault();
      }
    }
  },
  true,
);

addEventListener(
  'pointerup',
  (event) => {
    const layer = front();
    if (!layer || layer.isMenuOpen || layer.state === 'question') {
      return;
    }

    const point = pointOf(event);
    // Measured in Windows 95 Paint: a field has a menu of its own for its
    // text.
    if (event.button === 2 && isTextField(event)) {
      return;
    }
    const step = layer.handle(
      {
        type: 'release',
        button: event.button === 2 ? 'right' : 'left',
        target: layer.getTarget(point, event.composedPath()),
      },
      point,
    );
    if (step.swallow) {
      event.preventDefault();
    }
  },
  true,
);

addEventListener(
  'contextmenu',
  (event) => {
    const layer = front();
    if (
      layer?.state === 'idle' &&
      !isTextField(event) &&
      layer.getTarget(pointOf(event), event.composedPath()) === 'part'
    ) {
      event.preventDefault();
    }
  },
  true,
);
