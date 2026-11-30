/*
 * Reusable bullet / projectile helper
 * Extracted from the two-bullet shooting pattern in t2a10-Bullet-Innes.html.
 *
 * Example:
 *   const stopShot = T2Bullets.fire({
 *     bullet: "bullet01",
 *     shooter: "player",
 *     target: "target",
 *     speed: 8,
 *     interval: 20,
 *     onHit: () => { score += 1; }
 *   });
 *
 * The bullet element is moved from the shooter's position toward the right.
 * Calling the returned function stops the shot and hides the bullet.
 */
(function (global) {
  "use strict";

  function getElement(elementOrId) {
    return typeof elementOrId === "string"
      ? document.getElementById(elementOrId)
      : elementOrId;
  }

  function overlaps(first, second) {
    const a = first.getBoundingClientRect();
    const b = second.getBoundingClientRect();
    return a.right >= b.left && a.left <= b.right &&
      a.bottom >= b.top && a.top <= b.bottom;
  }

  function fire(options) {
    const settings = options || {};
    const bullet = getElement(settings.bullet);
    const shooter = getElement(settings.shooter);
    const target = settings.target ? getElement(settings.target) : null;

    if (!bullet || !shooter) {
      throw new Error("T2Bullets: bullet and shooter elements are required.");
    }

    const speed = Number(settings.speed) || 10;
    const interval = Number(settings.interval) || 20;
    const startOffsetX = Number(settings.offsetX) || 0;
    const startOffsetY = Number(settings.offsetY) || 0;

    bullet.style.left = (shooter.offsetLeft + startOffsetX) + "px";
    bullet.style.top = (shooter.offsetTop + startOffsetY) + "px";
    bullet.style.display = "";

    let timer = setInterval(function () {
      bullet.style.left = ((parseFloat(bullet.style.left) || 0) + speed) + "px";

      if (target && overlaps(bullet, target)) {
        stop();
        if (typeof settings.onHit === "function") settings.onHit(bullet, target);
        return;
      }

      const limit = settings.maxX || document.documentElement.clientWidth;
      if (bullet.getBoundingClientRect().left > limit) {
        stop();
        if (typeof settings.onMiss === "function") settings.onMiss(bullet);
      }
    }, interval);

    function stop() {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
      bullet.style.display = "none";
    }

    return stop;
  }

  global.T2Bullets = { fire };
})(window);
