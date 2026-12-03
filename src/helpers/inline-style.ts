import { noChange } from 'lit';
import {
  AttributePart,
  Directive,
  directive,
  DirectiveParameters,
  PartInfo,
  PartType,
} from 'lit/directive.js';
import { InlineStyle, replaceInlineStyle } from './replace-inline-style';

class InlineStyleDirective extends Directive {
  private previousCssText?: string;

  constructor(partInfo: PartInfo) {
    super(partInfo);
    if (
      partInfo.type !== PartType.ATTRIBUTE ||
      partInfo.name !== 'style' ||
      (partInfo.strings?.length ?? 0) > 2
    ) {
      throw new Error(
        'inlineStyle must be the only expression of a style attribute.',
      );
    }
  }

  /**
   * Returns the style as CSS text. Lit only writes it to the style attribute
   * when rendering on the server, in the browser update() is called instead.
   */
  render(inlineStyle: InlineStyle): string {
    return Object.entries(inlineStyle)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => `${name}: ${value};`)
      .join(' ');
  }

  override update(
    part: AttributePart,
    [inlineStyle]: DirectiveParameters<this>,
  ): unknown {
    const cssText = this.render(inlineStyle);
    if (cssText !== this.previousCssText) {
      this.previousCssText = cssText;
      const { style } = part.element as Element & ElementCSSInlineStyle;
      replaceInlineStyle(style, inlineStyle);
    }

    return noChange;
  }
}

/**
 * Sets the inline style of an element without writing its style attribute.
 * A Content Security Policy that does not allow 'unsafe-inline' styles blocks
 * style attributes, including the one Lit's styleMap writes when an element
 * is first rendered, but not changes made through the CSSOM.
 *
 * @example html`<div style="${inlineStyle({ width: '10px' })}"></div>`
 */
export const inlineStyle = directive(InlineStyleDirective);
