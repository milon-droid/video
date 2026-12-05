// Сцена: Pixi + DragonBones. window.renderFrame(t) выставляет позу на время t и рисует кадр.
import { Application, Texture } from 'pixi.js';
import { PixiFactory } from 'pixi-dragonbones-runtime';
import { buildAtlas, buildSkeleton } from './build.js';
import { apply, solve } from './pose.js';
import { poseAt, DUR, camAt } from './timeline.js';
import { bgSvg } from './bg.js';

window.SCENE = { duration: DUR, fps: 30, width: 1080, height: 1920 };
window.READY = (async () => {
  document.getElementById('bg').innerHTML = bgSvg();
  const app = new Application();
  await app.init({ width: 1080, height: 1920, backgroundAlpha: 0, antialias: true, preserveDrawingBuffer: true, autoStart: false, resolution: 1 });
  app.ticker.stop(); document.getElementById('stage').appendChild(app.canvas);
  const { canvas, atlas } = await buildAtlas();
  const factory = PixiFactory.factory;
  factory.parseDragonBonesData(buildSkeleton());
  factory.parseTextureAtlasData(atlas, Texture.from(canvas));
  const disp = factory.buildArmatureDisplay('dias'); app.stage.addChild(disp);
  disp.animation.stop();
  const arm = disp.armature;
  window.renderFrame = (t) => {
    const P = poseAt(t);
    const { ang } = solve(P);
    apply(arm, ang);
    arm.getSlot('eye').displayIndex = P.blink ? 1 : 0;
    arm.getSlot('handF').displayIndex = P.armF.disp ?? 0;
    arm.getSlot('handB').displayIndex = P.armB.disp ?? 0;
    disp.x = P.x; disp.y = P.y; disp.scale.set(P.face, 1); disp.rotation = 0;
    const c = camAt(t); app.stage.scale.set(c.z); app.stage.position.set(540 - c.cx * c.z, 960 - c.cy * c.z);
    document.getElementById('bg').setAttribute('viewBox', `${c.cx - 540 / c.z} ${c.cy - 960 / c.z} ${1080 / c.z} ${1920 / c.z}`);
    app.renderer.render(app.stage);
    if (window.HIDE) for (const n of window.HIDE) arm.getSlot(n).displayIndex = -1, app.renderer.render(app.stage);
    if (window.onFrame) window.onFrame(t, P);
  };
  window.renderFrame(0);
})();
