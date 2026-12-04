// Today's anniversaries, from the calendar data the layout publishes. The
// body class and data attribute are what the stylesheet reads.
(function () {
    'use strict';

    // Calendar: real anniversaries of real events
    // -----------------------------------------------------------------------
    (function checkCalendar() {
        const calendar = window.__calendar;
        if (!Array.isArray(calendar) || calendar.length === 0) {
            return;
        }

        const now = new Date();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const todayMonth = monthNames[now.getMonth()];
        const todayDay = String(now.getDate());

        const matches = calendar.filter(function (entry) {
            return entry.month === todayMonth && String(entry.day) === todayDay;
        });

        if (matches.length === 0) {
            return;
        }

        document.body.classList.add('is-anniversary');
        document.body.dataset.anniversaryPage = matches[0].page || '';
    })();
})();
