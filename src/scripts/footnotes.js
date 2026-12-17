(function () {
    'use strict';

    const narrow = window.matchMedia('(max-width: 600px)');
    const buttons = Array.from(document.querySelectorAll('.footnote'));

    if (!buttons.length) {
        return;
    }

    function noteFor(button) {
        const next = button.nextElementSibling;

        return next && next.classList.contains('footnote-note') ? next : null;
    }

    function close(button) {
        const note = noteFor(button);

        button.setAttribute('aria-expanded', 'false');
        if (note) {
            note.hidden = true;
        }
    }

    function closeAll(except) {
        buttons.forEach(function (button) {
            if (button !== except) {
                close(button);
            }
        });
    }

    document.addEventListener('click', function (event) {
        const target = event.target;

        if (!target || !target.closest) {
            return;
        }

        const button = target.closest('.footnote');

        if (!button) {
            if (narrow.matches) {
                closeAll(null);
            }
            return;
        }

        if (!narrow.matches) {
            return;
        }

        event.preventDefault();
        const wasOpen = button.getAttribute('aria-expanded') === 'true';
        const note = noteFor(button);

        closeAll(button);
        button.setAttribute('aria-expanded', wasOpen ? 'false' : 'true');

        if (note) {
            note.hidden = wasOpen;
        }
    });

    function onModeChange() {
        if (!narrow.matches) {
            closeAll(null);
        }
    }

    if (narrow.addEventListener) {
        narrow.addEventListener('change', onModeChange);
    } else if (narrow.addListener) {
        narrow.addListener(onModeChange);
    }
})();
