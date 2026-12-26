/**
 * A tool window of the application that can be the active window instead
 * of Paint's own: the thumbnail, the Fonts window and a window of the
 * help.
 */
export type ToolWindow = 'thumbnail' | 'fonts' | 'help';

/**
 * Returns whether Paint's own window is the active one, given how many
 * dialogs and message boxes are open and which tool window is active.
 *
 * Measured in Windows 95 Paint: the titles of the floating Tools and Colors
 * windows are navy exactly while Paint's own window is active, and grey
 * with it otherwise: while Image > Attributes or a message box is open,
 * while the thumbnail is active after a click into it, and while the Fonts
 * window is active after a click on its title. A click into the box for the
 * text made Paint and both of them navy again.
 *
 * Not built, as not explained: right after View > Text Toolbar showed the
 * Fonts window with its font field in focus, the Fonts window, Paint and
 * both bars were navy at once; and after a dialog that was opened while the
 * thumbnail was active was closed, every title was grey, Paint's own too.
 */
export function isPaintActive(
  openDialogs: number,
  activeToolWindow: ToolWindow | undefined,
): boolean {
  return openDialogs === 0 && !activeToolWindow;
}

let activeToolWindow: ToolWindow | undefined;
const listeners = new Set<() => void>();

/**
 * Returns the tool window that is active, if one is.
 */
export function getActiveToolWindow(): ToolWindow | undefined {
  return activeToolWindow;
}

/**
 * Tells whether a tool window became active or stopped being so.
 */
export function setToolWindowActive(window: ToolWindow, active: boolean): void {
  const next = active ? window : undefined;
  if (active || activeToolWindow === window) {
    if (next !== activeToolWindow) {
      activeToolWindow = next;
      notifyActivity();
    }
  }
}

/**
 * Tells those who listen that the active window may have changed: a tool
 * window, or a dialog that opened or closed.
 */
export function notifyActivity(): void {
  listeners.forEach((listener) => listener());
}

/**
 * Calls the given function whenever the active window may have changed,
 * until the returned function is called.
 */
export function onActivity(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
