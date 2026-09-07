// Real hotel photography (Unsplash CDN) — replaces generic placeholders.
const u = (id, w = 1200, h = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

// Hero background clip — aerial drone shot of a red-tile-roofed resort villa on a
// turquoise coastline, palm trees framing the property: reads clearly as a hotel
// exterior rather than a generic beach. 960x540 rather than full HD: it sits at 55%
// opacity under two gradients, so the extra detail of the 1080p cut buys nothing.
// `heroExterior` is its poster, so the hero paints immediately and the video
// cross-fades in once buffered.
export const heroVideo =
  "https://videos.pexels.com/video-files/2169879/2169879-sd_960_540_30fps.mp4";

export const img = {
  heroExterior: u("1566073771259-6a8506099945", 2000, 1200),
  lobby: u("1445019980597-93fa8acb246c", 1400, 1000),
  poolResort: u("1582719478250-c89cae4dc85b", 1400, 1000),
  poolAerial: u("1595576508898-0ad5c879a061", 1400, 900),
  dining: u("1414235077428-338989a2e8c0", 1400, 900),
  restaurant: u("1578683010236-d716f9a3f461", 1200, 900),
  bathroom: u("1520250497591-112f2f40a3f4", 1200, 900),
  resortNight: u("1551882547-ff40c63fe5fa", 1600, 1000),
};

export const roomImages = {
  r1: u("1590490360182-c33d57733427", 1200, 900),
  r2: u("1618773928121-c32242e63f39", 1200, 900),
  r3: u("1571003123894-1f0594d2b5d9", 1200, 900),
  r4: u("1611892440504-42a792e24d32", 1200, 900),
  r5: u("1631049307264-da0ec9d70304", 1200, 900),
  r6: u("1540555700478-4be289fbecef", 1200, 900),
};

export const teamPhotos = [
  u("1494790108377-be9c29b29330", 600, 750),
  u("1507003211169-0a1dd7228f2d", 600, 750),
  u("1560250097-0b93528c311a", 600, 750),
];

export const galleryPhotos = [
  u("1566073771259-6a8506099945", 700, 700),
  u("1571003123894-1f0594d2b5d9", 700, 700),
  u("1582719478250-c89cae4dc85b", 700, 700),
  u("1414235077428-338989a2e8c0", 700, 700),
  u("1445019980597-93fa8acb246c", 700, 700),
  u("1520250497591-112f2f40a3f4", 700, 700),
  u("1618773928121-c32242e63f39", 700, 700),
  u("1595576508898-0ad5c879a061", 700, 700),
];
