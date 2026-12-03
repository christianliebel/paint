export interface DrawingLayer {
  id: string;
  name: string;
  visible: boolean;
  opacity: number;
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
}
