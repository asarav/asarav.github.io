// The Konami code raises a brief rain surge. Kept out of site-motion.js so
// the easter egg can be read (and removed) on its own.
(function () {
    'use strict';

    // Easter egg: Konami code triggers a brief rain surge
    // -----------------------------------------------------------------------
    const konami = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];
    let konamiIndex = 0;

    window.addEventListener('keydown', function (event) {
        if (event.keyCode === konami[konamiIndex]) {
            konamiIndex += 1;

            if (konamiIndex === konami.length) {
                konamiIndex = 0;

                if (typeof window.__boostRain === 'function') {
                    window.__boostRain(4500);
                }

                document.body.classList.add('is-boosted');

                window.setTimeout(function () {
                    document.body.classList.remove('is-boosted');
                }, 4500);
            }
        } else {
            konamiIndex = 0;
        }
    });
})();
