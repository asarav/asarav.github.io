(function () {
    'use strict';

    const shell = document.querySelector('.consumption-body');
    const chronology = document.querySelector('[data-chronology]');
    // One list: the wide row and the stacked phone card are the same markup,
    // laid out by CSS, so nothing is rendered (or observed) twice.
    const list = document.querySelector('.consumption-list');
    const countEl = list ? list.querySelector(':scope > .row.item.title span') : null;
    const hero = document.querySelector('.page-top');

    if (!shell || !chronology || !list) {
        return;
    }

    const navEl = document.getElementById('navbar');
    let navHeight = (navEl && navEl.offsetHeight) || 64;

    // The nav height includes the iOS safe-area inset, which changes when the
    // device rotates. Keep the sticky-threshold in sync.
    window.addEventListener('resize', function () {
        navHeight = (navEl && navEl.offsetHeight) || 64;
    });

    const dateEl = chronology.querySelector('[data-chronology-date]');
    const metaEl = chronology.querySelector('[data-chronology-meta]');

    const items = Array.from(list.querySelectorAll(':scope > .item.info'));
    const totalItems = items.length;
    const loadSentinel = shell.querySelector('[data-consumption-sentinel]');

    const BATCH_SIZE = 100;
    const LOAD_AHEAD_PX = 1800;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Phones filter by year instead of jumping through the whole list. The
    // coarse-pointer clause also covers a phone turned sideways, where the
    // viewport is wider than 768px.
    const phoneQuery = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)');
    const canObserve = typeof IntersectionObserver !== 'undefined';

    let currentItems = items.slice();
    let batchCount = 0;
    let scrollTicking = false;
    let allBatchesRendered = totalItems === 0;
    let batchObserver = null;
    let filterYear = null;

    function formatDate(value) {
        const parsed = new Date(value || '');

        if (isNaN(parsed.getTime())) {
            return (value || '—').toUpperCase();
        }

        const day = String(parsed.getDate()).padStart(2, '0');
        const month = parsed
            .toLocaleString('en-US', { month: 'short' })
            .toUpperCase();
        const year = parsed.getFullYear();

        return day + ' ' + month + ' ' + year;
    }

    function formatType(value) {
        if (!value) {
            return '';
        }

        return value.charAt(0).toUpperCase() + value.slice(1);
    }

    // The card already renders its date, title and type; read them back instead
    // of repeating them in data attributes on all 1,596 cards, which cost
    // ~26 KB of gzip on the page.
    const STRUCTURAL_CLASSES = [
        'item', 'info',
        'hidden', 'visible', 'is-revealed', 'will-reveal', 'is-jump-target'
    ];

    function itemType(item) {
        for (var i = 0; i < item.classList.length; i++) {
            if (STRUCTURAL_CLASSES.indexOf(item.classList[i]) === -1) {
                return item.classList[i];
            }
        }

        return '';
    }

    function itemTitle(item) {
        var link = item.querySelector('.header a');

        return link ? link.textContent.trim() : '';
    }

    function itemDate(item) {
        var cell = item.querySelector('.date');

        return cell ? cell.textContent.trim() : '';
    }

    function itemYear(item) {
        var match = itemDate(item).match(/(\d{4})/);

        return match ? match[1] : null;
    }

    function setChronology(item) {
        if (!item || !dateEl || !metaEl) {
            return;
        }

        const date = itemDate(item);
        const title = itemTitle(item);
        const type = formatType(itemType(item));
        const accent = window
            .getComputedStyle(item)
            .getPropertyValue('--type-color')
            .trim();

        dateEl.textContent = formatDate(date);

        metaEl.textContent = '';

        if (type && title) {
            const typeEl = document.createElement('span');

            typeEl.className = 'consumption-chronology__type';
            typeEl.textContent = type + ' · ';
            metaEl.appendChild(typeEl);
        }

        if (title) {
            metaEl.appendChild(document.createTextNode(title));
        }

        if (accent) {
            chronology.style.setProperty('--chronology-accent', accent);
        }
    }

    const activeItems = new Set();
    const parallaxItems = new Set();
    let parallaxDisabled = false;

    function findClosestToCenter(candidates) {
        const center = window.innerHeight / 2;
        let best = null;
        let bestDistance = Infinity;

        candidates.forEach(function (item) {
            if (item.classList && item.classList.contains('hidden')) {
                return;
            }

            const rect = item.getBoundingClientRect();

            if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
                return;
            }

            const distance = Math.abs(
                rect.top + rect.height / 2 - center
            );

            if (distance < bestDistance) {
                best = item;
                bestDistance = distance;
            }
        });

        return best;
    }

    function updateActiveItem() {
        if (activeItems.size === 0) {
            return;
        }

        const best = findClosestToCenter(Array.from(activeItems));

        if (best) {
            setChronology(best);
        }
    }

    const activeObserver = canObserve
        ? new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    activeItems.add(entry.target);
                } else {
                    activeItems.delete(entry.target);
                }
            });

            updateActiveItem();
        }, {
            rootMargin: '-42% 0px -42% 0px',
            threshold: 0
        })
        : null;

    const parallaxObserver = canObserve
        ? new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    parallaxItems.add(entry.target);
                } else {
                    if (
                        !reducedMotion.matches &&
                        !document.documentElement.classList.contains('fast-scroll')
                    ) {
                        updateItemParallax(entry.target);
                    } else {
                        entry.target.style.removeProperty('--section-opacity');
                    }

                    parallaxItems.delete(entry.target);
                }
            });

            updateConsumptionParallax();
        }, {
            rootMargin: '100% 0px',
            threshold: 0
        })
        : null;

    function updateItemParallax(item) {
        const height = window.innerHeight || 1;
        const rect = item.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const half = height / 2;
        const span = half + rect.height * 0.5;
        const distance = Math.abs(center - half);
        const deadZone = span * 0.2;
        const fadeRange = span - deadZone;
        const edge = fadeRange > 0
            ? Math.min(1, Math.max(0, (distance - deadZone) / fadeRange))
            : 0;

        item.style.setProperty(
            '--section-opacity',
            (1 - edge * 0.4).toFixed(3)
        );
    }

    function updateConsumptionParallax() {
        if (parallaxDisabled) {
            return;
        }

        if (document.documentElement.classList.contains('fast-scroll')) {
            parallaxItems.forEach(function (item) {
                item.style.removeProperty('--section-opacity');
            });
            parallaxItems.clear();
            parallaxDisabled = true;

            if (parallaxObserver) {
                parallaxObserver.disconnect();
            }

            return;
        }

        if (reducedMotion.matches) {
            parallaxItems.forEach(function (item) {
                item.style.removeProperty('--section-opacity');
            });

            return;
        }

        parallaxItems.forEach(updateItemParallax);
    }

    if (reducedMotion.addEventListener) {
        reducedMotion.addEventListener('change', updateConsumptionParallax);
    }

    function updateActiveFallback() {
        const best = findClosestToCenter(currentItems);

        if (best) {
            setChronology(best);
        }
    }

    const revealObserver = canObserve && !reducedMotion.matches
        ? new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add('is-revealed');
                revealObserver.unobserve(entry.target);
            });
        }, {
            rootMargin: '0px 0px 12% 0px',
            threshold: 0.05
        })
        : null;

    function prepareReveal(item) {
        if (
            !revealObserver ||
            document.documentElement.classList.contains('fast-scroll') ||
            item.classList.contains('will-reveal')
        ) {
            return;
        }

        if (item.getBoundingClientRect().top < window.innerHeight * 0.94) {
            return;
        }

        item.classList.add('will-reveal');
        revealObserver.observe(item);
    }

    function observeItem(item) {
        if (!item) {
            return;
        }

        if (activeObserver) {
            activeObserver.observe(item);
        }

        if (
            parallaxObserver &&
            !parallaxDisabled &&
            !document.documentElement.classList.contains('fast-scroll')
        ) {
            parallaxObserver.observe(item);
        }

        prepareReveal(item);
    }

    function revealItem(item) {
        if (!item) {
            return;
        }

        item.classList.add('visible');
        item.classList.remove('hidden');

        observeItem(item);
    }

    function renderNextBatch() {
        if (allBatchesRendered) {
            return;
        }

        const start = batchCount * BATCH_SIZE;
        const end = Math.min(start + BATCH_SIZE, currentItems.length);

        for (let i = start; i < end; i++) {
            revealItem(currentItems[i]);
        }

        batchCount++;

        if (end >= currentItems.length) {
            allBatchesRendered = true;
        }

        updateProgress();

        if (batchObserver && loadSentinel) {
            batchObserver.unobserve(loadSentinel);
            if (!allBatchesRendered) {
                batchObserver.observe(loadSentinel);
            }
        }
    }

    function updateProgress() {
        const rect = shell.getBoundingClientRect();
        const travel = Math.max(rect.height - window.innerHeight, 1);
        const progress = Math.min(
            1,
            Math.max(0, -rect.top / travel)
        );

        chronology.style.setProperty(
            '--chronology-progress',
            progress.toFixed(4)
        );
    }

    function updateChronologyVisibility() {
        // Keep the rail out of the way until the hero has actually left the
        // screen, so the top of the page reads as a single uninterrupted view.
        const visible = hero
            ? hero.getBoundingClientRect().bottom <= navHeight + 4
            : window.scrollY > navHeight;

        chronology.setAttribute(
            'data-visible',
            visible ? 'true' : 'false'
        );
    }

    function onScrollFrame() {
        scrollTicking = false;

        updateProgress();
        updateChronologyVisibility();
        updateConsumptionParallax();

        if (!activeObserver) {
            updateActiveFallback();
        }

        if (!allBatchesRendered) {
            const scrollPosition = window.innerHeight + window.scrollY;

            if (scrollPosition >= document.body.offsetHeight - LOAD_AHEAD_PX) {
                renderNextBatch();
            }
        }
    }

    function requestScrollFrame() {
        if (scrollTicking) {
            return;
        }

        scrollTicking = true;
        window.requestAnimationFrame(onScrollFrame);
    }

    // Keep the initial payload light, as before.
    for (let i = BATCH_SIZE; i < totalItems; i++) {
        items[i].classList.add('hidden');
    }

    if (currentItems[0]) {
        setChronology(currentItems[0]);
    }

    renderNextBatch();

    if (canObserve && loadSentinel && !allBatchesRendered) {
        batchObserver = new IntersectionObserver(function (entries) {
            if (entries.some(function (entry) {
                return entry.isIntersecting;
            })) {
                renderNextBatch();
            }
        }, {
            rootMargin: LOAD_AHEAD_PX + 'px 0px'
        });
        batchObserver.observe(loadSentinel);
    }

    updateProgress();
    updateChronologyVisibility();

    // Year control: desktop jumps to the first entry of the chosen year;
    // phones filter the list so thousands of cards are never shown at once.
    (function setupYearJump() {
        const yearSelect = chronology.querySelector('[data-year-jump]');

        if (!yearSelect || !items.length) {
            return;
        }

        const years = Array.from(new Set(items.map(itemYear).filter(Boolean))).sort(function (a, b) {
            return b - a;
        });

        function updateCount(year) {
            if (!countEl) {
                return;
            }

            if (!year) {
                countEl.textContent = 'Chronology · ' + totalItems + ' entries';
                return;
            }

            const count = currentItems.length;
            countEl.textContent =
                'Chronology · ' + year + ' · ' + count +
                (count === 1 ? ' entry' : ' entries');
        }

        function scrollToListStart() {
            chronology.setAttribute('data-visible', 'true');

            const railHeight = chronology.offsetHeight || 62;
            const top = Math.max(
                0,
                list.getBoundingClientRect().top +
                    window.scrollY -
                    navHeight -
                    railHeight -
                    8
            );

            // Bypass the page's smooth scroll for this reset.
            const root = document.documentElement;
            const previous = root.style.scrollBehavior;
            root.style.scrollBehavior = 'auto';
            window.scrollTo(0, top);
            root.style.scrollBehavior = previous;
            requestScrollFrame();
        }

        function applyFilter(year, shouldScroll) {
            filterYear = year || null;
            currentItems = filterYear
                ? items.filter(function (item) {
                    return itemYear(item) === filterYear;
                })
                : items.slice();

            if (activeObserver) {
                activeObserver.disconnect();
            }
            if (parallaxObserver) {
                parallaxObserver.disconnect();
            }
            if (revealObserver) {
                revealObserver.disconnect();
            }
            if (batchObserver) {
                batchObserver.disconnect();
            }

            activeItems.clear();
            parallaxItems.clear();

            items.forEach(function (item) {
                item.classList.remove('visible', 'will-reveal', 'is-revealed', 'is-jump-target');
                item.classList.add('hidden');
                item.style.removeProperty('--section-opacity');
            });

            batchCount = 0;
            allBatchesRendered = currentItems.length === 0;

            renderNextBatch();
            updateCount(filterYear);

            if (currentItems[0]) {
                setChronology(currentItems[0]);
            } else if (dateEl && metaEl) {
                dateEl.textContent = '—';
                metaEl.textContent = '';
                chronology.style.removeProperty('--chronology-accent');
            }

            updateProgress();

            if (shouldScroll) {
                scrollToListStart();
            } else {
                requestScrollFrame();
            }
        }

        function syncModeLabel() {
            const placeholder = yearSelect.options[0];

            if (placeholder) {
                placeholder.textContent = phoneQuery.matches ? 'All years' : 'Year';
            }
        }

        function jumpToYear(year) {
            // Render every batch so the target is guaranteed to be visible.
            while (!allBatchesRendered) {
                renderNextBatch();
            }

            // The list is newest-first, so pick the earliest-dated entry of
            // the chosen year, not just the first match in DOM order.
            const matches = currentItems.filter(function (item) {
                return itemYear(item) === year;
            });

            let target = null;
            let targetTime = 0;

            matches.forEach(function (item) {
                const itemTime = new Date(itemDate(item)).getTime();
                if (isNaN(itemTime)) {
                    return;
                }
                if (!target || itemTime < targetTime) {
                    target = item;
                    targetTime = itemTime;
                }
            });

            if (!target) {
                return;
            }

            // Make sure the sticky rail is showing before we move the page.
            chronology.setAttribute('data-visible', 'true');

            // Force a layout flush so the rail's transitioned height is
            // reflected before we measure it.
            void chronology.offsetHeight;

            // Position the target just below the sticky chronology rail. The
            // rail hangs from the navbar, so its sticky offset has to be part
            // of the calculation (it includes the iOS safe-area inset).
            const railHeight = chronology.offsetHeight || 80;
            const railTop = parseFloat(
                window.getComputedStyle(chronology).top
            ) || navHeight;
            const top =
                target.getBoundingClientRect().top +
                window.scrollY -
                railTop -
                railHeight -
                12;

            window.scrollTo({
                top: top,
                behavior: reducedMotion.matches ? 'instant' : 'smooth'
            });

            // Update the sticky rail to reflect where we landed.
            setChronology(target);

            // Briefly flash the target so the eye lands on it.
            target.classList.add('is-jump-target');
            setTimeout(function () {
                target.classList.remove('is-jump-target');
            }, 1000);
        }

        years.forEach(function (year) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearSelect.appendChild(option);
        });

        syncModeLabel();

        yearSelect.onchange = function () {
            const value = yearSelect.value;

            if (phoneQuery.matches) {
                applyFilter(value || null, true);
                return;
            }

            if (!value) {
                return;
            }

            jumpToYear(value);
        };

        function onModeChange() {
            syncModeLabel();

            if (filterYear) {
                yearSelect.value = '';
                applyFilter(null, false);
            }
        }

        if (phoneQuery.addEventListener) {
            phoneQuery.addEventListener('change', onModeChange);
        } else if (phoneQuery.addListener) {
            phoneQuery.addListener(onModeChange);
        }
    })();

    window.__renderAll = function () {
        while (!allBatchesRendered) {
            renderNextBatch();
        }
    };

    window.addEventListener('scroll', requestScrollFrame, { passive: true });
    window.addEventListener('resize', requestScrollFrame);
})();
