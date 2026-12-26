import { getOwnApp } from '../../helpers/own-app';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Help > Help Topics: opens Help Topics in front, see HelpElement.
 */
export class HelpTopicsAction implements MenuAction {
  execute(drawingContext: DrawingContext): void {
    getOwnApp(drawingContext.element)
      ?.shadowRoot?.querySelector<HTMLElement & { showTopics(): void }>(
        'paint-help',
      )
      ?.showTopics();
  }
}
