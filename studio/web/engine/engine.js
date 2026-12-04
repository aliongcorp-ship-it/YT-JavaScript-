// Frame composer shared by the browser renderer and the Node still tool.
import * as G from './gfx.js';
import { createHud } from './hud.js';
import { createFx } from './fx.js';

export function createEngine({ ctx, W, H, vo, scenesModule, assets }) {
  const events = [];
  const ev = (type, t, o = {}) => {
    if (t >= 0 && t < vo.total) events.push({ type, t: Math.round(t * 1000) / 1000, ...o });
  };
  const hud = createHud({ ctx, W, H, vo });
  const fx = createFx({ ctx, W, H, vo, accentAt: hud.accentAt });
  const scenes = scenesModule.createScenes({ ctx, W, H, vo, G, ev, hud, assets });
  const CY = 860;

  function draw(t, frame = Math.round(t * vo.fps)) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = 'none';
    fx.drawBackdrop(t);
    fx.drawBrackets(t);
    // stage camera: slow drift plus block-level push-ins and impacts
    const cam = scenes.camera ? scenes.camera(t) : { z: 1, x: 0, y: 0 };
    ctx.save();
    ctx.translate(W / 2 + cam.x, CY + cam.y);
    ctx.scale(cam.z, cam.z);
    ctx.translate(-W / 2, -CY);
    scenes.draw(t);
    ctx.restore();
    fx.drawParticles(t);
    fx.drawWipe(t);
    fx.drawPost(t, frame);
    hud.draw(t);
    if (scenes.overlay) scenes.overlay(t);
  }

  events.sort((a, b) => a.t - b.t);
  return { draw, events, info: { fps: vo.fps, frames: vo.frames, total: vo.total, events } };
}
