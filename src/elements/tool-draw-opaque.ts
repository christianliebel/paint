import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { chooseDrawOpaque } from '../helpers/selection';
import { updateContext } from '../helpers/update-context';

@customElement('paint-tool-draw-opaque')
export class ToolDrawOpaque extends LitElement {
  @property() drawingContext = DRAWING_CONTEXT;

  static get styles(): CSSResultGroup {
    return css`
      ul {
        list-style-type: none;
        margin: 0;
        padding: 1px 0;
      }

      li {
        box-sizing: border-box;
        height: 29px;
        padding: 3px 2px;
        margin-bottom: 3px;
      }

      li.selected {
        background-color: var(--highlight);
      }

      /* The second picture lies one pixel further left than the first. */
      li.transparent {
        padding-left: 1px;
      }

      svg {
        display: block;
        width: 35px;
        height: 23px;
        shape-rendering: crispEdges;
      }
    `;
  }

  /**
   * Shows the two options as pictures of 35 by 23 pixels, one CSS pixel per
   * pixel of a picture. Each path holds the pixels of one color, as
   * rectangles on whole pixels. Where a picture has no pixel, the background
   * of its entry shows through. The entries have no text, so the pictures are
   * hidden from assistive technology instead of being announced as images
   * without a name.
   */
  render(): TemplateResult {
    return html`
      <ul>
        <li
          class="${this.getClasses(true)}"
          @click="${() => this.selectValue(true)}"
        >
          <svg viewBox="0 0 35 23" aria-hidden="true">
            <path
              fill="#000000"
              d="M0,0h28v1H0zM0,1h1v21H0zM27,1h1v2H27zM18,3h2v1H18zM21,3h2v1H21zM24,3h2v1H24zM27,3h2v1H27zM30,3h2v1H30zM33,3h2v1H33zM17,4h1v2H17zM34,4h1v1H34zM11,5h1v7H11zM30,6h1v7H30zM34,6h1v2H34zM17,7h1v2H17zM34,9h1v2H34zM17,10h1v2H17zM16,12h1v1H16zM34,12h1v2H34zM17,13h1v2H17zM29,13h1v1H29zM28,14h1v1H28zM21,15h7v1H21zM34,15h1v2H34zM17,16h1v2H17zM6,17h4v1H6zM16,18h1v1H16zM19,18h1v1H19zM21,18h2v1H21zM24,18h2v1H24zM27,18h2v1H27zM30,18h2v1H30zM33,18h2v1H33zM17,19h2v1H17zM27,19h1v3H27zM13,20h4v1H13zM0,22h28v1H0z"
            />
            <path
              fill="#008000"
              d="M24,5h6v1H24zM23,6h6v1H23zM22,7h6v1H22zM29,7h1v1H29zM21,8h1v7H21zM28,8h2v5H28zM28,13h1v1H28z"
            />
            <path
              fill="#808000"
              d="M20,18h1v1H20zM19,19h4v1H19zM18,20h3v1H18z"
            />
            <path
              fill="#000080"
              d="M6,3h4v1H6zM5,4h1v1H5zM10,4h1v1H10zM4,5h1v11H4zM10,7h1v7H10zM5,16h5v1H5z"
            />
            <path
              fill="#c0c0c0"
              d="M5,3h1v1H5zM4,4h1v1H4zM5,5h1v1H5zM5,6h2v1H5zM10,6h1v1H10zM29,6h1v1H29zM5,7h1v8H5zM7,7h3v1H7zM28,7h1v1H28zM13,12h1v1H13zM12,13h1v1H12zM11,14h1v4H11zM4,16h1v1H4zM5,17h1v1H5zM12,18h1v1H12zM21,20h1v1H21z"
            />
            <path
              fill="#808080"
              d="M10,3h1v1H10zM11,4h1v1H11zM30,5h1v1H30zM31,12h3v1H31zM30,13h4v1H30zM29,14h4v1H29zM28,15h4v1H28zM10,18h1v1H10zM12,20h1v1H12zM17,20h1v1H17z"
            />
            <path
              fill="#ff0000"
              d="M15,12h1v1H15zM14,13h3v1H14zM13,14h4v1H13zM13,15h5v1H13zM13,16h4v2H13zM14,18h2v1H14z"
            />
            <path fill="#00ff00" d="M23,9h5v6H23z" />
            <path
              fill="#ffff00"
              d="M1,1h26v2H1zM1,3h4v1H1zM11,3h7v1H11zM20,3h1v1H20zM23,3h1v1H23zM26,3h1v1H26zM1,4h3v13H1zM12,4h5v2H12zM12,6h6v1H12zM12,7h5v2H12zM12,9h6v1H12zM12,10h5v1H12zM12,11h1v1H12zM1,17h4v1H1zM1,18h9v1H1zM23,18h1v1H23zM26,18h1v1H26zM1,19h10v1H1zM23,19h4v1H23zM1,20h11v1H1zM22,20h5v1H22zM1,21h26v1H1z"
            />
            <path
              fill="#0000ff"
              d="M6,4h4v1H6zM6,5h5v1H6zM7,6h3v1H7zM7,8h3v8H7zM5,15h1v1H5z"
            />
            <path
              fill="#ff00ff"
              d="M14,12h1v1H14zM13,13h1v1H13zM12,14h1v4H12zM13,18h1v1H13z"
            />
            <path
              fill="#ffffff"
              d="M18,4h16v1H18zM18,5h6v1H18zM31,5h3v7H31zM18,6h5v1H18zM6,7h1v9H6zM18,7h4v1H18zM18,8h3v8H18zM22,8h6v1H22zM22,9h1v6H22zM33,14h1v1H33zM32,15h2v1H32zM18,16h16v2H18z"
            />
          </svg>
        </li>
        <li
          class="${this.getClasses(false)}"
          @click="${() => this.selectValue(false)}"
        >
          <svg viewBox="0 0 35 23" aria-hidden="true">
            <path
              fill="#000000"
              d="M0,0h28v1H0zM0,1h1v21H0zM27,1h1v2H27zM18,3h2v1H18zM21,3h2v1H21zM24,3h2v1H24zM27,3h2v1H27zM30,3h2v1H30zM33,3h2v1H33zM17,4h1v2H17zM27,4h1v1H27zM34,4h1v1H34zM11,5h1v7H11zM30,6h1v7H30zM34,6h1v2H34zM17,7h1v2H17zM34,9h1v2H34zM17,10h1v2H17zM16,12h1v1H16zM34,12h1v2H34zM17,13h1v2H17zM29,13h1v1H29zM19,14h1v5H19zM28,14h1v1H28zM21,15h7v1H21zM34,15h1v2H34zM17,16h1v2H17zM27,16h1v2H27zM6,17h4v1H6zM16,18h1v1H16zM21,18h2v1H21zM24,18h2v1H24zM27,18h2v1H27zM30,18h2v1H30zM33,18h2v1H33zM17,19h2v1H17zM27,19h1v3H27zM13,20h4v1H13zM0,22h28v1H0z"
            />
            <path
              fill="#008000"
              d="M24,5h6v1H24zM23,6h6v1H23zM22,7h6v1H22zM29,7h1v1H29zM21,8h1v4H21zM28,8h2v5H28zM21,12h2v1H21zM21,13h1v2H21zM28,13h1v1H28z"
            />
            <path
              fill="#808000"
              d="M20,16h1v1H20zM20,17h3v1H20zM20,18h1v1H20zM19,19h4v1H19zM18,20h3v1H18z"
            />
            <path
              fill="#000080"
              d="M6,3h4v1H6zM5,4h1v1H5zM10,4h1v1H10zM4,5h1v11H4zM10,7h1v7H10zM5,16h5v1H5z"
            />
            <path
              fill="#c0c0c0"
              d="M5,3h1v1H5zM4,4h1v1H4zM5,5h1v1H5zM5,6h2v1H5zM10,6h1v1H10zM29,6h1v1H29zM5,7h1v8H5zM7,7h3v1H7zM28,7h1v1H28zM13,12h1v1H13zM12,13h1v1H12zM11,14h1v4H11zM4,16h1v1H4zM21,16h1v1H21zM5,17h1v1H5zM12,18h1v1H12zM21,20h1v1H21z"
            />
            <path
              fill="#808080"
              d="M10,3h1v1H10zM11,4h1v1H11zM30,5h1v1H30zM19,13h1v1H19zM10,18h1v1H10zM12,20h1v1H12zM17,20h1v1H17z"
            />
            <path
              fill="#ff0000"
              d="M15,12h1v1H15zM14,13h3v1H14zM13,14h4v1H13zM13,15h5v1H13zM13,16h4v2H13zM14,18h2v1H14z"
            />
            <path fill="#00ff00" d="M23,9h5v6H23z" />
            <path
              fill="#ffff00"
              d="M1,1h26v2H1zM1,3h4v1H1zM11,3h7v1H11zM20,3h1v1H20zM23,3h1v1H23zM26,3h1v1H26zM1,4h3v13H1zM12,4h5v2H12zM18,4h9v1H18zM18,5h6v1H18zM12,6h11v1H12zM12,7h5v2H12zM18,7h4v1H18zM18,8h3v1H18zM12,9h9v1H12zM12,10h5v1H12zM18,10h3v2H18zM12,11h1v1H12zM19,12h2v1H19zM20,13h1v3H20zM22,16h5v1H22zM1,17h4v1H1zM23,17h4v1H23zM1,18h9v1H1zM23,18h1v1H23zM26,18h1v1H26zM1,19h10v1H1zM23,19h4v1H23zM1,20h11v1H1zM22,20h5v1H22zM1,21h26v1H1z"
            />
            <path
              fill="#0000ff"
              d="M6,4h4v1H6zM6,5h5v1H6zM7,6h3v1H7zM7,8h3v8H7zM5,15h1v1H5z"
            />
            <path
              fill="#ff00ff"
              d="M14,12h1v1H14zM13,13h1v1H13zM12,14h1v4H12zM13,18h1v1H13z"
            />
            <path
              fill="#ffffff"
              d="M6,7h1v9H6zM22,8h6v1H22zM22,9h1v3H22zM22,13h1v2H22z"
            />
          </svg>
        </li>
      </ul>
    `;
  }

  getClasses(value: boolean): string {
    return [
      ...(value === this.drawingContext.drawOpaque ? ['selected'] : []),
      ...(value ? ['opaque'] : ['transparent']),
    ].join(' ');
  }

  selectValue(value: boolean): void {
    chooseDrawOpaque(this.drawingContext, value);
    updateContext(this);
  }
}
