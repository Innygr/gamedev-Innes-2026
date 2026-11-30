/*
 * WASD / keyboard movement helpers
 * Extracted and generalized from t2a09-WASD-Innes.html.
 *
 * Example:
 *   T2WASD.bind({
 *     element: "player",
 *     step: 10,
 *     keys: { d: [10, 0], a: [-10, 0], w: [0, -10], s: [0, 10] },
 *     onMove: checkCollisions
 *   });
 *
 * The element should be positioned (for example, position:absolute)
 * and have numeric left/top CSS values.
 */
(function (global) {
  "use strict";

  function getElement(elementOrId) {
    return typeof elementOrId === "string"
      ? document.getElementById(elementOrId)
      : elementOrId;
  }

  function move(elementOrId, dx, dy) {
    const element = getElement(elementOrId);
    if (!element) return false;

    const left = parseFloat(element.style.left) || 0;
    const top = parseFloat(element.style.top) || 0;
    element.style.left = (left + dx) + "px";
    element.style.top = (top + dy) + "px";
    return true;
  }

  function bind(options) {
    const settings = options || {};
    const element = getElement(settings.element);
    if (!element) throw new Error("T2WASD: player element was not found.");

    const step = Number(settings.step) || 10;
    const keys = settings.keys || {
      d: [step, 0],
      a: [-step, 0],
      w: [0, -step],
      s: [0, step]
    };

    function handleKeydown(event) {
      const direction = keys[event.key.toLowerCase()];
      if (!direction) return;

      if (settings.preventDefault !== false) event.preventDefault();
      move(element, direction[0], direction[1]);

      if (typeof settings.onMove === "function") {
        settings.onMove(event, element);
      }
    }

    document.addEventListener("keydown", handleKeydown);
    return function unbind() {
      document.removeEventListener("keydown", handleKeydown);
    };
  }

  // Axis-aligned rectangle collision check, based on myHitOther().
  function hit(first, second) {
    const a = getElement(first);
    const b = getElement(second);
    if (!a || !b) return false;

    const ar = a.getBoundingClientRect();
    const br = b.getBoundingClientRect();
    return ar.right >= br.left && ar.left <= br.right &&
      ar.bottom >= br.top && ar.top <= br.bottom;
  }

  global.T2WASD = { move, bind, hit };
})(window);
