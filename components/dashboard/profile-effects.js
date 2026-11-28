// Portrait coordinates, atlas tiles, and cycles from the desktop CanvasAvatarEffect.
const motifs = { planet: 1, butterfly: 12, crown: 16, glint: 26 };
const durations = { orbit: 5, butterflies: 6, crown: 5 };
const effects = new WeakMap();
const visible = new Set();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const atlas = new Image();
let timer;

function paint(canvas, seconds) {
  const { context, effect } = effects.get(canvas);
  const phase = motion.matches ? .22 : (seconds / durations[effect]) % 1;
  const turn = phase * 2 * Math.PI;
  const sway = Math.sin(turn);
  const draw = (motif, x, y, width, tilt, opacity = 1, flap = 1) => {
    const tile = motifs[motif];
    const height = width * .75;
    width *= flap;
    context.save();
    context.translate(x + 8, y + 8);
    context.rotate(tilt * Math.PI / 180);
    context.globalAlpha = opacity;
    context.drawImage(atlas, tile % 8 * 128, Math.floor(tile / 8) * 96, 128, 96,
      -width / 2, -height / 2, width, height);
    context.restore();
  };
  context.clearRect(0, 0, 80, 80);
  switch (effect) {
    case 'orbit': {
      const angle = turn - 55 * Math.PI / 180;
      draw('planet', 32 + 26 * Math.sin(angle), 32 - 26 * Math.cos(angle), 32, -12);
      draw('glint', 32 - 28 * Math.sin(angle), 32 + 28 * Math.cos(angle), 15, 0, .9);
      break;
    }
    case 'butterflies': {
      const flap = .72 + .28 * Math.cos(3 * turn);
      draw('butterfly', 14 - 5 * sway, 16 + 9 * sway, 30, -28 + 24 * sway, 1, flap);
      draw('butterfly', 51 - 5 * sway, 48 + 8 * sway, 24, 24 - 24 * sway, 1, flap);
      break;
    }
    case 'crown':
      draw('crown', 32 + 10 * sway, 7 + 2 * sway * sway, 31, 22 * sway);
      draw('glint', 49 + 6 * sway, 14 + 5 * sway, 13 - 4 * sway, 0, .9);
      break;
  }
}

function paintVisible() {
  const seconds = performance.now() / 1000;
  visible.forEach(canvas => paint(canvas, seconds));
}

function updateClock() {
  const canPaint = atlas.naturalWidth && !document.hidden && visible.size;
  if (canPaint) paintVisible();
  if (canPaint && !motion.matches && observer) {
    timer ??= setInterval(paintVisible, 100);
  } else {
    clearInterval(timer);
    timer = undefined;
  }
}

const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting && effects.has(target)) visible.add(target);
    else visible.delete(target);
  }
  updateClock();
}) : null;
atlas.addEventListener('load', updateClock);
motion.addEventListener('change', updateClock);
document.addEventListener('visibilitychange', updateClock);

export function addAvatarEffect(avatar, effect) {
  const canvas = document.createElement('canvas');
  canvas.className = 'preview-profile-effect';
  canvas.width = canvas.height = 160;
  const context = canvas.getContext('2d');
  if (!context) return;
  context.scale(2, 2);
  effects.set(canvas, { context, effect });
  avatar.append(canvas);
  if (!atlas.hasAttribute('src')) atlas.src = new URL('./profile-assets/effect-motifs.png', import.meta.url).href;
  if (observer) observer.observe(canvas);
  else {
    visible.add(canvas);
    updateClock();
  }
}

export function removeAvatarEffect(canvas) {
  observer?.unobserve(canvas);
  effects.delete(canvas);
  if (visible.delete(canvas) && visible.size === 0) updateClock();
}
