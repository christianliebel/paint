/**
 * The texts of the help windows of the dialogs, one for each part, by a key
 * that stays the same. The parts that share a window share a key; which
 * parts of a dialog show which key is in DIALOG_HELP_PARTS. The size of a
 * help window follows its text, see breakHelpText() and getHelpWindowSize().
 */
export const DIALOG_HELP_TEXTS = {
  'common-ok': 'Closes the dialog and applies its settings.',
  'common-cancel': 'Closes the dialog and leaves the picture as it was.',
  'common-group':
    'Each choice in this group has a help text of its own. Click the question mark in the title bar, then click the choice.',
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
    'Makes the picture or the selection wider or narrower. 100 percent keeps its width; enter more to widen it, less to narrow it.',
  'stretch-skew-stretch-vertical':
    'Makes the picture or the selection taller or shorter. 100 percent keeps its height; enter more to stretch it, less to shrink it.',
  'stretch-skew-skew-horizontal':
    'Slants the picture or the selection sideways by the angle you enter, in degrees. A positive angle slants it the way the arrow points, a negative angle the other way.',
  'stretch-skew-skew-vertical':
    'Slants the picture or the selection up or down by the angle you enter, in degrees. A positive angle slants it the way the arrow points, a negative angle the other way.',
  'flip-rotate-flip-horizontal':
    'Mirrors the picture or the selection from left to right.',
  'flip-rotate-flip-vertical':
    'Mirrors the picture or the selection from top to bottom.',
  'flip-rotate-rotate':
    'Turns the picture or the selection by the angle chosen below.',
  'custom-zoom-current': 'Shows how much the picture is enlarged now.',
  'custom-zoom-zoom-to': 'Choose how much to enlarge the picture.',
} as const;
