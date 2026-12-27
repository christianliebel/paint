import { css } from 'lit';
import { sunkenFrameLayers } from '../edit-control';

/**
 * The look of the help's list boxes and of its tree view: a sunken frame of
 * two pixels, white inside, rows of 13 pixels with the text 3 pixels from
 * the start, the selected rows white on navy, and a vertical scroll bar at
 * the right of the inside when the rows do not fit.
 *
 * Measured in Windows 95 Paint, in Help Topics: the Index tab's list from
 * (39, 140) of the frame, 359 by 225 pixels, 17 rows of 13 pixels, the
 * entries' text 3 pixels in, second-level entries 12 more; the scroll bar 16
 * pixels wide inside the frame. The focused row has a dotted rectangle
 * whose pixels alternate, black in its corner: black and white on a row
 * that is not selected, black and ffff7f on a selected one, the navy only
 * inside it. Topics Found's list draws it otherwise, see its own styles.
 */
export const helpListStyles = css`
  .list-frame {
    box-sizing: border-box;
    border: 2px solid transparent;
    background: ${sunkenFrameLayers}, white;
    background-repeat: no-repeat;
    background-origin: border-box;
    background-clip: border-box;
    color: black;
    display: flex;
    overflow: hidden;
  }

  .list-frame:focus {
    outline: none;
  }

  .list-inside {
    position: relative;
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }

  .list-frame paint-scroll-bar {
    width: 16px;
    flex: none;
  }

  .list-frame .row {
    box-sizing: border-box;
    height: 13px;
    line-height: 13px;
    padding-left: 3px;
    white-space: nowrap;
    border: 1px solid transparent;
    border-left-width: 0;
    border-right-width: 0;
  }

  .list-frame .row.selected {
    background-color: var(--highlight);
    color: var(--highlight-text);
  }

  /*
   * The dots as a pattern of 2 by 2 pixels from the row's corner, the
   * corner's colour (black) at the corner, under a fill of the row's own
   * colour inside the border.
   */
  .list-frame:focus .row.focused {
    --focus-fill: white;
    --focus-dot: white;
    --focus-corner: black;
    border-left-width: 1px;
    border-right-width: 1px;
    padding-left: 2px;
    background-image:
      linear-gradient(var(--focus-fill), var(--focus-fill)),
      repeating-conic-gradient(
        var(--focus-dot) 0 25%,
        var(--focus-corner) 0 50%
      );
    background-size:
      auto,
      2px 2px;
    background-origin: padding-box, border-box;
    background-clip: padding-box, border-box;
  }

  .list-frame:focus .row.focused.selected {
    --focus-fill: var(--highlight);
    --focus-dot: rgb(255 255 127);
  }
`;
