// Portfolio interactions — plain JS, no dependencies.
(() => {
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // header background once the page scrolls
    const header = $('.header');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // mobile menu
    const menuBtn = $('.menu-btn');
    const setMenu = open => {
        document.body.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', open);
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    $$('.nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

    // scroll spy: highlight the nav link for the section in the middle of the screen
    const navLinks = $$('.nav a');
    const SPY = { journey: 'about', process: 'work' }; // sections without their own menu item
    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + (SPY[entry.target.id] || entry.target.id)));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'about', 'journey', 'service', 'work', 'process', 'contact'].forEach(id => spy.observe(document.getElementById(id)));

    // reveal on scroll
    const revealer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            revealer.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(el => revealer.observe(el));

    // work filter
    const tabs = $$('.tab');
    const cards = $$('.card');
    tabs.forEach(tab => tab.addEventListener('click', () => {
        tabs.forEach(t => {
            t.classList.toggle('active', t === tab);
            t.setAttribute('aria-selected', t === tab);
        });
        const filter = tab.dataset.filter;
        cards.forEach(card => {
            const show = filter === 'all' || card.dataset.cat.split(' ').includes(filter);
            card.hidden = !show;
            card.classList.add('in');
            card.classList.remove('pop');
            if (show) {
                void card.offsetWidth;
                card.classList.add('pop');
            }
        });
    }));

    // wireframe layer, traced from the 1280×563 dashboard screenshot: [x, y, w, h, classes]
    const WIRE = [
        [0, 0, 236, 563, 'side'],
        [16, 14, 40, 40, 'block'], [64, 19, 112, 13, 'line dark'], [64, 39, 130, 8, 'line light'],
        [16, 63, 204, 26, 'pill'],
        [18, 124, 70, 7, 'line light'],
        [12, 140, 213, 43, 'block'], [24, 197, 116, 15, 'line'], [24, 242, 140, 15, 'line'],
        [14, 450, 100, 7, 'line light'],
        [12, 466, 62, 21, 'pill'], [80, 466, 62, 21, 'pill'], [148, 466, 56, 21, 'pill'],
        [12, 490, 56, 21, 'pill'], [74, 490, 60, 21, 'pill'], [140, 490, 54, 21, 'pill'],
        [12, 514, 46, 21, 'pill'], [64, 514, 40, 21, 'pill'], [110, 514, 66, 21, 'pill'],

        [236, 0, 1044, 57, 'bar'],
        [261, 12, 172, 17, 'line dark'], [261, 34, 277, 8, 'line light'],
        [902, 15, 128, 28, 'pill'], [1046, 15, 98, 28, 'pill'], [1158, 15, 92, 28, 'pill'],

        [261, 62, 487, 264, 'card'],
        [281, 66, 24, 24, 'dot'], [312, 72, 127, 12, 'line dark'], [281, 102, 447, 1, 'rule'],
        [281, 117, 140, 140, 'donut'],
        [445, 130, 10, 10, 'dot'], [461, 131, 70, 9, 'line'], [700, 130, 22, 10, 'line dark'],
        [445, 165, 10, 10, 'dot'], [461, 166, 70, 9, 'line'], [700, 165, 22, 10, 'line dark'],
        [445, 200, 10, 10, 'dot'], [461, 201, 70, 9, 'line'], [700, 200, 22, 10, 'line dark'],
        [445, 235, 10, 10, 'dot'], [461, 236, 90, 9, 'line'], [700, 235, 22, 10, 'line dark'],

        [764, 62, 486, 264, 'card'],
        [783, 66, 24, 24, 'dot'], [812, 72, 163, 12, 'line dark'], [783, 102, 447, 1, 'rule'],
        [953, 123, 108, 108, 'gauge'], [985, 165, 44, 16, 'line dark'], [990, 186, 34, 6, 'line light'],
        [783, 250, 64, 9, 'line'], [857, 252, 340, 6, 'track'], [1206, 250, 24, 9, 'line dark'],
        [783, 272, 64, 9, 'line'], [857, 274, 340, 6, 'track'], [1206, 272, 24, 9, 'line dark'],
        [783, 294, 64, 9, 'line'], [857, 296, 340, 6, 'track'], [1206, 294, 24, 9, 'line dark'],

        [261, 347, 18, 14, 'block'], [287, 348, 112, 12, 'line dark'], [1196, 349, 55, 10, 'line'],
        [261, 378, 188, 185, 'img'], [462, 378, 188, 185, 'img'], [663, 378, 188, 185, 'img'],
        [862, 378, 188, 185, 'img'], [1062, 378, 188, 185, 'img'],
    ];
    const pct = (v, total) => (v / total * 100).toFixed(3) + '%';
    $('.compare-wire').innerHTML = WIRE.map(([x, y, w, h, cls]) =>
        `<i class="wf ${cls.split(' ').map(c => 'wf-' + c).join(' ')}" style="left:${pct(x, 1280)};top:${pct(y, 563)};width:${pct(w, 1280)};height:${pct(h, 563)}"></i>`
    ).join('');

    // wireframe / live slider
    const compareWrap = $('.compare-wrap');
    const compare = $('.compare');
    const knob = $('.compare-knob');
    let pos = 50;
    let userMoved = false;
    const setPos = p => {
        pos = Math.max(0, Math.min(100, p));
        compareWrap.style.setProperty('--pos', pos + '%');
        knob.setAttribute('aria-valuenow', Math.round(pos));
    };
    const fromPointer = e => {
        const r = compare.getBoundingClientRect();
        setPos((e.clientX - r.left) / r.width * 100);
    };
    compare.addEventListener('pointerdown', e => {
        userMoved = true;
        compare.setPointerCapture(e.pointerId);
        compare.classList.add('dragging');
        if (e.pointerType === 'mouse') fromPointer(e);
    });
    compare.addEventListener('pointermove', e => {
        if (compare.hasPointerCapture(e.pointerId)) fromPointer(e);
    });
    ['pointerup', 'pointercancel'].forEach(type =>
        compare.addEventListener(type, () => compare.classList.remove('dragging')));
    knob.addEventListener('keydown', e => {
        const step = e.shiftKey ? 20 : 5;
        const keys = { ArrowLeft: pos - step, ArrowDown: pos - step, ArrowRight: pos + step, ArrowUp: pos + step, Home: 0, End: 100 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        userMoved = true;
        setPos(keys[e.key]);
    });

    // first time the slider is on screen, sweep it once so people know it moves
    const armSweep = () => {
        const sweep = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            sweep.disconnect();
            const frames = [50, 86, 14, 50];
            const leg = 900;
            const start = performance.now() + 400;
            const step = now => {
                if (userMoved) return;
                const t = Math.max(0, now - start) / leg;
                const i = Math.min(Math.floor(t), frames.length - 2);
                const k = Math.min(1, t - i);
                const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
                setPos(frames[i] + (frames[i + 1] - frames[i]) * e);
                if (t < frames.length - 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        }, { threshold: 0.6 });
        sweep.observe(compare);
    };
    if (!reduceMotion) armSweep();

    // contact form: opens the visitor's email app with the message filled in
    const form = $('#contact-form');
    const message = form.elements.message;
    message.addEventListener('input', () => {
        message.style.height = 'auto';
        message.style.height = message.scrollHeight + 'px';
    });
    form.addEventListener('submit', e => {
        e.preventDefault();
        const subject = `Portfolio enquiry from ${form.elements.name.value}`;
        const body = `${message.value}\n\n— ${form.elements.name.value}\n${form.elements.email.value}`;
        window.location.href = 'mailto:karrisubhash643@gmail.com?subject=' +
            encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        form.reset();
        message.style.height = '';
    });

    // tab title + favicon when the visitor switches away
    const favicon = $('#favicon');
    document.addEventListener('visibilitychange', () => {
        const away = document.visibilityState !== 'visible';
        document.title = away ? 'Come Back To Portfolio' : 'Portfolio | Subhash Karri';
        favicon.href = away ? 'assets/images/favhand.png' : 'assets/images/favicon.png';
    });

    $('#year').textContent = new Date().getFullYear();
})();
