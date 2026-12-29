/**
 * Remembers whether the press of a pointer button that is held began on a
 * part, such as the row below the thumbnail's title, so that its release
 * acts only after a press there. Any press or release anywhere else on the
 * page, a cancelled pointer and the page losing the focus forget it, so
 * that a release outside the part does not leave it set for a later press.
 * A second button pressed or released while the first is held forgets
 * nothing: the browser tells it as a move.
 */
export class HeldPress {
  private pressed = false;
  private listening?: { page: EventTarget; view: EventTarget };
  private readonly forget = (): void => {
    this.pressed = false;
  };

  /**
   * Begins to hear the page and its view. The page's presses are heard
   * before the part's own (in the capture phase), its releases after them.
   */
  connect(page: EventTarget, view: EventTarget): void {
    this.disconnect();
    this.listening = { page, view };
    page.addEventListener('pointerdown', this.forget, { capture: true });
    page.addEventListener('pointerup', this.forget);
    page.addEventListener('pointercancel', this.forget);
    view.addEventListener('blur', this.forget);
  }

  disconnect(): void {
    if (!this.listening) {
      return;
    }
    const { page, view } = this.listening;
    page.removeEventListener('pointerdown', this.forget, { capture: true });
    page.removeEventListener('pointerup', this.forget);
    page.removeEventListener('pointercancel', this.forget);
    view.removeEventListener('blur', this.forget);
    this.listening = undefined;
    this.pressed = false;
  }

  /** A button was pressed on the part's element, on the part or not. */
  press(onPart: boolean): void {
    this.pressed = onPart;
  }

  /**
   * A button was released on the part's element: returns whether it was
   * pressed on the part and now released on it.
   */
  release(onPart: boolean): boolean {
    const pressed = this.pressed;
    this.pressed = false;
    return pressed && onPart;
  }
}
