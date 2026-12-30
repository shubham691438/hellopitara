// Reads one hand from the camera. The picture never leaves the phone: the reader itself is downloaded and runs here.
window.HAND = (() => {
const LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21', MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const SIGNS = { palm: [1, 1, 1, 1], fox: [1, 0, 0, 1], blade: [1, 1, 0, 0], stone: [0, 0, 0, 0] };
const LINKS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
// A finger is up when its tip is clearly further from the wrist than its middle joint. In between counts as unsure.
const read = (p, w = 1, h = 1) => {
  const d = (a, b) => Math.hypot((p[a].x - p[b].x) * w, (p[a].y - p[b].y) * h);
  const up = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([t, m]) => { const k = d(t, 0) / d(m, 0); return k > 1.14 ? 1 : k < 1.06 ? 0 : -1; });
  if (up[0] === 1 && up[3] === 1 && up[1] !== 1 && up[2] !== 1) return 'fox'; // pinched fingers point at the camera, so unsure is fine
  return Object.keys(SIGNS).find(s => SIGNS[s].every((v, i) => v === up[i])) || null;
};
let reader, stream, raf = 0, video;
const load = async tell => {
  if (reader) return;
  const [{ HandLandmarker, FilesetResolver }, buf] = await Promise.all([import(LIB + '/vision_bundle.mjs'), (async () => {
    const r = await fetch(MODEL); if (!r.ok) throw new Error('model'); const all = +r.headers.get('content-length') || 7819105, parts = []; let got = 0;
    for (const s = r.body.getReader(); ;) { const { done, value } = await s.read(); if (done) break; parts.push(value); got += value.length; tell?.(Math.min(1, got / all)); }
    return new Uint8Array(await new Blob(parts).arrayBuffer());
  })()]);
  const files = await FilesetResolver.forVisionTasks(LIB + '/wasm'), make = delegate => HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: buf.slice(), delegate }, runningMode: 'VIDEO', numHands: 1 });
  reader = await make('GPU').catch(() => make('CPU'));
};
const camera = async v => {
  video = v; stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
  v.srcObject = stream; await v.play();
};
const watch = see => {
  let seen = -1, last = 0; cancelAnimationFrame(raf);
  const f = t => {
    raf = requestAnimationFrame(f); if (video.readyState < 2 || video.currentTime === seen || t - last < 40) return;
    const gap = Math.min(200, last ? t - last : 40); seen = video.currentTime; last = t;
    let r; try { r = reader.detectForVideo(video, t); } catch { return; }
    const p = r.landmarks[0]; see(p ? read(p, video.videoWidth, video.videoHeight) : null, p, gap);
  }; raf = requestAnimationFrame(f);
};
const stop = () => { cancelAnimationFrame(raf); stream?.getTracks().forEach(t => t.stop()); stream = null; };
return { SIGNS, LINKS, read, load, camera, watch, stop };
})();
