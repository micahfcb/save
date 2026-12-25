/** Draws a figure once out of sight, so that nothing of it goes to the graphics card at the moment it comes into play. */
import { HalfFloatType, WebGLRenderTarget, type Camera, type Mesh, type Object3D, type Texture, type WebGLRenderer } from "three";

export class Early {
  private renderer?: WebGLRenderer; private camera?: Camera; private screen = true;

  /** Remembers what the level is drawn with. `stand`: a mesh of the hidden frame before play. */
  learn(stand: Mesh): void {
    stand.onBeforeRender = (renderer, _space, camera) => { this.renderer = renderer; this.camera = camera; this.screen = !renderer.getRenderTarget(); stand.onBeforeRender = () => {}; };
  }
  picture(p: Texture): void { this.renderer?.initTexture(p); }
  /** `forms`: changes the figure before each drawing. The screen itself stays untouched, because the game may be held at this moment. */
  draw(root: Object3D, forms: (() => void)[]): void {
    const { renderer, camera } = this; if (!renderer || !camera) return;
    const small = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: this.screen ? 0 : 4 }), before = renderer.getRenderTarget();
    // three writes another program for a target than for the screen. With this mark it takes the one of the screen, which is there already.
    if (this.screen) { small.texture.colorSpace = renderer.outputColorSpace; Object.assign(small, { isXRRenderTarget: true }); }
    renderer.setRenderTarget(small); for (const form of forms) { form(); renderer.render(root, camera); } renderer.setRenderTarget(before); small.dispose();
  }
}
