/**
 * Loads every font face of the page at its start. A face is otherwise
 * fetched only when some text first needs it, and text waits for its face
 * (font-display: block): the bold face of the titles would leave the first
 * dialog's title empty for a moment. Part of the page, not of the
 * component.
 */
document.fonts.forEach((face) => {
  face.load().catch(() => undefined);
});
