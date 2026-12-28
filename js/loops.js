// Silent animations on the project pages: they play while on screen, and a click pauses them. With reduced motion they stay still, with controls.
export function loops(root) {
  const all = [...root.querySelectorAll('video.loop')]; if (!all.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const eye = new IntersectionObserver(seen => { for (const { target: v, isIntersecting: on } of seen) if (!v.isConnected) eye.unobserve(v); else if (on && !v.dataset.held) v.play().catch(() => { v.controls = true; }); else v.pause(); }, { threshold: .3 });
  for (const v of all) {
    v.muted = true; v.controls = false; v.tabIndex = 0; v.title = 'Click to pause or play'; eye.observe(v);
    const flip = () => { if (v.paused) { delete v.dataset.held; v.play(); } else { v.dataset.held = 1; v.pause(); } };
    v.addEventListener('click', flip); v.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
  }
}
