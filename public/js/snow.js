(() => {
  const END = new Date(2027, 0, 6);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (Date.now() >= END.getTime() || document.getElementById("snow")) return;

  const canvas = document.createElement("canvas");
  canvas.id = "snow";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998";
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const lightScheme = window.matchMedia("(prefers-color-scheme: light)");
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const spriteCtx = sprite.getContext("2d");
  const paintSprite = () => {
    const color = lightScheme.matches ? "140,175,222" : "240,246,255";
    const gradient = spriteCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, `rgba(${color},1)`);
    gradient.addColorStop(0.5, `rgba(${color},0.85)`);
    gradient.addColorStop(1, `rgba(${color},0)`);
    spriteCtx.clearRect(0, 0, 32, 32);
    spriteCtx.fillStyle = gradient;
    spriteCtx.fillRect(0, 0, 32, 32);
  };

  let width = 0;
  let height = 0;
  let flakes = [];
  let frame = 0;
  let last = 0;

  const createFlake = () => {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 2 + depth * 3,
      speed: 14 + depth * 22,
      sway: 6 + Math.random() * 12,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + depth * 0.45,
    };
  };

  const resize = () => {
    const oldWidth = width;
    const oldHeight = height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    for (const flake of flakes) {
      flake.x *= width / (oldWidth || width);
      flake.y *= height / (oldHeight || height);
    }
    const count = Math.round(Math.min(45, Math.max(14, width / 32)));
    flakes.length = Math.min(flakes.length, count);
    while (flakes.length < count) flakes.push(createFlake());
  };

  const draw = (now) => {
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      flake.y += flake.speed * delta;
      flake.phase += delta * 0.6;
      if (flake.y > height + 10) {
        flake.y = -10;
        flake.x = Math.random() * width;
      }
      const x = flake.x + Math.sin(flake.phase) * flake.sway;
      ctx.globalAlpha = flake.alpha;
      ctx.drawImage(
        sprite,
        x - flake.radius,
        flake.y - flake.radius,
        flake.radius * 2,
        flake.radius * 2,
      );
    }
    frame = requestAnimationFrame(draw);
  };

  const update = () => {
    cancelAnimationFrame(frame);
    if (reducedMotion.matches || Date.now() >= END.getTime()) {
      canvas.remove();
      return;
    }
    if (document.hidden) return;
    if (!canvas.isConnected) document.body.appendChild(canvas);
    last = performance.now();
    frame = requestAnimationFrame(draw);
  };

  paintSprite();
  resize();
  update();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", update);
  reducedMotion.addEventListener("change", update);
  lightScheme.addEventListener("change", paintSprite);
})();
