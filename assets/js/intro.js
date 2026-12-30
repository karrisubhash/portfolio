// Hero intro: a dot bounces in, the letters of the name drop onto it, the name
// flips into PORTFOLIO, the word settles low and the portrait forms from particles.
// Skip with any click, key or scroll; ?intro=0 or reduced motion opens the finished page.
(() => {
    window.introStarted = true;
    const root = document.documentElement;
    const hero = document.querySelector('.hero');
    const wordEl = hero.querySelector('.hero-word');
    const canvas = hero.querySelector('.portrait-canvas');
    const dot = hero.querySelector('.intro-dot');
    const ctx = canvas.getContext('2d');
    const photo = hero.querySelector('.photo-canvas');
    const pctx = photo.getContext('2d');

    const NAME = 'SUBHASH';
    const WORD = 'PORTFOLIO';
    const END = 12000;
    const SPEED = 1.3; // story time runs a little faster than the clock
    const TINTS = ['#fbbf24', '#f9a825', '#fb8c2e', '#f97340', '#f9603f', '#f5504c', '#f43f5e', '#ea2a62', '#e11d62'];
    const play = root.classList.contains('intro-on');

    const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
    const prog = (t, from, to) => clamp((t - from) / (to - from));
    const lerp = (a, b, k) => a + (b - a) * k;
    const easeOut = k => 1 - Math.pow(1 - k, 3);
    const easeInOut = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

    // ---- word layout ----------------------------------------------------------

    wordEl.textContent = '';
    const letters = [...WORD].map((ch, i) => {
        const el = wordEl.appendChild(document.createElement('span'));
        el.textContent = ch;
        el.style.setProperty('--c', TINTS[i]);
        return { el, to: ch, from: NAME[i] || '', ch };
    });

    const measure = document.createElement('canvas').getContext('2d');
    const layout = (text, size) => {
        measure.font = `700 ${size}px Arimo, Arial, sans-serif`;
        const gap = -.025 * size;
        const widths = [...text].map(c => measure.measureText(c).width);
        const total = widths.reduce((a, b) => a + b + gap, -gap);
        let x = -total / 2;
        return { total, x: widths.map(w => { const c = x + w / 2; x += w + gap; return c; }) };
    };

    let W = 0, H = 0, size = 0, nameAt, wordAt;
    const resizeWord = () => {
        W = hero.clientWidth;
        H = hero.clientHeight;
        const share = W < 700 ? .92 : .72;
        size = Math.min(share * W / layout(WORD, 100).total * 100, H * .3);
        nameAt = layout(NAME, size);
        wordAt = layout(WORD, size);
        hero.style.setProperty('--fs', size + 'px');
        hero.style.setProperty('--ww', wordAt.total + 'px');
    };

    const place = (L, x, y, rot, sy, opacity) => {
        L.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rot}deg) scaleY(${sy})`;
        L.el.style.opacity = opacity;
    };
    const setChar = (L, c) => {
        if (L.ch !== c) L.el.textContent = L.ch = c;
    };

    const drawWord = t => {
        const drop = easeInOut(prog(t, 6500, 7600));
        const baseY = H * lerp(.5, .73, drop);
        const morph = easeInOut(prog(t, 4900, 6100));
        letters.forEach((L, i) => {
            const flipAt = 4900 + i * 120;
            const flip = prog(t, flipAt, flipAt + 420);
            const extra = !L.from;
            setChar(L, flip < .5 && !extra ? L.from : L.to);

            const x = W / 2 + (extra ? wordAt.x[i] : lerp(nameAt.x[i], wordAt.x[i], morph));
            if (t >= 4900) {
                const sy = extra ? easeOut(prog(flip, .5, 1)) : Math.abs(1 - 2 * flip);
                place(L, x, baseY, 0, Math.max(.02, sy), extra && flip < .5 ? 0 : 1);
                return;
            }
            if (extra) { place(L, x, baseY, 0, 1, 0); return; }

            // fall onto the dot, then bounce off into the slot
            const start = 1400 + i * 340;
            const k = prog(t, start, start + 1150);
            const hitX = W / 2 + (i % 2 ? 1 : -1) * size * .12;
            const hitY = H * .65 - size * .55;
            const spin = (i % 2 ? -1 : 1) * (150 + i * 23);
            if (k < .5) {
                const a = k / .5;
                place(L, hitX, lerp(-size, hitY, a * a), lerp(spin, spin * .4, a), 1, k > 0 ? 1 : 0);
            } else {
                const b = (k - .5) / .5;
                const y = lerp(hitY, baseY, easeOut(b)) - Math.sin(Math.PI * b) * H * .16;
                place(L, lerp(hitX, x, easeOut(b)), y, lerp(spin * .4, 0, easeOut(b)), 1, 1);
            }
        });
    };

    const DOT = [[0, -.04], [520, .6, 'fall'], [820, .42, 'rise'], [1120, .6, 'fall'], [1500, .57, 'rise'], [1900, .65, 'fall']];
    const drawDot = t => {
        let y = DOT[DOT.length - 1][1];
        for (let i = 1; i < DOT.length; i++) {
            const [end, to, kind] = DOT[i];
            if (t > end) continue;
            const [begin, from] = DOT[i - 1];
            const k = prog(t, begin, end);
            y = lerp(from, to, kind === 'fall' ? k * k : 1 - (1 - k) * (1 - k));
            break;
        }
        dot.style.transform = `translate(${W / 2}px, ${H * y}px) translate(-50%, -50%)`;
        dot.style.opacity = 1 - prog(t, 4300, 4700);
    };

    // ---- portrait: particles gather, then sharpen into the colour photo -----------

    const image = new Image();
    let dots = null, frame = null, pixels = null, box = null, cell = 2, lastAssembly = -1;

    const sample = () => {
        if (!image.complete || !image.naturalWidth) return;
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        const cw = canvas.width = photo.width = Math.round(W * scale);
        const ch = canvas.height = photo.height = Math.round(H * scale);
        frame = ctx.createImageData(cw, ch);
        pixels = new Uint32Array(frame.data.buffer);

        let ph = ch * .9;
        let pw = ph * image.naturalWidth / image.naturalHeight;
        if (pw > cw * .96) { pw = cw * .96; ph = pw * image.naturalHeight / image.naturalWidth; }
        const top = Math.min(ch - ph, ch * .12);
        box = { x: (cw - pw) / 2, y: top, w: pw, h: ph };

        const step = Math.max(3, Math.round(ph / 210));
        cell = Math.max(2, step - 1);
        const cols = Math.floor(pw / step), rows = Math.floor(ph / step);
        const off = document.createElement('canvas');
        off.width = cols;
        off.height = rows;
        const o = off.getContext('2d', { willReadFrequently: true });
        o.drawImage(image, 0, 0, cols, rows);
        const data = o.getImageData(0, 0, cols, rows).data;

        dots = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const p = (r * cols + c) * 4;
                if (data[p + 3] < 140) continue;
                dots.push({
                    x: box.x + c * step,
                    y: top + r * step,
                    // start as a loose column of dust
                    sx: cw / 2 + (Math.random() - .5) * (Math.random() + .2) * pw * 1.3,
                    sy: Math.random() * ch,
                    delay: Math.random() * .4,
                    color: ((255 << 24) | (data[p + 2] << 16) | (data[p + 1] << 8) | data[p]) >>> 0,
                });
            }
        }
        lastAssembly = -1;
    };

    // the sharp photo, lower edge faded into the background
    const drawPhoto = reveal => {
        pctx.clearRect(0, 0, photo.width, photo.height);
        if (!reveal) return;
        const { x, y, w, h } = box;
        pctx.globalAlpha = reveal;
        pctx.imageSmoothingQuality = 'high';
        pctx.drawImage(image, x, y, w, h);
        pctx.globalAlpha = 1;
        pctx.globalCompositeOperation = 'destination-out';
        const fade = pctx.createLinearGradient(0, y + h * .86, 0, y + h);
        fade.addColorStop(0, 'rgba(0,0,0,0)');
        fade.addColorStop(1, '#000');
        pctx.fillStyle = fade;
        pctx.fillRect(0, y + h * .86, photo.width, h);
        pctx.globalCompositeOperation = 'source-over';
    };

    const drawPortrait = t => {
        if (!dots) return;
        const all = prog(t, 8200, END);
        if (all === lastAssembly) return;
        lastAssembly = all;

        const reveal = easeInOut(prog(all, .7, 1));
        drawPhoto(reveal);
        canvas.style.opacity = 1 - reveal;

        pixels.fill(0);
        const cw = canvas.width, ch = canvas.height;
        for (let i = 0; t >= 8200 && reveal < 1 && i < dots.length; i++) {
            const d = dots[i];
            const k = easeInOut(prog(all, d.delay * .6, d.delay * .6 + .48));
            const x = (d.sx + (d.x - d.sx) * k) | 0;
            const y = (d.sy + (d.y - d.sy) * k) | 0;
            if (x < 0 || y < 0 || x >= cw - cell || y >= ch - cell) continue;
            let color = d.color;
            if (k < 1) { // dust is faint until it arrives
                const a = 255 * Math.min(1, all * 5) * (.35 + .65 * k);
                color = ((color & 0xffffff) | (a << 24)) >>> 0;
            }
            for (let dy = 0; dy < cell; dy++) {
                const row = (y + dy) * cw + x;
                for (let dx = 0; dx < cell; dx++) pixels[row + dx] = color;
            }
        }
        ctx.putImageData(frame, 0, 0);
    };

    // ---- timeline -------------------------------------------------------------

    const stages = [[7000, 'show-intro-row'], [7800, 'show-header']];
    let now = play ? 0 : END;
    const draw = () => {
        drawWord(now);
        drawPortrait(now);
        if (now < 4700) drawDot(now);
        else dot.style.opacity = 0;
        stages.forEach(([at, cls]) => { if (now >= at) root.classList.add(cls); });
    };

    const EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    const skip = () => { now = END; finish(); draw(); };
    const finish = () => {
        root.classList.remove('intro-on');
        EVENTS.forEach(e => removeEventListener(e, skip));
    };

    const run = () => {
        resizeWord();
        root.classList.remove('intro-wait');
        image.onload = () => { sample(); draw(); };
        image.src = window.PORTRAIT_SRC;
        draw();

        if (play) {
            let last = performance.now();
            const tick = time => {
                if (now >= END) return;
                // a hidden tab pauses the story instead of jumping to its end
                now = Math.min(END, now + Math.min(50, Math.max(0, time - last)) * SPEED);
                last = time;
                draw();
                if (now < END) requestAnimationFrame(tick);
                else finish();
            };
            EVENTS.forEach(e => addEventListener(e, skip, { passive: true }));
            requestAnimationFrame(tick);
        }

        let timer;
        addEventListener('resize', () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (hero.clientWidth === W && Math.abs(hero.clientHeight - H) < 120) return;
                resizeWord();
                sample();
                draw();
            }, 150);
        });
    };

    // measure the letters only once the webfont is in (or give up waiting)
    Promise.race([
        document.fonts.load('700 100px Arimo'),
        new Promise(r => setTimeout(r, 1500)),
    ]).then(run, run);

    document.querySelector('.replay-intro').addEventListener('click', () => {
        history.replaceState(null, '', location.pathname);
        scrollTo(0, 0);
        location.reload();
    });
})();
