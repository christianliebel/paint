/**
 * The texts of the help windows of Options > Edit Colors.
 */
const EDIT_COLORS_HELP_TEXTS = {
  'edit-colors-basic':
    'A choice of ready-made colors. Click one to take it as the new color.',
  'edit-colors-custom':
    'Colors mixed and kept here earlier. Click one to take it as the new color. Add to Custom Colors fills these boxes.',
  'edit-colors-define':
    'Widens the dialog with the controls for mixing a color of your own.',
  'edit-colors-matrix':
    'Sets the hue of the color, from left to right, and its saturation, from the bottom up, where it is clicked or dragged.',
  'edit-colors-luminosity':
    'Sets how light the color is, lighter toward the top and darker toward the bottom, where it is clicked or dragged.',
  'edit-colors-sample': 'Shows the color as it is set at the moment.',
  'edit-colors-hue':
    'Sets the hue of the color, from 0 to 239: where it lies in the range from red through yellow, green, cyan, blue and magenta back to red.',
  'edit-colors-sat':
    'Sets the saturation of the color, from 0 to 240: with 0 it is a gray, the higher the number, the purer the color.',
  'edit-colors-lum':
    'Sets the luminosity of the color, from 0 to 240: 0 is black, 240 is white.',
  'edit-colors-red': 'Sets how much red the color has, from 0 to 255.',
  'edit-colors-green': 'Sets how much green the color has, from 0 to 255.',
  'edit-colors-blue': 'Sets how much blue the color has, from 0 to 255.',
  'edit-colors-add':
    'Puts the color into a box of the custom colors, so that it can be chosen again later.',
} as const;

/**
 * The texts of the help windows of the dialogs, one for each part, by a key
 * that stays the same. The parts that share a window share a key; which
 * parts of a dialog show which key is in DIALOG_HELP_PARTS. The size of a
 * help window follows its text, see breakHelpText() and getHelpWindowSize().
 */
export const DIALOG_HELP_TEXTS = {
  'common-ok': 'Uses what is set in this dialog.',
  'common-cancel': 'Leaves everything as it was before the dialog opened.',
  'common-group':
    'These choices are explained one by one: use the question mark in the title bar on the one you want to know about.',
  'attributes-width': 'Sets how wide the picture is, in the chosen unit.',
  'attributes-height': 'Sets how high the picture is, in the chosen unit.',
  'attributes-inches':
    'Shows the width and the height of the picture in inches.',
  'attributes-cm':
    'Shows the width and the height of the picture in centimeters.',
  'attributes-pels': 'Shows the width and the height of the picture in pixels.',
  'attributes-black-and-white':
    'Makes a picture with only black and white. Colors that are in the picture are turned into black or white.',
  'attributes-colors': 'Makes a picture that can have colors.',
  'attributes-default':
    'Enters the size of the screen as the width and the height of the picture.',
  'stretch-skew-stretch-horizontal':
    'Makes the picture or the selection wider or narrower: 100 percent keeps its width, 1 to 99 narrow it, 101 to 500 widen it.',
  'stretch-skew-stretch-vertical':
    'Makes the picture or the selection taller or shorter: 100 percent keeps its height, 1 to 99 shorten it, 101 to 500 heighten it.',
  'stretch-skew-skew-horizontal':
    'Slants the picture or the selection sideways by 0 to 89 degrees. With 0 it stays as it is.',
  'stretch-skew-skew-vertical':
    'Slants the picture or the selection up or down by 0 to 89 degrees. With 0 it stays as it is.',
  'flip-rotate-flip-horizontal':
    'Swaps the left and the right side of the picture or the selection.',
  'flip-rotate-flip-vertical':
    'Swaps the top and the bottom of the picture or the selection.',
  'flip-rotate-rotate':
    'Turns the picture or the selection by 90, 180 or 270 degrees, as chosen below.',
  'custom-zoom-current': 'The zoom the picture is shown at now, in percent.',
  'custom-zoom-zoom-to': 'The zoom, in percent, the picture is to be shown at.',
  ...EDIT_COLORS_HELP_TEXTS,
} as const;
