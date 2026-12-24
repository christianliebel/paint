export const DEFAULT_COLORS = {
  primary: '#000000',
  secondary: '#FFFFFF',
};

export const DEFAULT_PALETTE = [
  '#000000', // black
  '#808080', // gray
  '#800000', // maroon
  '#808000', // olive
  '#008000', // green
  '#008080', // teal
  '#000080', // navy
  '#800080', // purple
  '#808040',
  '#004040',
  '#0080FF',
  '#004080',
  '#4000FF',
  '#804000',
  '#FFFFFF', // white
  '#C0C0C0', // silver
  '#FF0000', // red
  '#FFFF00', // yellow
  '#00FF00', // lime
  '#00FFFF', // aqua
  '#0000FF', // blue
  '#FF00FF', // fuchsia
  '#FFFF80',
  '#00FF80',
  '#80FFFF',
  '#8080FF',
  '#FF0080',
  '#FF8040',
];

/**
 * The basic colors of Options > Edit Colors, row by row from the top, each
 * row from the left: 8 columns and 6 rows.
 *
 * Measured in Windows 95 Paint on a screen of True Color: every cell is
 * solid in exactly its color. Cells 38 and 46 have the same color.
 */
export const BASIC_COLORS = [
  '#FF8080',
  '#FFFF80',
  '#80FF80',
  '#00FF80',
  '#80FFFF',
  '#0080FF',
  '#FF80C0',
  '#FF80FF',
  '#FF0000',
  '#FFFF00',
  '#80FF00',
  '#00FF40',
  '#00FFFF',
  '#0080C0',
  '#8080C0',
  '#FF00FF',
  '#804040',
  '#FF8040',
  '#00FF00',
  '#008080',
  '#004080',
  '#8080FF',
  '#800040',
  '#FF0080',
  '#800000',
  '#FF8000',
  '#008000',
  '#008040',
  '#0000FF',
  '#0000A0',
  '#800080',
  '#8000FF',
  '#400000',
  '#804000',
  '#004000',
  '#004040',
  '#000080',
  '#000040',
  '#400040',
  '#400080',
  '#000000',
  '#808000',
  '#808040',
  '#808080',
  '#408080',
  '#C0C0C0',
  '#400040',
  '#FFFFFF',
];

/**
 * The custom colors of Options > Edit Colors as Paint starts: 8 columns and
 * 2 rows.
 *
 * Measured in Windows 95 Paint: all 16 are white at first.
 */
export const DEFAULT_CUSTOM_COLORS: readonly string[] = Array.from(
  { length: 16 },
  () => '#FFFFFF',
);
