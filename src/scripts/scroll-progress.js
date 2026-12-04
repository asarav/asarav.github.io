// The thin scroll progress bar in the head of the page. It keeps its own
// media query so it does not need the motion script's state.
(function () {
    'use strict';

    // Scroll progress bar
    // -----------------------------------------------------------------------
    const progressBar = document.querySelector('.scroll-progress');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (progressBar && !reducedMotion.matches) {
        let progressFrame = 0;

        function updateProgress() {
            progressFrame = 0;

            const doc = document.documentElement;
            const scrollable = doc.scrollHeight - window.innerHeight;

            if (scrollable <= 0) {
                progressBar.style.transform = 'scaleX(0)';
                return;
            }

            const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
            progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
        }

        function requestProgress() {
            if (progressFrame) {
                return;
            }

            progressFrame = window.requestAnimationFrame(updateProgress);
        }

        window.addEventListener('scroll', requestProgress, { passive: true });
        window.addEventListener('resize', requestProgress, { passive: true });

        updateProgress();
    }
})();
