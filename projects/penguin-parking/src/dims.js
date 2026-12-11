// Pure data shared by the 3D car builder and the layout/overlap tests (no three.js here).
export const BEV = 0.1;
// profile: [u forward, v up], ordered rear-bottom -> over the roof -> front-bottom (clockwise)
// ws = windshield segment [roof-front index, hood index]; rw = rear window [rear-top index, roof-rear index]
export const TYPES = {
  hatch: {
    L: 3.7, W: 1.74, prof: [[-1.8, .32], [-1.8, .92], [-1.58, 1.4], [.28, 1.47], [1.0, .98], [1.8, .84], [1.8, .32]],
    rw: [1, 2], roof: [2, 3], ws: [3, 4], hood: [4, 5], side: [[-1.48, .98], [-1.33, 1.34], [.24, 1.39], [.86, 1.0]],
    eyeR: .2, eyeX: .5, eyeY: .62, wheelR: .32, axles: [-1.18, 1.18], round: .2,
  },
  suv: {
    L: 4.7, W: 2.0, prof: [[-2.3, .42], [-2.3, 1.15], [-2.2, 1.86], [.85, 1.9], [1.5, 1.22], [2.3, 1.1], [2.3, .42]],
    rw: [1, 2], roof: [2, 3], ws: [3, 4], hood: [4, 5], side: [[-2.05, 1.22], [-2.0, 1.76], [.8, 1.8], [1.38, 1.24]],
    eyeR: .26, eyeX: .6, eyeY: .86, wheelR: .42, axles: [-1.5, 1.5], round: .22,
  },
  sedan: {
    L: 4.5, W: 1.8, prof: [[-2.2, .32], [-2.2, .86], [-1.85, .96], [-1.15, 1.43], [.55, 1.46], [1.3, .97], [2.2, .82], [2.2, .32]],
    rw: [2, 3], roof: [3, 4], ws: [4, 5], hood: [5, 6], trunk: [1, 2], side: [[-1.25, .99], [-1.02, 1.36], [.5, 1.39], [1.18, 1.0]],
    eyeR: .19, eyeX: .58, eyeY: .62, wheelR: .32, axles: [-1.4, 1.42], round: .2,
  },
  van: {
    L: 4.8, W: 1.95, prof: [[-2.35, .38], [-2.35, 1.98], [1.35, 2.03], [2.15, 1.18], [2.35, 1.04], [2.35, .38]],
    rw: null, roof: [1, 2], ws: [2, 3], hood: [3, 4], side: [[-.3, 1.24], [-.3, 1.86], [1.28, 1.92], [1.98, 1.24]],
    eyeR: .22, eyeX: .6, eyeY: .78, wheelR: .36, axles: [-1.55, 1.5], round: .25,
  },
};

// footprint for overlap tests: half length / half width incl. bevel, bumpers and folded mirrors
export const footprint = (typeName) => { const T = TYPES[typeName]; return { hl: T.L / 2 + BEV + .04, hw: T.W / 2 + .03 }; };
