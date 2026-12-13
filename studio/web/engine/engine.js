// Frame composer shared by the Node renderer (pipeline/render.mjs) and the still tool (tools/still.mjs).
import * as G from './gfx.js';
import { createHud } from './hud.js';
import { createFx } from './fx.js';

export function createEngine({ ctx, W, H, vo, scenesModule, assets }) {
  const events = [];
  const ev = (type, t, o = {}) => {
    if (t >= 0 && t < vo.total) events.push({ type, t: Math.round(t * 1000) / 1000, ...o });
  };
  // A topic may bring its own stage effects and HUD (scenes.js exports createFx / createHud);
  // every topic that does not export them keeps the shared v5 product-film look.
  const hud = scenesModule.createHud ? scenesModule.createHud({ ctx, W, H, vo }) : createHud({ ctx, W, H, vo });
  const fx = scenesModule.createFx ? scenesModule.createFx({ ctx, W, H, vo, accentAt: hud.accentAt }) : createFx({ ctx, W, H, vo, accentAt: hud.accentAt });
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
    fx.drawWipe(t);
    fx.drawPost(t, frame);
    hud.draw(t);
    if (scenes.overlay) scenes.overlay(t);
  }

  events.sort((a, b) => a.t - b.t);
  return { draw, events, scenes, info: { fps: vo.fps, frames: vo.frames, total: vo.total, events } };
}
