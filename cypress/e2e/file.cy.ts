import { elementAt } from '../support/dom';
import {
  BLACK,
  RED,
  WHITE,
  countColor,
  pixelAt,
  readArea,
} from '../support/pixels';

/**
 * The files that the pickers of a fake file system hand out and take in:
 * the file that File > Open gets, and every file that has been saved.
 */
interface FakeFiles {
  toOpen?: File;
  saved: Blob[];
  savePickers: number;
  /** Whether the save picker is cancelled, as by its Cancel button. */
  cancelSave?: boolean;
  /** The name of the file that the save picker hands out. */
  saveName?: string;
}

/**
 * Gives the page pickers of files that ask no one: the open picker hands
 * out the file to open, the save picker a file whose writes are kept. They
 * are in place before the application loads, so that it uses them.
 */
function fakeFileSystem(files: FakeFiles): (win: Cypress.AUTWindow) => void {
  return (win) => {
    const handle = (name: string, read: () => File) => ({
      kind: 'file',
      name,
      getFile: async () => read(),
      // A stream that is written to by piping into it, or by its write()
      // and close(), as the writable file stream of a real file.
      createWritable: async () => {
        const chunks: BlobPart[] = [];
        const close = (): void => {
          files.saved.push(new win.Blob(chunks, { type: 'image/png' }));
        };
        const stream = new win.WritableStream({
          write: (chunk: BlobPart) => {
            chunks.push(chunk);
          },
          close,
        });
        return Object.assign(stream, {
          write: async (chunk: BlobPart) => {
            chunks.push(chunk);
          },
          close: async () => close(),
        });
      },
    });
    Object.assign(win, {
      showOpenFilePicker: async () => [
        handle(files.toOpen?.name ?? '', () => files.toOpen as File),
      ],
      showSaveFilePicker: async () => {
        files.savePickers++;
        if (files.cancelSave) {
          throw new win.DOMException(
            'The user aborted a request.',
            'AbortError',
          );
        }
        const name = files.saveName ?? 'saved.png';
        return handle(name, () => new win.File(files.saved.slice(-1), name));
      },
    });
  };
}

/**
 * Makes a PNG file of 8 by 6 white pixels with a red one at (2, 3).
 */
function makePng(name: string): Cypress.Chainable<File> {
  return cy.window().then(
    (win) =>
      new Cypress.Promise<File>((resolve) => {
        const canvas = win.document.createElement('canvas');
        canvas.width = 8;
        canvas.height = 6;
        const context = canvas.getContext('2d') as CanvasRenderingContext2D;
        context.fillStyle = WHITE;
        context.fillRect(0, 0, 8, 6);
        context.fillStyle = RED;
        context.fillRect(2, 3, 1, 1);
        canvas.toBlob((blob) =>
          resolve(new win.File([blob as Blob], name, { type: 'image/png' })),
        );
      }),
  );
}

/**
 * Expects the picture to be the PNG of makePng() with the given title.
 */
function expectOpenedPng(name: string): void {
  cy.picture().should(($canvas) => {
    expect($canvas[0].width).to.equal(8);
    expect($canvas[0].height).to.equal(6);
    const area = readArea($canvas[0], 0, 0, 8, 6);
    expect(pixelAt(area, 2, 3)).to.equal(RED);
    expect(pixelAt(area, 3, 3)).to.equal(WHITE);
  });
  cy.title().should('equal', `${name} - Paint`);
}

/**
 * Makes an icon file that holds the PNG of makePng(), which the browser
 * would decode.
 */
function makeIcon(name: string): Cypress.Chainable<File> {
  return makePng('icon.png').then(async (png) => {
    const PageFile = png.constructor as typeof File;
    // The header of an icon file with one icon: its entry points to the
    // PNG after it.
    const header = new Uint8Array(22);
    const view = new DataView(header.buffer);
    view.setUint16(2, 1, true);
    view.setUint16(4, 1, true);
    header.set([8, 6], 6);
    view.setUint32(14, png.size, true);
    view.setUint32(18, header.length, true);
    // A file of the page, as the page's data of a drop takes no other.
    return new PageFile([header, await png.arrayBuffer()], name);
  });
}

/**
 * Expects the message that the file of the given name cannot be read, and
 * closes it with OK.
 */
function expectUnreadable(name: string): void {
  cy.paintApp()
    .find('paint-dialog-message-box')
    .find('#prompt')
    .should(
      'have.text',
      `${name}\nPaint cannot read this file.\nThis is not a valid bitmap file.`,
    );
  cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
  cy.paintApp().find('paint-dialog-message-box').should('not.exist');
}

/**
 * Counts the bytes in which the pixels of two canvases of the same size
 * differ.
 */
function countDifferentBytes(
  first: HTMLCanvasElement,
  second: HTMLCanvasElement,
): number {
  const read = (canvas: HTMLCanvasElement): Uint8ClampedArray =>
    (canvas.getContext('2d') as CanvasRenderingContext2D).getImageData(
      0,
      0,
      canvas.width,
      canvas.height,
    ).data;
  const a = read(first);
  const b = read(second);
  let count = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      count++;
    }
  }
  return count;
}

/**
 * Yields a canvas with the pixels of the saved file of the given index (the
 * first one by default), in an object so that Cypress does not wrap it in
 * jQuery.
 */
function decodeSaved(
  files: FakeFiles,
  index = 0,
): Cypress.Chainable<{ saved: HTMLCanvasElement }> {
  return cy.window().then((win) =>
    win.createImageBitmap(files.saved[index]).then((bitmap) => {
      const canvas = win.document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
      return { saved: canvas };
    }),
  );
}

function answerSaveChanges(
  answer: 'Yes' | 'No' | 'Cancel',
  title = 'untitled',
): void {
  cy.paintApp()
    .find('paint-dialog-message-box')
    .find('#prompt')
    .should('contain.text', `Save changes to ${title}?`);
  cy.paintApp().find('paint-dialog-message-box').clickButton(answer);
  cy.paintApp().find('paint-dialog-message-box').should('not.exist');
}

function expectDot(color: string): void {
  cy.picture()
    .pixels(10, 10, 1, 1)
    .should((area) => expect(pixelAt(area, 10, 10)).to.equal(color));
}

/**
 * Drops the given file on the picture, as a real drag of a file over it
 * does.
 */
function dropFile(file: File): void {
  cy.picture().then(($canvas) => {
    const canvas = $canvas[0];
    const doc = canvas.ownerDocument;
    const win = doc.defaultView as Window & typeof globalThis;
    const rect = canvas.getBoundingClientRect();
    // What a real drag of a file over the picture reaches.
    const target = elementAt(doc, rect.left + 20, rect.top + 20);
    expect(target).to.equal(canvas);
    // The data of a drag of a file, built by the page: the browser gives
    // no handle of the file system for it (Chrome and Electron resolve it
    // to nothing), so the file itself is opened.
    const dataTransfer = new win.DataTransfer();
    dataTransfer.items.add(file);
    const send = (type: 'dragover' | 'drop'): Event => {
      const event = new win.Event(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
      });
      Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
      target?.dispatchEvent(event);
      return event;
    };
    // The browser lets go of a file only where the drag over was accepted.
    expect(send('dragover'), 'dragover accepted').to.have.property(
      'defaultPrevented',
      true,
    );
    send('drop');
  });
}

/**
 * Draws an open polygon of two sides, (40, 40) to (100, 40) to (100, 80).
 */
function drawOpenPolygon(): void {
  cy.selectTool('Polygon');
  cy.drag([
    [40, 40],
    [100, 40],
  ]);
  cy.clickPixel([100, 80]);
}

/**
 * Expects the given colour in the middle of the first side of the polygon
 * of drawOpenPolygon().
 */
function expectFirstSide(color: string): void {
  cy.picture()
    .pixels(70, 40, 1, 1)
    .should((area) => expect(pixelAt(area, 70, 40)).to.equal(color));
}

/**
 * Expects the saved file of the given index to hold the dot and the sides
 * of the polygon of drawOpenPolygon() as they showed, without a side that
 * closes it.
 */
function expectSavedOpenPolygon(files: FakeFiles, index: number): void {
  decodeSaved(files, index).then(({ saved }) => {
    const color = (x: number, y: number): string =>
      pixelAt(readArea(saved, x, y, 1, 1), x, y);
    expect(color(10, 10), 'dot').to.equal(BLACK);
    expect(color(70, 40), 'first side').to.equal(BLACK);
    expect(color(100, 60), 'second side').to.equal(BLACK);
    expect(color(70, 60), 'no closing side').to.equal(WHITE);
  });
}

describe('File', () => {
  let files: FakeFiles;

  beforeEach(() => {
    files = { saved: [], savePickers: 0 };
    cy.openPaint({ onBeforeLoad: fakeFileSystem(files) });
    cy.selectTool('Pencil');
    cy.clickPixel([10, 10]);
  });

  it('keeps a changed picture when File > New is cancelled', () => {
    cy.menu('File', 'New');
    answerSaveChanges('Cancel');
    expectDot(BLACK);
    cy.wrap(files).its('savePickers').should('equal', 0);
  });

  it('drops a changed picture for File > New without saving it', () => {
    cy.menu('File', 'New');
    answerSaveChanges('No');
    expectDot(WHITE);
    cy.wrap(files).its('savePickers').should('equal', 0);
  });

  it('saves a changed picture first for File > New', () => {
    cy.menu('File', 'New');
    answerSaveChanges('Yes');
    cy.wrap(files).its('saved').should('have.length', 1);
    // What was saved is the picture with the dot, before it was cleared.
    decodeSaved(files).then(({ saved }) =>
      expect(pixelAt(readArea(saved, 10, 10, 1, 1), 10, 10)).to.equal(BLACK),
    );
    expectDot(WHITE);
  });

  it('keeps a changed picture when its save for File > New is cancelled', () => {
    files.cancelSave = true;
    cy.menu('File', 'New');
    answerSaveChanges('Yes');
    cy.wrap(files).its('savePickers').should('equal', 1);
    expectDot(BLACK);
    cy.wrap(files).its('saved').should('have.length', 0);
  });

  it('saves the picture as a PNG with its pixels by File > Save', () => {
    cy.menu('File', 'Save');
    cy.wrap(files).its('saved').should('have.length', 1);
    cy.title().should('equal', 'saved.png - Paint');
    decodeSaved(files).then(({ saved }) => {
      cy.picture().then(($picture) => {
        const picture = $picture[0];
        expect([saved.width, saved.height]).to.deep.equal([
          picture.width,
          picture.height,
        ]);
        const corner = readArea(saved, 0, 0, 40, 40);
        expect(corner).to.deep.equal(readArea(picture, 0, 0, 40, 40));
        expect(pixelAt(corner, 10, 10)).to.equal(BLACK);
        // Every byte of the whole picture, not only the corner.
        expect(countDifferentBytes(saved, picture)).to.equal(0);
      });
    });
  });

  // As in Windows 95 Paint: a saved picture counts as unchanged until the
  // picture changes again.
  it('asks nothing for File > New after File > Save', () => {
    cy.menu('File', 'Save');
    cy.wrap(files).its('saved').should('have.length', 1);
    cy.menu('File', 'New');
    expectDot(WHITE);
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
  });

  it('asks for File > New after a change that follows File > Save', () => {
    cy.menu('File', 'Save');
    cy.wrap(files).its('saved').should('have.length', 1);
    cy.clickPixel([12, 12]);
    cy.menu('File', 'New');
    answerSaveChanges('Cancel', 'saved.png');
    expectDot(BLACK);
  });

  /**
   * Expects the saved file of the given index to be a 24-bit bitmap of the
   * picture's size whose pixels are those of the picture.
   */
  function expectSavedBitmap(index: number): void {
    cy.wrap(files)
      .its('saved')
      .should('have.length.above', index)
      .then((saved) => (saved as Blob[])[index].arrayBuffer())
      .then((buffer) => {
        const view = new DataView(buffer);
        cy.picture().then(($picture) => {
          const picture = $picture[0];
          expect(view.getUint16(0, false), 'BM').to.equal(0x424d);
          expect(view.getUint16(28, true), 'bits').to.equal(24);
          expect([
            view.getInt32(18, true),
            view.getInt32(22, true),
          ]).to.deep.equal([picture.width, picture.height]);
        });
      });
    decodeSaved(files, index).then(({ saved }) => {
      cy.picture().then(($picture) => {
        expect(countDifferentBytes(saved, $picture[0])).to.equal(0);
      });
    });
  }

  it('saves the picture as a 24-bit bitmap for a name ending in .bmp', () => {
    files.saveName = 'saved.bmp';
    cy.menu('File', 'Save');
    expectSavedBitmap(0);
    cy.title().should('equal', 'saved.bmp - Paint');

    // The file opens with the same pixels, and File > Save writes it as a
    // bitmap again, without a file dialog.
    cy.window().then((win) => {
      files.toOpen = new win.File(files.saved, 'saved.bmp');
    });
    cy.menu('File', 'Open...');
    expectDot(BLACK);
    cy.clickPixel([12, 12]);
    cy.menu('File', 'Save');
    expectSavedBitmap(1);
    cy.wrap(files).its('savePickers').should('equal', 1);
  });

  it('opens a PNG by File > Open after asking to save the change', () => {
    makePng('dot.png').then((file) => {
      files.toOpen = file;
    });
    cy.menu('File', 'Open...');
    answerSaveChanges('No');
    expectOpenedPng('dot.png');
  });

  // Measured in Windows 95 Paint (2 of 2 each): File > Open of an icon file
  // or a cursor file on an untouched picture brings the message that the
  // file cannot be read; the picture stays an untitled one. The browser
  // would decode the icon of a PNG.
  it('refuses an icon file by File > Open', () => {
    cy.menu('File', 'New');
    answerSaveChanges('No');
    makeIcon('symbol.ico').then((file) => {
      files.toOpen = file;
    });
    cy.menu('File', 'Open...');
    expectUnreadable('symbol.ico');
    cy.title().should('equal', 'untitled - Paint');
    cy.picture().should(($canvas) => {
      expect($canvas[0].width).not.to.equal(8);
    });
  });

  // The application's own list of formats: a file counts by its first
  // bytes, not by its name.
  it('opens a dropped PNG named as a text file', () => {
    makePng('dropped.png').then((png) =>
      cy
        .window()
        .then((win) =>
          dropFile(new win.File([png], 'dropped.txt', { type: 'text/plain' })),
        ),
    );
    answerSaveChanges('No');
    expectOpenedPng('dropped.txt');
  });

  it('refuses a dropped text file named as a PNG', () => {
    cy.window().then((win) =>
      dropFile(new win.File(['abc'], 'notes.png', { type: 'image/png' })),
    );
    // The message about the file takes the place of the question.
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('contain.text', 'Save changes to untitled?');
    cy.paintApp().find('paint-dialog-message-box').clickButton('No');
    expectUnreadable('notes.png');
    cy.title().should('equal', 'untitled - Paint');
    expectDot(BLACK);
  });

  // Measured in Windows 95 Paint (2 of 2): a dropped icon file on an
  // untouched picture brings the message that the file cannot be read.
  it('refuses a dropped icon file that the browser would decode', () => {
    cy.menu('File', 'New');
    answerSaveChanges('No');
    makeIcon('symbol.ico').then(dropFile);
    expectUnreadable('symbol.ico');
    cy.title().should('equal', 'untitled - Paint');
  });

  it('opens a WebP file by File > Open', () => {
    cy.window().then(
      (win) =>
        new Cypress.Promise<void>((resolve) => {
          const canvas = win.document.createElement('canvas');
          canvas.width = 5;
          canvas.height = 4;
          canvas.toBlob((blob) => {
            files.toOpen = new win.File([blob as Blob], 'photo.webp', {
              type: 'image/webp',
            });
            resolve();
          }, 'image/webp');
        }),
    );
    cy.menu('File', 'Open...');
    answerSaveChanges('No');
    cy.title().should('equal', 'photo.webp - Paint');
    cy.picture().should(($canvas) => {
      expect($canvas[0].width).to.equal(5);
      expect($canvas[0].height).to.equal(4);
    });
  });

  it('opens a PNG that is dropped on the application', () => {
    makePng('dropped.png').then(dropFile);
    answerSaveChanges('No');
    expectOpenedPng('dropped.png');
  });

  // Measured in Windows 95 Paint: a bitmap dropped on an untouched picture
  // with an open polygon opens without the question to save.
  it('opens a dropped PNG over an open polygon of an untouched picture without asking', () => {
    cy.menu('File', 'New');
    answerSaveChanges('No');
    drawOpenPolygon();
    makePng('dropped.png').then(dropFile);
    expectOpenedPng('dropped.png');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
  });

  // Measured in Windows 95 Paint: with an open polygon on an untouched
  // picture, a dropped text file brings the message without the question;
  // the sides stay in the picture, not closed, and File > New asks.
  it('puts the open sides into the picture for a dropped file that cannot be read', () => {
    cy.menu('File', 'New');
    answerSaveChanges('No');
    drawOpenPolygon();
    cy.window().then((win) =>
      dropFile(new win.File(['abc'], 'notes.txt', { type: 'text/plain' })),
    );
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('contain.text', 'Paint cannot read this file.');
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    expectFirstSide(BLACK);
    cy.menu('File', 'New');
    answerSaveChanges('Cancel');
    expectFirstSide(BLACK);
  });

  // Measured in Windows 95 Paint: after Cancel the sides still show, not
  // closed, and the next click of the Polygon tool takes them away.
  it('leaves the open sides on the screen when the question for a dropped file is cancelled', () => {
    drawOpenPolygon();
    makePng('dropped.png').then(dropFile);
    answerSaveChanges('Cancel');
    expectFirstSide(BLACK);
    expectDot(BLACK);
    cy.clickPixel([150, 120]);
    expectFirstSide(WHITE);
    expectDot(BLACK);
  });

  // Measured in Windows 95 Paint: Yes and Esc in the Save As dialog leave
  // the sides showing, not closed, and the next click takes them away.
  it('leaves the open sides on the screen when Yes for a dropped file saves nothing', () => {
    files.cancelSave = true;
    drawOpenPolygon();
    makePng('dropped.png').then(dropFile);
    answerSaveChanges('Yes');
    cy.wrap(files).its('savePickers').should('equal', 1);
    expectFirstSide(BLACK);
    cy.clickPixel([150, 120]);
    expectFirstSide(WHITE);
    expectDot(BLACK);
  });

  // Not measured: Yes and a save that succeeds; the sides are saved as
  // they show, not closed.
  it('saves the open sides unclosed into the file of the picture for Yes to a dropped file', () => {
    cy.menu('File', 'Save');
    cy.wrap(files).its('saved').should('have.length', 1);
    // A change after the save, so that the question comes.
    cy.clickPixel([20, 20]);
    drawOpenPolygon();
    makePng('dropped.png').then(dropFile);
    answerSaveChanges('Yes', 'saved.png');
    expectOpenedPng('dropped.png');
    cy.wrap(files).its('savePickers').should('equal', 1);
    cy.wrap(files).its('saved').should('have.length', 2);
    expectSavedOpenPolygon(files, 1);
  });

  it('saves the open sides unclosed through Save As for Yes to a dropped file', () => {
    drawOpenPolygon();
    makePng('dropped.png').then(dropFile);
    answerSaveChanges('Yes');
    expectOpenedPng('dropped.png');
    cy.wrap(files).its('savePickers').should('equal', 1);
    cy.wrap(files).its('saved').should('have.length', 1);
    expectSavedOpenPolygon(files, 0);
  });

  // Known difference: Ctrl+Z after the message makes the untouched picture
  // count as unchanged in Windows 95 Paint, so that File > New asks
  // nothing; here Undo has no step to take back, and File > New asks.
  it('keeps the sides of an unreadable drop through Ctrl+Z and asks for File > New', () => {
    cy.menu('File', 'New');
    answerSaveChanges('No');
    drawOpenPolygon();
    cy.window().then((win) =>
      dropFile(new win.File(['abc'], 'notes.txt', { type: 'text/plain' })),
    );
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    cy.pressKeys('Ctrl+Z');
    expectFirstSide(BLACK);
    cy.menu('File', 'New');
    answerSaveChanges('Cancel');
    expectFirstSide(BLACK);
  });
});

/**
 * The file that the open picker of realFileSystem() hands out next.
 */
interface PickedFile {
  name: string;
}

/**
 * Gives the page an open picker that hands out real handles of files of
 * the origin's private file system, which the list of recent files keeps
 * and opens again, and begins with an empty list.
 */
function realFileSystem(picked: PickedFile): (win: Cypress.AUTWindow) => void {
  return (win) => {
    // Requests to the database wait for this deletion, the application's
    // own reading included.
    win.indexedDB.deleteDatabase('paint-recent-files');
    Object.assign(win, {
      showOpenFilePicker: async () => {
        const root = await win.navigator.storage.getDirectory();
        return [await root.getFileHandle(picked.name)];
      },
    });
  };
}

/**
 * Writes the PNG of makePng() into files of the given names in the origin's
 * private file system.
 */
function writeFiles(...names: string[]): void {
  makePng('dot.png').then((png) =>
    cy.window().then(async (win) => {
      const root = await win.navigator.storage.getDirectory();
      for (const name of names) {
        const handle = await root.getFileHandle(name, { create: true });
        const writable = await handle.createWritable();
        await writable.write(png);
        await writable.close();
      }
    }),
  );
}

/**
 * Yields the menu of the File menu's title, which is opened first.
 */
function openFileMenu(): Cypress.Chainable<JQuery> {
  cy.paintApp()
    .find('paint-menu-bar')
    .find('li[role="menuitem"]')
    .first()
    .click();
  return cy.paintApp().find('paint-menu-bar').find('paint-menu');
}

/**
 * Expects the entries of the open File menu between "Set As Wallpaper
 * (Centered)" and Exit, with "(grey)" before one that cannot be chosen and
 * the access key in brackets, and closes the menu.
 */
function expectRecentEntries(...expected: string[]): void {
  openFileMenu()
    .find('[role^="menuitem"]')
    .should(($entries) => {
      const shown = [...$entries].map((entry) => {
        const grey = entry.classList.contains('disabled') ? '(grey) ' : '';
        const key = entry.querySelector('.mnemonic')?.textContent;
        const caption = (entry.children[1]?.textContent ?? '').trim();
        return `${grey}${caption}${key ? ` [${key}]` : ''}`;
      });
      expect(shown.slice(10, -1)).to.deep.equal(expected);
    });
  cy.pressKeys('Escape');
  cy.pressKeys('Escape');
  cy.paintApp().find('paint-menu-bar').find('paint-menu').should('not.exist');
}

/**
 * Opens the files of the given names one after the other by File > Open.
 */
function openFiles(picked: PickedFile, ...names: string[]): void {
  names.forEach((name) => {
    cy.then(() => {
      picked.name = name;
    });
    cy.menu('File', 'Open...');
    cy.title().should('equal', `${name} - Paint`);
  });
}

describe('File: the list of recent files', () => {
  let picked: PickedFile;

  beforeEach(() => {
    picked = { name: '' };
    cy.openPaint({
      onBeforeLoad: (win) => {
        // A new picture smaller than the view: scroll bars that come with a
        // new size make the browser report a loop of its ResizeObserver on
        // some machines.
        win.localStorage.setItem(
          'paint.canvasSize',
          JSON.stringify({ width: 300, height: 200 }),
        );
        realFileSystem(picked)(win);
      },
    });
    writeFiles('a.png', 'b.png', 'c.png', 'd.png', 'e.png');
  });

  // Measured in Windows 95 Paint: the menu holds the grey placeholder
  // "Recent File"; a File menu without recent files is 255 rows high.
  it('shows the grey placeholder while no file was opened', () => {
    expectRecentEntries('(grey) Recent File');
    openFileMenu().should(($menu) =>
      expect($menu[0].getBoundingClientRect().height).to.equal(255),
    );
  });

  // Measured: File > Open puts the file at the top (8), the same file again
  // is one entry (3), the oldest of five drops (6), each "<digit> <name>"
  // with the digit as the access key; with four entries the File menu is
  // 306 rows high.
  it('lists the opened files, most recent first, four at most', () => {
    openFiles(picked, 'a.png', 'b.png', 'a.png');
    expectRecentEntries('1 a [1]', '2 b [2]');

    openFiles(picked, 'c.png', 'd.png', 'e.png');
    expectRecentEntries('1 e [1]', '2 d [2]', '3 c [3]', '4 a [4]');
    openFileMenu().should(($menu) =>
      expect($menu[0].getBoundingClientRect().height).to.equal(306),
    );
  });

  // Measured: the status bar shows "Opens this document." for an entry.
  it('tells what an entry does in the status bar', () => {
    openFiles(picked, 'a.png');
    openFileMenu()
      .find('[role^="menuitem"]')
      .filter((_, entry) => entry.textContent?.trim() === '1 a')
      // The entry itself takes no room: its caption is pointed at.
      .children()
      .eq(1)
      .trigger('pointerenter');
    cy.paintApp()
      .find('paint-status-bar')
      .find('paint-inset-container')
      .first()
      .should('have.text', 'Opens this document.');
  });

  // Measured: the menu is as wide as its longest entry.
  it('widens the menu for a long name', () => {
    const long = 'RC long name with very many characters in it.png';
    writeFiles(long);
    openFileMenu().then(($menu) => {
      const narrow = $menu[0].getBoundingClientRect().width;
      cy.pressKeys('Escape');
      cy.pressKeys('Escape');
      openFiles(picked, long);
      openFileMenu().should(($wide) =>
        expect($wide[0].getBoundingClientRect().width).to.be.greaterThan(
          narrow,
        ),
      );
    });
  });

  // Measured: the digit opens the entry at once on an unchanged picture, and
  // it moves to the top (4); so does a click.
  it('opens an entry chosen by its digit or by a click', () => {
    openFiles(picked, 'a.png', 'b.png', 'c.png');
    openFileMenu();
    cy.pressKeys('3');
    cy.title().should('equal', 'a.png - Paint');
    expectOpenedPng('a.png');
    expectRecentEntries('1 a [1]', '2 c [2]', '3 b [3]');

    cy.menu('File', '3 b');
    cy.title().should('equal', 'b.png - Paint');
    expectRecentEntries('1 b [1]', '2 a [2]', '3 c [3]');
  });

  // Measured: the list survives Paint's close; here a reload.
  it('keeps the list after a reload', () => {
    openFiles(picked, 'a.png', 'b.png');
    cy.reload();
    expectRecentEntries('1 b [1]', '2 a [2]');
    cy.menu('File', '2 a');
    expectOpenedPng('a.png');
  });

  // Windows 95 Paint's own behaviour, measured (3): Cancel at the question
  // to save removes the chosen entry; No opens the file (1).
  it('removes the chosen entry when the question to save is cancelled', () => {
    openFiles(picked, 'a.png', 'b.png');
    cy.selectTool('Pencil');
    cy.clickPixel([5, 5]);
    cy.menu('File', '2 a');
    answerSaveChanges('Cancel', 'b.png');
    cy.title().should('equal', 'b.png - Paint');
    expectRecentEntries('1 b [1]');

    // The picture is still changed.
    cy.then(() => {
      picked.name = 'a.png';
    });
    cy.menu('File', 'Open...');
    answerSaveChanges('No', 'b.png');
    cy.title().should('equal', 'a.png - Paint');
    cy.clickPixel([5, 5]);
    cy.menu('File', '2 b');
    answerSaveChanges('No', 'a.png');
    expectOpenedPng('b.png');
    expectRecentEntries('1 b [1]', '2 a [2]');
  });

  // Measured (2): the message with the entry's text, then the entry is
  // removed and the picture stays; on a changed picture the question first.
  it('tells that a chosen file is gone and removes its entry', () => {
    writeFiles('gone.png');
    openFiles(picked, 'gone.png', 'a.png');
    cy.window().then(async (win) => {
      const root = await win.navigator.storage.getDirectory();
      await root.removeEntry('gone.png');
    });
    cy.selectTool('Pencil');
    cy.clickPixel([5, 5]);
    cy.menu('File', '2 gone');
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('have.text', 'Save changes to a.png?');
    cy.paintApp().find('paint-dialog-message-box').clickButton('No');
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should(
        'have.text',
        'gone\nCannot find this file.\nPlease verify that the correct path and file name are given.',
      );
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    cy.title().should('equal', 'a.png - Paint');
    cy.picture()
      .pixels(5, 5, 1, 1)
      .should((area) => expect(pixelAt(area, 5, 5)).to.equal(BLACK));
    expectRecentEntries('1 a [1]');
  });

  // Measured (2 of 2): Yes on an opened file saves it without a dialog,
  // then the chosen entry opens, first on the list, the saved file second.
  it('saves the opened file for Yes, then opens the chosen entry', () => {
    openFiles(picked, 'a.png', 'b.png');
    cy.selectTool('Pencil');
    cy.clickPixel([5, 5]);
    cy.menu('File', '2 a');
    answerSaveChanges('Yes', 'b.png');
    expectOpenedPng('a.png');
    expectRecentEntries('1 a [1]', '2 b [2]');
    // The saved file holds the dot.
    cy.window()
      .then(async (win) => {
        const root = await win.navigator.storage.getDirectory();
        const file = await (await root.getFileHandle('b.png')).getFile();
        const bitmap = await win.createImageBitmap(file);
        const canvas = win.document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
        return { canvas };
      })
      .then(({ canvas }) =>
        expect(pixelAt(readArea(canvas, 5, 5, 1, 1), 5, 5)).to.equal(BLACK),
      );
  });

  // Measured (2 of 2): Yes at the question for a file that is gone saves
  // the picture, then the message comes and the entry is removed.
  it('saves the picture for Yes before it tells that a chosen file is gone', () => {
    writeFiles('gone.png');
    openFiles(picked, 'gone.png', 'b.png');
    cy.window().then(async (win) => {
      const root = await win.navigator.storage.getDirectory();
      await root.removeEntry('gone.png');
    });
    cy.selectTool('Pencil');
    cy.clickPixel([5, 5]);
    cy.menu('File', '2 gone');
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('have.text', 'Save changes to b.png?');
    cy.paintApp().find('paint-dialog-message-box').clickButton('Yes');
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('contain.text', 'Cannot find this file.');
    cy.paintApp().find('paint-dialog-message-box').clickButton('OK');
    cy.paintApp().find('paint-dialog-message-box').should('not.exist');
    cy.title().should('equal', 'b.png - Paint');
    expectRecentEntries('1 b [1]');
  });

  // Measured (2 of 2): an open box for a text is put into the picture
  // before the question; Cancel removes the entry, here the last one.
  it('puts an open text box into the picture before the question', () => {
    openFiles(picked, 'a.png');
    cy.menu('File', 'New');
    cy.selectTool('Text');
    cy.drag([
      [20, 20],
      [140, 60],
    ]);
    cy.paintApp().find('paint-text-area').find('textarea').type('abc');
    // The Fonts window lies over the menu bar: the keys choose the entry.
    cy.pressKeys('Alt+F');
    cy.pressKeys('1');
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('have.text', 'Save changes to untitled?');
    cy.picture()
      .pixels(0, 0, 200, 100)
      .should((area) => expect(countColor(area, BLACK)).to.be.greaterThan(20));
    answerSaveChanges('Cancel');
    expectRecentEntries('(grey) Recent File');
  });

  // Measured: an open polygon on an otherwise unchanged picture is closed
  // and the question comes (2 of 2); after Cancel it stays closed (1); No
  // opens the file (1).
  it('closes an open polygon and asks to save it', () => {
    openFiles(picked, 'a.png', 'b.png');
    cy.menu('File', 'New');
    drawOpenPolygon();
    cy.menu('File', '2 a');
    cy.paintApp()
      .find('paint-dialog-message-box')
      .find('#prompt')
      .should('have.text', 'Save changes to untitled?');
    answerSaveChanges('Cancel');
    // The side that closes it, from (100, 80) back to (40, 40).
    cy.picture()
      .pixels(70, 60, 1, 1)
      .should((area) => expect(pixelAt(area, 70, 60)).to.equal(BLACK));
    expectRecentEntries('1 b [1]');
    cy.menu('File', '1 b');
    answerSaveChanges('No');
    expectOpenedPng('b.png');
  });
});
