import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';
import {
  blockBrowserClick,
  blockClickOfLift,
} from '../helpers/block-next-click';
import { isAltKey, isPressRefused } from '../helpers/dialog-keys';
import { isFingerOn, pressesAtFingerRelease } from '../helpers/finger-press';

// Not built: a disabled state of the push button itself; dialogs that need
// one style it.

@customElement('paint-button')
export class Button extends LitElement {
  static get styles(): CSSResultGroup {
    return css`
      :host,
      * {
        box-sizing: border-box;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the line inside the white
       * one, above and left, is the light edge colour; the grey line below
       * and right covers the corners it shares with it. With the focus it
       * lies one line further in; held, the button has none.
       */
      :host {
        display: inline-block;

        background-color: var(--button-face);
        color: var(--button-text);

        border: 1px solid var(--button-light);
        border-right-color: var(--button-darker);
        border-bottom-color: var(--button-darker);
        box-shadow: inset 1px 1px var(--button-face-light);

        width: 75px;
        height: 23px;

        /* A finger on it is followed, see pressByFinger(). */
        touch-action: none;
      }

      div.inline-border {
        width: 100%;
        height: 100%;

        padding: 2px;

        border: 1px solid transparent;
        border-right-color: var(--button-dark);
        border-bottom-color: var(--button-dark);
      }

      div.focus-border {
        display: flex;
        align-items: center;
        justify-content: center;

        width: 100%;
        height: 100%;
      }

      /*
       * Measured in Windows 95 Paint at True Color: the default button (the
       * attribute "default", see setDefaultButton()) has the black outer
       * line of a focused one, without the dotted rectangle. Inside the black
       * line, white above and left and 808080 below and right, the white
       * covering the corners they share; inside the white line, above and
       * left, the light edge colour, under the 808080.
       */
      :host(:focus),
      :host([default]) {
        border-color: var(--button-darker);
        border-right-width: 2px;
        border-bottom-width: 2px;
        outline: none;
        box-shadow:
          inset 1px 1px var(--button-light),
          inset -1px -1px var(--button-dark),
          inset 2px 2px var(--button-face-light);
      }

      :host(:focus) div.inline-border,
      :host([default]) div.inline-border {
        border-color: transparent;

        padding-right: 1px;
        padding-bottom: 1px;
      }

      :host(:focus) div.focus-border {
        border: 1px dotted var(--button-text);
      }

      /*
       * Measured in Windows 95 Paint at True Color: held, by the mouse or by
       * the space bar, the button has the black outer line and inside it one
       * line of 808080 on all four sides; the caption lies one pixel further
       * right and down, the dotted rectangle stays where it was. A button
       * that loses the focus while the mouse button is held on it is drawn
       * at rest.
       *
       * A finger draws it the same way, see pressByFinger(): pushed while it
       * lies on the button that has the focus, at rest while it is off it.
       */
      :host(:focus:active:hover:not([touch])),
      :host(:focus[touch='in']),
      :host([pushed]) {
        border-color: var(--button-darker);
        border-right-width: 1px;
        border-bottom-width: 1px;
        box-shadow: none;
      }

      :host(:focus:active:hover:not([touch])) div.inline-border,
      :host(:focus[touch='in']) div.inline-border,
      :host([pushed]) div.inline-border {
        border-color: var(--button-dark);
        box-shadow: none;

        padding-right: 2px;
        padding-bottom: 2px;
      }

      /*
       * Room of two pixels above and left of the centred caption and none
       * below and right moves it by one whole pixel each way.
       */
      :host(:focus:active:hover:not([touch])) div.focus-border,
      :host(:focus[touch='in']) div.focus-border,
      :host([pushed]) div.focus-border {
        padding: 2px 0 0 2px;
      }

      path {
        color: currentColor;
      }

      ::slotted(.mnemonic) {
        text-decoration: underline;
      }
    `;
  }

  /**
   * Whether the space bar went down while the button had the focus and has
   * not come up yet. The button shows pushed meanwhile.
   */
  get spaceHeld(): boolean {
    return this.hasAttribute('pushed');
  }

  /**
   * Whether the release of the mouse button that is held on the button does
   * nothing: it was pressed there while the button had the focus and the
   * focus has gone away since, or while the space bar was held on another
   * button.
   */
  private pressLost = false;

  /**
   * The finger that holds the button, see pressByFinger().
   */
  private touchId?: number;

  /**
   * Lets both Enter keys and the space bar press the button that has the
   * focus. Neither key goes on to what has the focus once the button has
   * done its work, so that it never types into a field there.
   *
   * Measured in Windows 95 Paint, on the OK button of a message: Enter
   * presses it when it goes down, the space bar when it comes up again; the
   * message stays while the space bar is held. The text of the field that
   * gets the focus afterwards stays as it was.
   *
   * Measured in the dialogs: the button shows pushed while the space bar is
   * held and acts at the release. Enter while the space bar is held presses
   * the button, which shows at rest again, and the release then does
   * nothing more. A press of the left mouse button on the button, then a key
   * that takes the focus away from it (Tab, or Alt with a letter), draws the
   * button at rest, and the release of the mouse button does nothing. The
   * space bar while the mouse button is held does nothing; the release of
   * the mouse button presses the button (12 of 12, on OK, Cancel and Default
   * of Image > Attributes, OK of Flip and Rotate, "Define Custom Colors" and
   * No of the question to save). (Tab while the space bar is held is the
   * dialog's, see handleDialogKey().)
   * A press of the mouse while the space bar is held on another button
   * does not press this one, see isPressRefused().
   *
   * Measured with the space bar held on Default of Image > Attributes: Alt
   * pressed and released alone showed the button at rest without pressing
   * it, and the release of the space bar then did nothing; AltGr the same,
   * there and on OK of Flip and Rotate, see isAltKey(). While Alt is down
   * the button still shows pushed; it shows at rest at the release of Alt
   * (2 of 2). Alt tapped with the space bar held on OK of Image > Stretch
   * and Skew and of View > Zoom > Custom, and on No of the question to
   * save, pressed nothing either (2 of 2 each). Alt that went down before
   * the space bar is Alt+Space: the menu of the title bar opens, and the
   * button is neither pressed nor drawn pushed (2 of 2). Not measured: Alt
   * alone on the buttons of the other dialogs and message boxes, treated
   * the same here.
   *
   * Measured with Enter held down: every repeat of the key acts again, as
   * a press of its own, see handleDialogKey().
   */
  constructor() {
    super();
    this.addEventListener('keydown', (e: KeyboardEvent) => {
      if (['Enter', 'NumpadEnter'].includes(e.code)) {
        e.preventDefault();
        this.forgetSpace();
        this.dispatchEvent(new MouseEvent('click'));
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.toggleAttribute('pushed', !this.matches(':active'));
      }
    });
    this.addEventListener('keyup', (e: KeyboardEvent) => {
      if (e.code === 'Space' && this.spaceHeld) {
        e.preventDefault();
        this.forgetSpace();
        this.dispatchEvent(new MouseEvent('click'));
      } else if (isAltKey(e.key)) {
        this.forgetSpace();
      }
    });
    this.addEventListener('blur', () => {
      this.forgetSpace();
      this.pressLost = this.matches(':active') || this.touchId !== undefined;
    });
    this.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch' && this.touchId !== undefined) {
        // Another finger leaves the press of the first one as it is.
        return;
      }
      this.pressLost = isPressRefused(
        this.getRootNode() as ShadowRoot | Document,
        this,
      );
      this.pressByFinger(event);
    });
    this.addEventListener('pointermove', (event) => this.followFinger(event));
    // The browser does not take the held finger to scroll the page, which
    // would end the press, also where it lies on the caption.
    this.addEventListener(
      'touchmove',
      (event) => {
        if (this.touchId !== undefined) {
          event.preventDefault();
        }
      },
      { passive: false },
    );
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      this.addEventListener(type, (event) =>
        this.releaseFinger(event as PointerEvent),
      );
    }
    // Heard before the dialog's own listener.
    this.addEventListener(
      'click',
      (event) => {
        if (this.pressLost && event.isTrusted) {
          event.stopImmediatePropagation();
        }
        this.pressLost = false;
      },
      { capture: true },
    );
  }

  /**
   * Gives the button the focus when a finger presses it, as the press of
   * the mouse does, and shows it pushed while the finger lies on it.
   *
   * The application's own rule. Seen in Chrome: the browser gives a
   * button the focus only with the mouse events it sends after the finger
   * is lifted, so the focus moved late and to whatever lay there then, and
   * the button showed no pushed look while it was held; reported the same
   * from Safari on an iPhone, where only the button that had the focus
   * already showed pushed. So the press takes the focus here and keeps the
   * browser's later mouse events away. The finger is followed instead of
   * the pointer's hover: the button shows at rest while the finger is off
   * it and pushed again when it comes back, as with the mouse button held,
   * and lifted on it the finger presses it, see releaseFinger(). A press
   * that is refused takes no focus.
   */
  private pressByFinger(event: PointerEvent): void {
    if (
      event.pointerType !== 'touch' ||
      event.button !== 0 ||
      this.touchId !== undefined
    ) {
      return;
    }
    event.preventDefault();
    this.touchId = event.pointerId;
    this.setPointerCapture?.(event.pointerId);
    if (!this.pressLost) {
      this.focus();
    }
    this.followFinger(event);
  }

  private followFinger(event: PointerEvent): void {
    if (event.pointerId === this.touchId) {
      const isOn = isFingerOn(event, this.getBoundingClientRect());
      this.setAttribute('touch', isOn ? 'in' : 'out');
    }
  }

  /**
   * Presses the button when the finger is lifted on it, as the release of
   * the mouse button does, see pressByFinger().
   *
   * The application's own rule. Seen in Chrome: the browser sends a click
   * a moment after the finger is lifted, also for a finger that moved a
   * few pixels, and gives it to the nearest button, which may be another
   * one; Safari is taken to do the same (not seen). So the release presses
   * the button here, and the browser's click of every release of the
   * finger is kept from the page, see blockNextClick(), also when the
   * release presses nothing; a click that a page sends by script meanwhile
   * passes. A finger that the browser took over sends no click. A finger
   * whose button goes away while it is held, as when Esc closes the
   * dialog, has the click of its later lift kept away as well, see
   * disconnectedCallback(), as the release of the mouse button then does
   * nothing either; a press of another pointer before that lift ends this
   * watch.
   */
  private releaseFinger(event: PointerEvent): void {
    if (event.pointerId !== this.touchId) {
      return;
    }
    this.followFinger(event);
    const presses = pressesAtFingerRelease(
      event.type,
      this.getAttribute('touch') === 'in',
      this.pressLost,
    );
    this.touchId = undefined;
    this.removeAttribute('touch');
    if (event.type === 'pointercancel') {
      return;
    }
    if (presses) {
      this.dispatchEvent(new MouseEvent('click'));
    }
    this.pressLost = false;
    blockBrowserClick();
  }

  /**
   * Keeps the click of a finger that still holds the button from the page
   * when the button goes away, see releaseFinger(): the browser no longer
   * tells the button when the finger is lifted, so the page waits for that
   * lift, see blockClickOfLift().
   */
  disconnectedCallback(): void {
    super.disconnectedCallback();
    blockClickOfLift(this.touchId, blockBrowserClick);
    this.touchId = undefined;
    this.removeAttribute('touch');
  }

  /**
   * Ends the pushed look of a held space bar without pressing the button:
   * its release then does nothing.
   */
  forgetSpace(): void {
    this.removeAttribute('pushed');
  }

  render(): TemplateResult {
    return html` <div class="inline-border">
      <div class="focus-border">
        <slot></slot>
      </div>
    </div>`;
  }
}
