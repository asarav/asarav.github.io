// Shared numeric helpers for the fractal fields. The canvas scripts each
// carried their own copy of these; the fields themselves (buildRamp with its
// tone, valueNoise, paintRow) differ per canvas and stay with the canvas that
// paints them, because merging them would change the pixels they paint.
(function () {
    'use strict';

    function clamp01(value) {
        return Math.min(1, Math.max(0, value));
    }

    function smoothstep(edge0, edge1, x) {
        const k = clamp01((x - edge0) / (edge1 - edge0));

        return k * k * (3 - 2 * k);
    }

    window.FractalRuntime = {
        clamp01: clamp01,
        smoothstep: smoothstep
    };
})();
