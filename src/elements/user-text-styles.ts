import { css } from 'lit';

/**
 * Keeps what the user draws and types from taking the look of the page's
 * text. A canvas draws text with the smoothing, the letter and word
 * spacing, the font features and the direction it inherits, and the field
 * of the Text tool lays out its lines with these and the other properties
 * below. They are kept at their initial values, so that a page that sets
 * them for its own text changes neither the picture nor the box for a
 * text, which shows what will be drawn. The application's own text, such
 * as the menus, keeps what the page gives it.
 */
export const userTextStyles = css`
  -webkit-font-smoothing: auto;
  -moz-osx-font-smoothing: auto;
  text-rendering: auto;
  font-kerning: auto;
  font-feature-settings: normal;
  font-variant: normal;
  font-variation-settings: normal;
  font-optical-sizing: auto;
  font-stretch: normal;
  font-synthesis: initial;
  letter-spacing: normal;
  word-spacing: normal;
  text-transform: none;
  text-indent: 0;
  text-align: start;
  tab-size: 8;
  word-break: normal;
  hyphens: manual;
  direction: ltr;
`;
