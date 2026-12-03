import { css, CSSResultGroup, html, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { DRAWING_CONTEXT } from '../data/drawing-context';
import { createLayer } from '../helpers/create-layer';
import { updateContext } from '../helpers/update-context';
import type { DrawingContext } from '../models/drawing-context';
import type { DrawingLayer } from '../models/layer';

@customElement('paint-layer-panel')
export class LayerPanel extends LitElement {
  @property() drawingContext = DRAWING_CONTEXT;

  static get styles(): CSSResultGroup {
    return css`
      :host {
        box-sizing: border-box;
        width: 220px;
        min-width: 220px;
        padding: 8px;
        overflow: auto;
        border-left: 1px solid var(--button-dark);
        background: var(--button-face);
        color: var(--button-text);
      }

      h2 {
        margin: 0 0 8px;
        font-size: 1em;
      }

      .layer {
        margin-bottom: 6px;
        padding: 5px;
        border: 1px solid var(--button-dark);
      }

      .layer.active {
        outline: 1px solid var(--highlight);
      }

      .row,
      .controls {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .row button:first-of-type {
        flex: 1;
        text-align: left;
      }

      input[type='range'] {
        width: 100%;
      }

      label {
        display: block;
        margin-top: 5px;
        font-size: 0.9em;
      }
    `;
  }

  render(): TemplateResult {
    const layers = this.drawingContext.layers ?? [];
    return html`
      <h2>Layers</h2>
      <button @click="${this.addLayer}">Add layer</button>
      ${[...layers].reverse().map((layer) => this.renderLayer(layer))}
    `;
  }

  private renderLayer(layer: DrawingLayer): TemplateResult {
    const layers = this.drawingContext.layers ?? [];
    const stackIndex = layers.findIndex(({ id }) => id === layer.id);
    const isActive = this.drawingContext.activeLayerId === layer.id;
    return html`
      <section class="layer ${isActive ? 'active' : ''}">
        <div class="row">
          <button
            aria-pressed="${isActive}"
            @click="${() => this.selectLayer(layer.id)}"
          >
            ${layer.name}
          </button>
          <button
            aria-label="${layer.visible ? 'Hide' : 'Show'} ${layer.name}"
            @click="${() => this.toggleVisibility(layer)}"
          >
            ${layer.visible ? 'Hide' : 'Show'}
          </button>
        </div>
        <label>
          Opacity
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            .value="${layer.opacity.toString()}"
            @input="${(event: Event) =>
              this.setOpacity(layer, Number((event.target as HTMLInputElement).value))}"
            @change="${() => this.commitLayerChange()}"
          />
        </label>
        <div class="controls">
          <button
            aria-label="Move ${layer.name} up"
            ?disabled="${stackIndex === layers.length - 1}"
            @click="${() => this.moveLayer(layer.id, 1)}"
          >
            Up
          </button>
          <button
            aria-label="Move ${layer.name} down"
            ?disabled="${stackIndex === 0}"
            @click="${() => this.moveLayer(layer.id, -1)}"
          >
            Down
          </button>
        </div>
      </section>
    `;
  }

  private addLayer(): void {
    const { layers, canvas } = this.drawingContext;
    if (!layers || !canvas) {
      return;
    }

    const activeIndex = layers.findIndex(
      ({ id }) => id === this.drawingContext.activeLayerId,
    );
    const layer = createLayer(
      `Layer ${layers.length + 1}`,
      canvas.width,
      canvas.height,
    );
    layers.splice(activeIndex + 1, 0, layer);
    this.drawingContext.activeLayerId = layer.id;
    this.drawingContext.context = layer.context;
    this.commitLayerChange();
  }

  private selectLayer(layerId: string): void {
    const layer = this.drawingContext.layers?.find(({ id }) => id === layerId);
    if (!layer) {
      return;
    }

    this.drawingContext.activeLayerId = layer.id;
    this.drawingContext.context = layer.context;
    updateContext(this.drawingContext.element);
  }

  private toggleVisibility(layer: DrawingLayer): void {
    layer.visible = !layer.visible;
    this.commitLayerChange();
  }

  private setOpacity(layer: DrawingLayer, opacity: number): void {
    layer.opacity = opacity;
    updateContext(this.drawingContext.element);
  }

  private moveLayer(layerId: string, offset: number): void {
    const layers = this.drawingContext.layers;
    if (!layers) {
      return;
    }

    const index = layers.findIndex(({ id }) => id === layerId);
    const targetIndex = index + offset;
    if (index < 0 || targetIndex < 0 || targetIndex >= layers.length) {
      return;
    }

    [layers[index], layers[targetIndex]] = [layers[targetIndex], layers[index]];
    this.commitLayerChange();
  }

  private commitLayerChange(): void {
    if (this.drawingContext.history) {
      this.drawingContext.history.commit();
    } else {
      updateContext(this.drawingContext.element);
    }
  }
}
