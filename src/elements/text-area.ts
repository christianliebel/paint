import breakLines from 'break-styled-lines';
import {
  css,
  CSSResultGroup,
  html,
  LitElement,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { clearContext } from '../helpers/clear-context';
import { isDialogOpen } from '../helpers/dialog';
import { dispatchAreaEndEvent } from '../helpers/dispatch-area-event';
import { evaluateTextToolbarVisibility } from '../helpers/evaluate-text-toolbar-visibility';
import { inlineStyle } from '../helpers/inline-style';
import { quoteFontFamily } from '../helpers/quote-font-family';
import type { InlineStyle } from '../helpers/replace-inline-style';
import {
  getLinePitch,
  getTextFont,
  type TextFont,
} from '../helpers/text-metrics';
import { updateContext } from '../helpers/update-context';

/**
 * How long the caret shows and how long it is hidden when it blinks, in
 * milliseconds: the time Windows takes unless it is set otherwise.
 */
const CARET_BLINK_TIME = 530;

/**
 * The box in which a text is typed. The text itself shows in the preview of
 * the canvas, which draws it as it becomes part of the picture; the field
 * that takes the keys shows nothing but its selection.
 *
 * Measured in Windows 95 Paint: the caret is two pixels wide and as high as
 * a line, and it inverts what lies under it, black on white. Before any text
 * it lies in the second column of the box, from its first row, where the
 * lines begin. It blinks. With the opaque option the secondary color fills
 * the whole box while it is open; with the transparent one the picture shows
 * through. The frame around the box is drawn by the canvas.
 *
 * Esc discards the text: nothing is drawn. An empty box leaves nothing in
 * the picture when the text ends, also with the opaque option.
 */
@customElement('paint-text-area')
export class TextArea extends LitElement {
  editingActive = false;

  @property() drawingContext = DRAWING_CONTEXT;

  @query('textarea') textarea?: HTMLTextAreaElement;
  @query('div.caret') private readonly caret?: HTMLDivElement;
  @query('div.mirror') private readonly mirror?: HTMLDivElement;

  static get styles(): CSSResultGroup {
    return css`
      /* The box is placed from the upper left corner of the picture. */
      :host {
        position: relative;
        place-self: start;
        width: 0;
        height: 0;
      }

      textarea,
      div.mirror {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        border: 0;
        /* The lines begin in the second column of the box. */
        padding: 0 1px;
        white-space: pre-wrap;
        overflow-wrap: break-word;
      }

      textarea {
        background-color: transparent;
        color: transparent;
        caret-color: transparent;
        resize: none;
        outline: 0;
        overflow: hidden;
      }

      textarea::selection {
        background-color: var(--highlight);
        color: var(--highlight-text);
      }

      div.mirror {
        visibility: hidden;
        pointer-events: none;
      }

      div.caret {
        position: absolute;
        top: 0;
        left: 0;
        width: 2px;
        background-color: white;
        mix-blend-mode: difference;
        pointer-events: none;
        animation: blink ${CARET_BLINK_TIME * 2}ms steps(1) infinite;
      }

      div.caret[hidden] {
        display: none;
      }

      @keyframes blink {
        50% {
          visibility: hidden;
        }
      }
    `;
  }

  protected firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);

    if (!this.textarea) {
      throw new Error('Textarea not found.');
    }

    const textarea = this.textarea;
    textarea.addEventListener('input', () => {
      requestAnimationFrame(() => (textarea.scrollTop = 0));
      this.drawPreview();
    });
    // A dialog lies in front of the box: its Esc and what is typed while it
    // shows are not for the text.
    textarea.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !isDialogOpen()) {
        this.discardTextBox();
      }
    });
    textarea.addEventListener('beforeinput', (event) => {
      if (isDialogOpen()) {
        event.preventDefault();
      }
    });
    // The caret follows the field's own, which the browser hides.
    for (const type of ['input', 'selectionchange', 'keyup', 'pointerup']) {
      textarea.addEventListener(type, () => this.updateCaret());
    }
    textarea.addEventListener('focus', () => this.updateCaret());
    textarea.addEventListener('blur', (event) => {
      this.keepKeys(event);
      this.updateCaret();
    });
  }

  /**
   * Gives the keys back to the box if nothing else has taken them.
   *
   * Measured in Windows 95 Paint: a press on the grey area next to the
   * picture does not end the text, and the box goes on taking what is typed.
   * A dialog keeps the keys from the box: a press on a part of it that
   * takes none does not give them back.
   */
  private keepKeys({ relatedTarget }: FocusEvent): void {
    const isFree = !relatedTarget && !isDialogOpen();
    if (this.drawingContext.text.active && isFree) {
      this.textarea?.focus({ preventScroll: true });
    }
  }

  render(): TemplateResult {
    const { context, previewContext, text } = this.drawingContext;

    this.style.display = text.active ? 'block' : 'none';

    if (this.editingActive && !text.active) {
      this.commitTextBox();
    }

    this.editingActive = text.active;
    if (context && previewContext && text.active) {
      this.textarea?.focus();
      this.textarea?.scroll(0, 0);
      this.drawPreview();
    }

    const style = inlineStyle(this.getTextAreaStyle());
    return html`<div class="mirror" style="${style}"></div>
      <textarea style="${style}"></textarea>
      <div class="caret" hidden></div>`;
  }

  updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.updateCaret();
  }

  /**
   * Shows the caret where the field has its own, while the field has the
   * focus and nothing is selected in it. It shows at once after every
   * change, and blinks from there.
   */
  private updateCaret(): void {
    const { caret, mirror, textarea } = this;
    if (!caret || !mirror || !textarea) {
      return;
    }

    const { selectionStart, selectionEnd, value } = textarea;
    const hasFocus = this.shadowRoot?.activeElement === textarea;
    caret.hidden =
      !this.drawingContext.text.active ||
      !hasFocus ||
      selectionStart !== selectionEnd;
    if (caret.hidden) {
      return;
    }

    // The text before the caret is laid out in a copy of the field, which
    // tells where the next character would go.
    const marker = document.createElement('span');
    marker.textContent = '\u200b';
    mirror.replaceChildren(value.slice(0, selectionEnd), marker);
    const { x = 0, y = 0 } = this.drawingContext.text;
    const lineHeight = this.getFont().pitch;
    const top = Math.floor(marker.offsetTop / lineHeight) * lineHeight;
    caret.style.transform = `translate(${x + marker.offsetLeft}px, ${y + top}px)`;
    caret.style.height = `${Math.ceil(lineHeight)}px`;
    for (const animation of caret.getAnimations()) {
      animation.currentTime = 0;
    }
  }

  /**
   * Returns the font in which the text is drawn, see getTextFont().
   */
  private getFont(): TextFont {
    const { previewContext, text } = this.drawingContext;
    if (previewContext) {
      return getTextFont(previewContext, text);
    }

    const pitch = getLinePitch(text.size);
    return { font: '', pixels: pitch, pitch, baseline: pitch };
  }

  getTextAreaStyle(): InlineStyle {
    const { width, height, x, y, font, bold, italic, underline } =
      this.drawingContext.text;
    const { pixels, pitch } = this.getFont();
    return {
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${x}px, ${y}px)`,
      'font-family': quoteFontFamily(font),
      'font-size': `${pixels}px`,
      'font-weight': bold ? 'bold' : 'normal',
      'font-style': italic ? 'italic' : 'normal',
      'text-decoration': underline ? 'underline' : 'none',
      'line-height': `${pitch}px`,
    };
  }

  drawPreview(): void {
    if (this.drawingContext.previewContext) {
      clearContext(this.drawingContext.previewContext);
      this.drawTextBox(this.drawingContext.previewContext);
    }
  }

  commitTextBox(): void {
    if (
      this.editingActive &&
      !this.drawingContext.text.active &&
      this.textarea &&
      this.drawingContext.previewContext &&
      this.drawingContext.context
    ) {
      this.editingActive = false;
      clearContext(this.drawingContext.previewContext);
      if (this.textarea.value !== '') {
        this.drawTextBox(this.drawingContext.context);
      }
      this.textarea.value = '';
      this.endTextBox();
      // The text is a step of its own: Undo takes it back, and a drag that
      // is cancelled afterwards leaves it in the picture.
      this.drawingContext.history?.commitIfChanged();
    }
  }

  /**
   * Ends the text without drawing it.
   */
  discardTextBox(): void {
    const { previewContext, text } = this.drawingContext;
    if (!this.editingActive || !this.textarea) {
      return;
    }

    this.editingActive = false;
    text.active = false;
    evaluateTextToolbarVisibility(this.drawingContext);
    clearContext(previewContext);
    this.textarea.value = '';
    this.endTextBox();
    updateContext(this.drawingContext.element);
  }

  /**
   * The status bar no longer shows the size of the box once the text has
   * ended.
   */
  private endTextBox(): void {
    dispatchAreaEndEvent(this.drawingContext.element);
    this.updateCaret();
  }

  drawTextBox(context: CanvasRenderingContext2D): void {
    const { x, y, width, height, underline } = this.drawingContext.text;

    if (this.drawingContext.drawOpaque) {
      context.fillStyle = this.drawingContext.colors.secondary;
      context.fillRect(x ?? 0, y ?? 0, width ?? 0, height ?? 0);
    }

    context.fillStyle = this.drawingContext.colors.primary;
    const {
      font,
      pitch: lineHeight,
      baseline,
    } = getTextFont(context, this.drawingContext.text);
    context.font = font;

    const padding = 1;
    const maxWidth = (width ?? 0) - padding * 2;
    (this.textarea?.value ?? '')
      .split('\n')
      .map((line) => breakLines(line, maxWidth, context.font).split('\n'))
      .reduce((previous, current) => previous.concat(current), [])
      .forEach((line, index) => {
        const correctedX = (x ?? 0) + padding;
        const correctedY = (y ?? 0) + baseline + lineHeight * index;

        if (correctedY - (y ?? 0) >= (height ?? 0)) {
          return;
        }

        context.fillText(line, correctedX, correctedY);

        if (underline) {
          const { width } = context.measureText(line);
          context.fillRect(correctedX, correctedY + 1, width, 1);
        }
      });
  }
}
