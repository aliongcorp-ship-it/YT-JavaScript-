// Chapter 5 (placeholder until the scenes are written).
export function c5(K, ST) {
  function draw(t) {
    ST.begin();
    ST.zone(['hook', 'cause', 'easy', 'load', 'final', 'sum'][5 - 1]);
    K.draw3d(ST.root, ST.cam(K.rig([[0, { look: [0, 1.6, 0.3], yaw: 0, pitch: 9, dist: 14, fov: 30 }]])(t)), ST.fx(t));
  }
  function over(t) {}
  return { draw, over };
}
