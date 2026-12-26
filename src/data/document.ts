import type { DocumentSaves, DrawingContext } from '../models/drawing-context';
import { UNTITLED } from './untitled';

/**
 * Returns the counts of the saves of a picture, before any save, see
 * savePicture().
 */
export function createSaves(): DocumentSaves {
  return { started: 0, inFlight: 0, finished: 0 };
}

/**
 * Returns the document an application starts with. It counts every time the
 * picture is marked changed, whoever marks it, so that a save can tell
 * whether the picture changed while its file was being written, see
 * savePicture().
 */
export function createDocument(): DrawingContext['document'] {
  let dirty = false;
  let changes = 0;
  return {
    title: UNTITLED,
    generation: 0,
    saves: createSaves(),
    get dirty(): boolean {
      return dirty;
    },
    set dirty(value: boolean) {
      if (value) {
        changes++;
      }
      dirty = value;
    },
    get changes(): number {
      return changes;
    },
  };
}
