import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('paint-status-bar')
export class StatusBar extends LitElement {
  @property() helpText = '';
  @property() coordinateText = '';
  @property() areaText = '';

  static get styles(): CSSResultGroup {
    return css`
      /*
       * A larger font makes the bar higher (the app's own).
       *
       * Measured in Windows 95 Paint: the fields keep their sizes on a
       * narrow window and what does not fit is cut off at the right. The
       * first field is at least 204 pixels wide and grows with the window
       * once the third field shows whole; the second and the third are 115
       * wide, 2 pixels apart. In pixels of Paint's window (W wide, a frame
       * of 4 pixels on each side): the first field's top line ends at x
       * max(210, W - 258) where the window has a size grip (read at W 275
       * to 700, growing from W 469 on) and at W - 240 maximized, without
       * it (800: 8 to 560, the fields at 564 and 681). Without the frame
       * and the grip, as here, the first field is the bar's width less
       * 238, at least 204.
       *
       * Not measured: a window without the size grip narrower than the
       * screen, as this bar is on a narrow page (the maximized window
       * cannot be).
       */
      :host {
        background-color: var(--button-face);
        box-sizing: border-box;
        flex-shrink: 0;
        min-height: 23px;
        display: flex;
        padding: 2px 0 0 2px;
        overflow: hidden;
      }

      paint-inset-container {
        display: flex;
        align-items: flex-end;
        margin-left: 2px;
        flex: 1 0 204px;
        overflow: hidden;
        white-space: nowrap;
      }

      paint-inset-container.tool {
        flex: 0 0 115px;
      }

      paint-inset-container.tool img {
        align-self: flex-start;
        margin-right: 3px;
        image-rendering: pixelated;
      }

      @media (prefers-color-scheme: dark) {
        img {
          filter: invert(1);
        }
      }
    `;
  }

  render(): TemplateResult {
    return html`
      <paint-inset-container corners="light"
        >${this.helpText}</paint-inset-container
      >
      <paint-inset-container class="tool" corners="dark">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAAAOklEQVQokWPAAv5jE8QGmIhVSHXNFIP/SJiBAZX+z4BdnIGUsCEaEGsiVnV0iapB5uchbjN+moHhPwBmmBjumUjVpgAAAABJRU5ErkJggg=="
          alt=""
        />
        ${this.coordinateText}
      </paint-inset-container>
      <paint-inset-container class="tool" corners="dark">
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPAQMAAAABGAcJAAAABlBMVEUAAAAAAAClZ7nPAAAAAXRSTlMAQObYZgAAAChJREFUCB1jYBJiYOJiYPoHJoUYgODXKhCpxMSgACZXMDAUgdm/VgEAbW0GLYF8fC8AAAAASUVORK5CYII="
          alt=""
        />
        ${this.areaText}
      </paint-inset-container>
    `;
  }
}
