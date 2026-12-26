import { svg, type SVGTemplateResult } from 'lit';

/*
 * The pictures of the help's windows, drawn pixel for pixel.
 */

/**
 * A closed book of the Contents tab, 16 by 15 pixels: purple with a black
 * outline and grey and white pages.
 */
export const BOOK_CLOSED: SVGTemplateResult = svg`<svg
  width="16"
  height="15"
  viewBox="0 0 16 15"
  aria-hidden="true"
>
  <path
    fill="#000000"
    d="M7 0h2v1h-2zM5 1h2v1h-2zM9 1h1v1h-1zM3 2h2v1h-2zM10 2h1v1h-1zM1 3h2v1h-2zM11 3h1v1h-1zM0 4h1v1h-1zM12 4h1v1h-1zM0 5h1v1h-1zM13 5h1v1h-1zM0 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM14 7h2v1h-2zM0 8h1v1h-1zM12 8h2v1h-2zM1 9h1v1h-1zM10 9h2v1h-2zM2 10h1v1h-1zM8 10h2v1h-2zM14 10h2v1h-2zM3 11h1v1h-1zM7 11h1v1h-1zM13 11h2v1h-2zM4 12h1v1h-1zM7 12h1v1h-1zM11 12h2v1h-2zM5 13h1v1h-1zM7 13h1v1h-1zM9 13h2v1h-2zM6 14h3v1h-3z"
  />
  <path
    fill="#800080"
    d="M7 1h2v1h-2zM5 2h5v1h-5zM3 3h8v1h-8zM2 4h10v1h-10zM1 5h1v1h-1zM3 5h10v1h-10zM1 6h2v1h-2zM4 6h10v1h-10zM1 7h3v1h-3zM5 7h9v1h-9zM1 8h4v1h-4zM6 8h6v1h-6zM2 9h4v1h-4zM7 9h3v1h-3zM3 10h4v1h-4zM4 11h3v1h-3zM5 12h2v1h-2zM6 13h1v1h-1z"
  />
  <path
    fill="#c0c0c0"
    d="M1 4h1v1h-1zM2 5h1v1h-1zM3 6h1v1h-1zM4 7h1v1h-1zM5 8h1v1h-1zM6 9h1v1h-1zM7 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM9 12h1v1h-1z"
  />
  <path
    fill="#808080"
    d="M14 8h1v1h-1zM12 9h1v1h-1zM14 9h1v1h-1zM10 10h1v1h-1zM8 11h1v1h-1zM8 13h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M13 9h1v1h-1zM12 10h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1zM8 12h1v1h-1zM10 12h1v1h-1z"
  />
</svg>`;

/**
 * An open book of the Contents tab, 16 by 16 pixels, shown while the book
 * shows its topics.
 */
export const BOOK_OPEN: SVGTemplateResult = svg`<svg
  width="16"
  height="16"
  viewBox="0 0 16 16"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M3 0h1v1h-1zM2 1h1v1h-1zM4 1h1v1h-1zM5 2h1v1h-1zM10 2h3v1h-3zM5 3h1v1h-1zM8 3h2v1h-2zM12 3h1v1h-1zM6 4h2v1h-2zM12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM12 10h1v1h-1zM9 11h1v1h-1zM9 12h1v1h-1z"
  />
  <path
    fill="#c0c0c0"
    d="M3 1h1v1h-1zM4 2h1v1h-1zM5 4h1v1h-1zM7 5h1v1h-1zM7 6h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM7 9h1v1h-1zM7 10h1v1h-1zM7 11h1v1h-1zM10 12h2v1h-2z"
  />
  <path
    fill="#000000"
    d="M1 2h1v1h-1zM1 3h1v1h-1zM1 4h1v1h-1zM13 4h2v1h-2zM1 5h1v1h-1zM6 5h1v1h-1zM15 5h1v1h-1zM1 6h1v1h-1zM6 6h1v1h-1zM15 6h1v1h-1zM1 7h1v1h-1zM6 7h1v1h-1zM15 7h1v1h-1zM1 8h1v1h-1zM6 8h1v1h-1zM15 8h1v1h-1zM1 9h1v1h-1zM6 9h1v1h-1zM15 9h1v1h-1zM1 10h1v1h-1zM6 10h1v1h-1zM15 10h1v1h-1zM2 11h1v1h-1zM6 11h1v1h-1zM10 11h3v1h-3zM15 11h1v1h-1zM3 12h1v1h-1zM6 12h3v1h-3zM15 12h1v1h-1zM3 13h1v1h-1zM5 13h2v1h-2zM15 13h1v1h-1zM3 14h1v1h-1zM7 14h9v1h-9zM4 15h3v1h-3z"
  />
  <path
    fill="#800080"
    d="M2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM14 5h1v1h-1zM2 6h1v1h-1zM14 6h1v1h-1zM2 7h1v1h-1zM14 7h1v1h-1zM2 8h1v1h-1zM14 8h1v1h-1zM2 9h1v1h-1zM14 9h1v1h-1zM2 10h2v1h-2zM14 10h1v1h-1zM3 11h2v1h-2zM14 11h1v1h-1zM4 12h1v1h-1zM14 12h1v1h-1zM4 13h1v1h-1zM7 13h8v1h-8zM4 14h3v1h-3z"
  />
  <path
    fill="#ffffff"
    d="M3 2h1v1h-1zM3 3h2v1h-2zM10 3h2v1h-2zM3 4h2v1h-2zM8 4h3v1h-3zM3 5h3v1h-3zM8 5h1v1h-1zM10 5h2v1h-2zM13 5h1v1h-1zM3 6h3v1h-3zM8 6h3v1h-3zM13 6h1v1h-1zM3 7h3v1h-3zM8 7h1v1h-1zM10 7h2v1h-2zM13 7h1v1h-1zM3 8h3v1h-3zM8 8h3v1h-3zM13 8h1v1h-1zM3 9h3v1h-3zM8 9h1v1h-1zM10 9h2v1h-2zM13 9h1v1h-1zM4 10h2v1h-2zM8 10h3v1h-3zM13 10h1v1h-1zM5 11h1v1h-1zM8 11h1v1h-1zM13 11h1v1h-1zM5 12h1v1h-1zM12 12h2v1h-2z"
  />
  <path
    fill="#ffff00"
    d="M11 4h1v1h-1zM9 5h1v1h-1zM11 6h1v1h-1zM9 7h1v1h-1zM11 8h1v1h-1zM9 9h1v1h-1zM11 10h1v1h-1z"
  />
</svg>`;

/**
 * A topic of the Contents tab, 16 by 15 pixels: a white page with a yellow
 * dot pattern and a blue question mark, grey at its left and top, black
 * at its right and bottom.
 */
export const TOPIC_PAGE: SVGTemplateResult = svg`<svg
  width="16"
  height="15"
  viewBox="0 0 16 15"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M0 0h10v1h-10zM0 1h1v1h-1zM9 1h2v1h-2zM0 2h1v1h-1zM0 3h1v1h-1zM0 4h1v1h-1zM0 5h1v1h-1zM0 6h1v1h-1zM0 7h1v1h-1zM0 8h1v1h-1zM0 9h1v1h-1zM0 10h1v1h-1zM0 11h1v1h-1zM0 12h1v1h-1zM0 13h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M1 1h3v1h-3zM5 1h3v1h-3zM1 2h1v1h-1zM3 2h3v1h-3zM7 2h2v1h-2zM1 3h3v1h-3zM9 3h1v1h-1zM1 4h1v1h-1zM5 4h1v1h-1zM9 4h1v1h-1zM1 5h2v1h-2zM5 5h2v1h-2zM9 5h1v1h-1zM1 6h1v1h-1zM3 6h3v1h-3zM9 6h1v1h-1zM1 7h3v1h-3zM5 7h1v1h-1zM9 7h1v1h-1zM1 8h1v1h-1zM3 8h2v1h-2zM7 8h3v1h-3zM1 9h3v1h-3zM5 9h3v1h-3zM9 9h1v1h-1zM1 10h1v1h-1zM3 10h2v1h-2zM7 10h3v1h-3zM1 11h3v1h-3zM7 11h1v1h-1zM9 11h1v1h-1zM1 12h1v1h-1zM3 12h3v1h-3zM7 12h3v1h-3z"
  />
  <path
    fill="#ffff00"
    d="M4 1h1v1h-1zM8 1h1v1h-1zM2 2h1v1h-1zM6 2h1v1h-1zM8 3h1v1h-1zM2 4h1v1h-1zM6 4h1v1h-1zM2 6h1v1h-1zM6 6h1v1h-1zM4 7h1v1h-1zM8 7h1v1h-1zM2 8h1v1h-1zM4 9h1v1h-1zM8 9h1v1h-1zM2 10h1v1h-1zM4 11h1v1h-1zM8 11h1v1h-1zM2 12h1v1h-1zM6 12h1v1h-1z"
  />
  <path
    fill="#000000"
    d="M9 2h3v1h-3zM11 3h1v1h-1zM11 4h1v1h-1zM11 5h1v1h-1zM11 6h1v1h-1zM11 7h1v1h-1zM11 8h1v1h-1zM11 9h1v1h-1zM11 10h1v1h-1zM11 11h1v1h-1zM11 12h1v1h-1zM11 13h1v1h-1zM0 14h12v1h-12z"
  />
  <path
    fill="#0000ff"
    d="M4 3h4v1h-4zM3 4h2v1h-2zM7 4h2v1h-2zM3 5h2v1h-2zM7 5h2v1h-2zM7 6h2v1h-2zM6 7h2v1h-2zM5 8h2v1h-2zM5 10h2v1h-2zM5 11h2v1h-2z"
  />
  <path
    fill="#c0c0c0"
    d="M10 3h1v1h-1zM10 4h1v1h-1zM10 5h1v1h-1zM10 6h1v1h-1zM10 7h1v1h-1zM10 8h1v1h-1zM10 9h1v1h-1zM10 10h1v1h-1zM10 11h1v1h-1zM10 12h1v1h-1zM1 13h10v1h-10z"
  />
</svg>`;

/**
 * The small icon of the topic window's title bar, 16 by 16 pixels: a page
 * with a blue question mark.
 */
export const HELP_ICON: SVGTemplateResult = svg`<svg
  width="16"
  height="16"
  viewBox="0 0 16 16"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M2 0h10v1h-10zM2 1h1v1h-1zM11 1h2v1h-2zM2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM2 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM2 9h1v1h-1zM2 10h1v1h-1zM2 11h1v1h-1zM2 12h1v1h-1zM2 13h1v1h-1zM2 14h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M3 1h3v1h-3zM7 1h3v1h-3zM3 2h1v1h-1zM5 2h3v1h-3zM9 2h2v1h-2zM3 3h3v1h-3zM7 3h3v1h-3zM11 3h1v1h-1zM3 4h1v1h-1zM5 4h1v1h-1zM10 4h2v1h-2zM3 5h2v1h-2zM7 5h2v1h-2zM11 5h1v1h-1zM3 6h1v1h-1zM7 6h1v1h-1zM11 6h1v1h-1zM3 7h3v1h-3zM7 7h2v1h-2zM11 7h1v1h-1zM3 8h1v1h-1zM5 8h3v1h-3zM10 8h2v1h-2zM3 9h3v1h-3zM9 9h1v1h-1zM11 9h1v1h-1zM3 10h1v1h-1zM5 10h3v1h-3zM9 10h3v1h-3zM3 11h3v1h-3zM9 11h1v1h-1zM11 11h1v1h-1zM3 12h1v1h-1zM5 12h2v1h-2zM9 12h3v1h-3zM3 13h3v1h-3zM7 13h3v1h-3zM11 13h1v1h-1z"
  />
  <path
    fill="#ffff00"
    d="M6 1h1v1h-1zM10 1h1v1h-1zM4 2h1v1h-1zM8 2h1v1h-1zM6 3h1v1h-1zM10 3h1v1h-1zM4 4h1v1h-1zM4 6h1v1h-1zM8 6h1v1h-1zM6 7h1v1h-1zM4 8h1v1h-1zM6 9h1v1h-1zM10 9h1v1h-1zM4 10h1v1h-1zM8 10h1v1h-1zM6 11h1v1h-1zM10 11h1v1h-1zM4 12h1v1h-1zM6 13h1v1h-1zM10 13h1v1h-1z"
  />
  <path
    fill="#000000"
    d="M11 2h3v1h-3zM13 3h1v1h-1zM13 4h1v1h-1zM13 5h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM13 8h1v1h-1zM13 9h1v1h-1zM13 10h1v1h-1zM13 11h1v1h-1zM13 12h1v1h-1zM13 13h1v1h-1zM13 14h1v1h-1zM2 15h12v1h-12z"
  />
  <path
    fill="#c0c0c0"
    d="M12 3h1v1h-1zM12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM12 10h1v1h-1zM12 11h1v1h-1zM12 12h1v1h-1zM12 13h1v1h-1zM3 14h10v1h-10z"
  />
  <path
    fill="#0000ff"
    d="M6 4h4v1h-4zM5 5h2v1h-2zM9 5h2v1h-2zM5 6h2v1h-2zM9 6h2v1h-2zM9 7h2v1h-2zM8 8h2v1h-2zM7 9h2v1h-2zM7 11h2v1h-2zM7 12h2v1h-2z"
  />
</svg>`;

/**
 * The information icon of a message box, 32 by 32 pixels: a white speech
 * bubble with a blue "i".
 */
export const INFORMATION_ICON: SVGTemplateResult = svg`<svg
  class="icon"
  width="32"
  height="32"
  viewBox="0 0 32 32"
  aria-hidden="true"
>
  <path
    fill="#808080"
    d="M12 0h8v1h-8zM9 1h3v1h-3zM20 1h3v1h-3zM7 2h2v1h-2zM23 2h2v1h-2zM6 3h1v1h-1zM25 3h1v1h-1zM5 4h1v1h-1zM4 5h1v1h-1zM3 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM30 8h1v1h-1zM1 9h1v1h-1zM31 9h1v1h-1zM1 10h1v1h-1zM31 10h1v1h-1zM1 11h1v1h-1zM31 11h1v1h-1zM1 12h1v1h-1zM31 12h1v1h-1zM1 13h1v1h-1zM31 13h1v1h-1zM1 14h1v1h-1zM31 14h1v1h-1zM1 15h1v1h-1zM31 15h1v1h-1zM2 16h1v1h-1zM30 16h2v1h-2zM2 17h1v1h-1zM30 17h2v1h-2zM3 18h1v1h-1zM29 18h3v1h-3zM28 19h4v1h-4zM27 20h4v1h-4zM26 21h4v1h-4zM25 22h4v1h-4zM8 23h1v1h-1zM23 23h5v1h-5zM9 24h3v1h-3zM20 24h7v1h-7zM11 25h4v1h-4zM20 25h5v1h-5zM14 26h1v1h-1zM20 26h2v1h-2zM20 27h2v1h-2zM20 28h2v1h-2zM20 29h2v1h-2zM19 30h3v1h-3zM20 31h2v1h-2z"
  />
  <path
    fill="#c0c0c0"
    d="M12 1h1v1h-1zM19 1h1v1h-1zM9 2h1v1h-1zM22 2h1v1h-1zM7 3h1v1h-1zM24 3h1v1h-1zM13 4h1v1h-1zM18 4h1v1h-1zM3 7h1v1h-1zM13 7h1v1h-1zM18 7h1v1h-1zM28 7h1v1h-1zM2 9h1v1h-1zM29 9h1v1h-1zM2 15h1v1h-1zM29 15h1v1h-1zM3 17h1v1h-1zM28 17h1v1h-1zM7 21h1v1h-1zM24 21h1v1h-1zM9 22h1v1h-1zM22 22h1v1h-1zM12 23h1v1h-1zM19 23h1v1h-1zM15 24h1v1h-1z"
  />
  <path
    fill="#ffffff"
    d="M13 1h6v1h-6zM10 2h12v1h-12zM8 3h16v1h-16zM6 4h7v1h-7zM19 4h7v1h-7zM5 5h8v1h-8zM19 5h8v1h-8zM4 6h9v1h-9zM19 6h9v1h-9zM4 7h9v1h-9zM19 7h9v1h-9zM3 8h26v1h-26zM3 9h26v1h-26zM2 10h10v1h-10zM19 10h11v1h-11zM2 11h12v1h-12zM19 11h11v1h-11zM2 12h12v1h-12zM19 12h11v1h-11zM2 13h12v1h-12zM19 13h11v1h-11zM2 14h12v1h-12zM19 14h11v1h-11zM3 15h11v1h-11zM19 15h10v1h-10zM3 16h11v1h-11zM19 16h10v1h-10zM4 17h10v1h-10zM19 17h9v1h-9zM4 18h8v1h-8zM21 18h7v1h-7zM5 19h22v1h-22zM6 20h20v1h-20zM8 21h16v1h-16zM10 22h12v1h-12zM13 23h6v1h-6zM16 24h3v1h-3zM16 25h3v1h-3zM16 26h3v1h-3zM17 27h2v1h-2zM18 28h1v1h-1z"
  />
  <path
    fill="#0000ff"
    d="M14 4h4v1h-4zM13 5h6v1h-6zM13 6h6v1h-6zM14 7h4v1h-4zM12 10h7v1h-7zM14 11h5v1h-5zM14 12h5v1h-5zM14 13h5v1h-5zM14 14h5v1h-5zM14 15h5v1h-5zM14 16h5v1h-5zM14 17h5v1h-5zM12 18h9v1h-9z"
  />
  <path
    fill="#000000"
    d="M26 4h1v1h-1zM27 5h1v1h-1zM28 6h1v1h-1zM29 7h1v1h-1zM29 8h1v1h-1zM30 9h1v1h-1zM30 10h1v1h-1zM30 11h1v1h-1zM30 12h1v1h-1zM30 13h1v1h-1zM30 14h1v1h-1zM30 15h1v1h-1zM29 16h1v1h-1zM29 17h1v1h-1zM28 18h1v1h-1zM4 19h1v1h-1zM27 19h1v1h-1zM5 20h1v1h-1zM26 20h1v1h-1zM6 21h1v1h-1zM25 21h1v1h-1zM7 22h2v1h-2zM23 22h2v1h-2zM9 23h3v1h-3zM20 23h3v1h-3zM12 24h3v1h-3zM19 24h1v1h-1zM15 25h1v1h-1zM19 25h1v1h-1zM15 26h1v1h-1zM19 26h1v1h-1zM16 27h1v1h-1zM19 27h1v1h-1zM17 28h1v1h-1zM19 28h1v1h-1zM18 29h2v1h-2z"
  />
</svg>`;
