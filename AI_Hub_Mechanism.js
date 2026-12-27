const pageScroll = (el, opts = {}) => {
    if (!el) return scrollTo(opts);
    const view = opts.block === 'view';
    if (view) scrollBy({ top: el.getBoundingClientRect().top - innerHeight * VIEW_TOP_RATIO, behavior: 'instant' });
    else el.scrollIntoView(opts);
    if (opts.behavior === 'smooth') return;
    const want = el.getBoundingClientRect().top;
    const userEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown'], loadEvents = ['load', 'loadedmetadata', 'loadeddata', 'error'];
    const mo = new MutationObserver(() => fix()), ro = new ResizeObserver(() => fix());
    const timer = setTimeout(() => stop(), 800);
    const stop = () => {
        clearTimeout(timer);
        mo.disconnect();
        ro.disconnect();
        userEvents.forEach(t => removeEventListener(t, stop, true));
        loadEvents.forEach(t => removeEventListener(t, fix, true));
    };
    const fix = () => {
        if (!el.isConnected) return stop();
        const delta = el.getBoundingClientRect().top - want;
        if (Math.abs(delta) >= 0.5) scrollBy({ top: delta, behavior: 'instant' });
    };
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'style', 'class', 'open', 'src'] });
    ro.observe(document.body);
    userEvents.forEach(t => addEventListener(t, stop, true));
    loadEvents.forEach(t => addEventListener(t, fix, true));
};
const scrollToInput = el => { if (el && el.isConnected) pageScroll(el, { behavior: 'instant', block: 'view' }); };
const revealNote = el => {
    if (!el || !el.isConnected || !el.getClientRects().length) return;
    const r = el.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= innerHeight) return;
    pageScroll(el, { behavior: 'instant', block: r.height > innerHeight * 0.8 ? 'view' : 'center' });
};
const watchDisplay = box => box instanceof Node && new MutationObserver(records => {
    const added = new Set(records.flatMap(r => [...r.addedNodes])), removed = new Set(records.flatMap(r => [...r.removedNodes]));
    const fresh = [...added].filter(n => !removed.has(n)), lost = [...removed].filter(n => !added.has(n));
    if (!fresh.length && !lost.length) return;
    if ([...fresh, ...lost].every(n => n.nodeType === 3)) return;
    const shown = fresh.filter(n => n.nodeType === 1);
    if (!shown.length && box.firstElementChild) return;
    if (!box.getClientRects().length) return;
    pageScroll(shown[shown.length - 1] || box, { behavior: 'instant', block: 'view' });
}).observe(box, { childList: true });
const svg = (n, cls = '') => `<svg viewBox='0 0 24 24' class='${cls}' aria-hidden='true'><path d='${{
    play: 'M8 5v14l11-7z',
    pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
    replay: 'M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z',
    vol: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
    volLow: 'M18.5 12A4.5 4.5 0 0 0 16 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z',
    mute: 'M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z',
    full: 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',
    exitFull: 'M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z',
    more: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    pip: 'M19 7h-8v6h8V7zm2-4H3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 16.01H3V4.98h18v14.03z',
    loop: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
    down: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
    link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
    tab: 'M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
    copy: 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z'
}[n]}'/></svg>`;
const flag = (el, name, on) => el?.toggleAttribute(`data-${name}`, Boolean(on));
const btn = (cls, label, inner) => { const b = makeEl('button', cls, { type: 'button', title: label, innerHTML: inner }); b.setAttribute('aria-label', label); return b; };
const fixVideo = v => {
    const src = v.currentSrc || v.src;
    if (v.proxyUrl && src === v.proxyUrl) return Promise.resolve(false);
    if (v.fixing?.src === src) return v.fixing.job;
    const job = (async () => {
        if (v.tagName !== 'VIDEO' || !/^(blob|https?):/i.test(src)) return false;
        try {
            const raw = await (await fetch(src)).blob(), fld = FLD().clipper, fd = new FormData();
            fd.append(fld.file, new File([raw], `preview.${getExtension(raw.type, false) || 'avi'}`, { type: raw.type }));
            toast('Preparing a playable preview of this video...', 4000);
            const res = await apiFetch(EP().videoPreview, { method: 'POST', body: fd }, 'Could not prepare a video preview.');
            v.proxyUrl = URL.createObjectURL(await res.blob());
            v.dataset.fullSrc = src;
            v.src = v.proxyUrl;
            return true;
        } catch { return false; }
    })();
    v.fixing = { src, job };
    return job;
};
const makePlayer = (v, opts = {}) => {
    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
    const fmt = s => {
        s = Math.max(0, Math.floor(Number(s) || 0));
        const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0');
        return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
    };
    const drag = (target, onMove, onStart, onEnd, onHover) => {
        let on = false;
        const frac = e => { const r = target.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1); };
        target.onpointerdown = e => {
            if (e.button) return;
            e.preventDefault();
            target.setPointerCapture(e.pointerId);
            on = true;
            onStart?.();
            onMove(frac(e));
        };
        target.onpointermove = e => { if (on) onMove(frac(e)); onHover?.(e); };
        target.onpointerup = target.onpointercancel = e => { if (!on) return; on = false; onEnd?.(frac(e)); };
    };
    const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
    const existing = v.closest('.vp');
    if (existing) return existing;
    v.controls = false;
    v.playsInline = true;
    const root = makeEl('div', 'vp', { tabIndex: 0 });
    flag(root, 'paused', true);
    flag(root, 'wide', opts.fill);
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', 'Video player');
    const hudEl = makeEl('div', 'vp_hud');
    const ui = makeEl('div', 'vp_ui');
    const seek = makeEl('div', 'vp_seek');
    seek.setAttribute('role', 'slider');
    seek.setAttribute('aria-label', 'Seek');
    const rail = makeEl('div', 'vp_rail'), buf = makeEl('div', 'vp_buf'), played = makeEl('div', 'vp_played'), thumb = makeEl('div', 'vp_thumb');
    const tip = makeEl('div', 'vp_tip'), pvCanvas = makeEl('canvas', 'vp_pv'), tipTime = makeEl('span', 'vp_tt');
    rail.append(buf, played);
    tip.append(pvCanvas, tipTime);
    seek.append(rail, thumb, tip);
    const row = makeEl('div', 'vp_row');
    const playB = btn('vp_playbtn', 'Play (k)', svg('play'));
    const volWrap = makeEl('div', 'vp_volwrap');
    const muteB = btn('vp_mute', 'Mute (m)', svg('vol'));
    const vol = makeEl('div', 'vp_vol'), vfill = makeEl('div', 'vp_vfill'), vthumb = makeEl('div', 'vp_vthumb');
    vol.setAttribute('role', 'slider');
    vol.setAttribute('aria-label', 'Volume');
    vol.append(vfill, vthumb);
    volWrap.append(muteB, vol);
    const timeEl = makeEl('span', 'vp_time', { textContent: '0:00 / 0:00' });
    const copyB = btn('vp_copy', 'Copy Video URL', svg('link'));
    const openA = makeEl('a', 'vp_open', { title: 'Open in New Tab', target: '_blank', rel: 'noopener', innerHTML: svg('tab') });
    openA.setAttribute('aria-label', 'Open in New Tab');
    const downB = btn('vp_dl', 'Download Video', svg('down'));
    const moreB = btn('vp_more', 'Settings', svg('more'));
    const pipB = btn('vp_pipbtn', 'Picture in picture', svg('pip'));
    const fsB = btn('vp_fs', 'Fullscreen (f)', svg('full', 'i_enter') + svg('exitFull', 'i_exit'));
    row.append(playB, volWrap, timeEl, makeEl('span', 'vp_gap'), copyB, openA, downB, moreB, pipB, fsB);
    ui.append(seek, row);
    const menu = makeEl('div', 'vp_menu');
    const speedRow = makeEl('div', 'vp_speeds');
    const chips = SPEEDS.map(s => {
        const c = makeEl('button', 'vp_chip', { type: 'button', textContent: s === 1 ? 'Normal' : `${s}x` });
        c.onclick = () => { v.playbackRate = s; };
        return c;
    });
    speedRow.append(...chips);
    const loopB = makeEl('button', 'vp_item', { type: 'button', innerHTML: `${svg('loop')}<span>Loop</span><em></em>` });
    menu.append(makeEl('div', 'vp_mlabel', { textContent: 'Playback speed' }), speedRow, loopB);
    v.replaceWith(root);
    root.append(v, makeEl('div', 'vp_spin'), hudEl, ui, menu);
    const saved = JSON.parse(localStorage?.getItem('aihub_player') ?? '{}');
    if (typeof saved.volume === 'number') v.volume = clamp(saved.volume, 0, 1);
    if (saved.muted) v.muted = true;
    const dur = () => isFinite(v.duration) ? v.duration : 0;
    const srcOf = () => v.currentSrc || v.src;
    const menuOpen = () => menu.hasAttribute('data-open');
    const closeMenu = () => menu.removeAttribute('data-open');
    const linkOf = () => (typeof opts.link === 'function' ? opts.link() : opts.link) || (opts.spaces ? '' : srcOf());
    const syncLinkItems = () => {
        const pub = !opts.spaces || isHttps(linkOf());
        const canSave = opts.spaces ? !!opts.download : !opts.noSave;
        copyB.style.display = pub && (opts.spaces || !opts.noSave) ? '' : 'none';
        openA.style.display = pub ? '' : 'none';
        downB.style.display = canSave ? '' : 'none';
        openA.href = linkOf();
    };
    ['pointerenter', 'pointerdown', 'focusin'].forEach(ev => root.addEventListener(ev, syncLinkItems));
    v.addEventListener('loadstart', syncLinkItems);
    syncLinkItems();
    let scrub = -1, raf = 0, idleT = 0, hudT = 0, tapT = 0, lastTap = 0, ptype = 'mouse', wasIdle = false;
    let pv = null, pvBusy = false, pvWant = -1, pvOk = false;
    const paint = () => {
        const d = dur();
        played.style.width = `${(scrub >= 0 ? scrub : d ? v.currentTime / d : 0) * 100}%`;
        thumb.style.left = `${(scrub >= 0 ? scrub : d ? v.currentTime / d : 0) * 100}%`;
        timeEl.textContent = `${fmt(scrub >= 0 ? scrub * d : v.currentTime)} / ${fmt(d)}`;
        seek.setAttribute('aria-valuenow', String(Math.round((scrub >= 0 ? scrub : d ? v.currentTime / d : 0) * 100)));
    };
    const paintVol = () => {
        const eff = v.muted ? 0 : v.volume;
        vfill.style.width = vthumb.style.left = `${eff * 100}%`;
        vol.setAttribute('aria-valuenow', String(Math.round(eff * 100)));
        muteB.innerHTML = svg(eff === 0 ? 'mute' : eff < .5 ? 'volLow' : 'vol');
        muteB.title = v.muted ? 'Unmute (m)' : 'Mute (m)';
    };
    const syncPlay = () => {
        flag(root, 'paused', v.paused);
        flag(root, 'ended', v.ended);
        playB.innerHTML = svg(v.ended ? 'replay' : v.paused ? 'play' : 'pause');
        playB.title = v.paused ? 'Play (k)' : 'Pause (k)';
    };
    const syncMenu = () => {
        chips.forEach((c, i) => flag(c, 'on', SPEEDS[i] === v.playbackRate));
        loopB.querySelector('em').textContent = v.loop ? 'On' : 'Off';
        flag(loopB, 'on', v.loop);
    };
    const setLoading = on => flag(root, 'loading', on);
    const sync = () => {
        paint();
        const d = dur();
        let end = 0;
        for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + .5 && v.buffered.end(i) > end) end = v.buffered.end(i);
        buf.style.width = `${d ? Math.min(100, end / d * 100) : 0}%`;
    };
    const ready = () => { sync(); setLoading(false); };
    const toggle = () => { v.paused ? v.play()?.catch?.(() => { }) : v.pause(); };
    const hud = (text, side = '') => {
        hudEl.textContent = text;
        hudEl.dataset.side = side;
        flag(hudEl, 'show', true);
        clearTimeout(hudT);
        hudT = setTimeout(() => hudEl.removeAttribute('data-show'), 700);
    };
    const jump = t => { const d = dur(); v.currentTime = d ? clamp(t, 0, d) : Math.max(0, t); paint(); };
    const skip = (s, side) => { jump(v.currentTime + s); hud(`${s > 0 ? '+' : '-'}${Math.abs(s)}s`, side); };
    const toggleFs = () => {
        if (document.fullscreenElement || document.webkitFullscreenElement || null) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        const req = root.requestFullscreen || root.webkitRequestFullscreen;
        if (req) return req.call(root);
        v.webkitEnterFullscreen?.();
    };
    const poke = () => {
        root.removeAttribute('data-idle');
        clearTimeout(idleT);
        idleT = setTimeout(() => { if (!v.paused && !menuOpen() && !ui.matches(':hover')) root.setAttribute('data-idle', ''); }, 2500);
    };
    root.onpointermove = root.onpointerdown = poke;
    root.addEventListener('focusin', poke);
    root.onpointerleave = e => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(idleT);
        idleT = setTimeout(() => { if (!v.paused && !menuOpen()) root.setAttribute('data-idle', ''); }, 700);
    };
    root.onkeydown = e => {
        poke();
        if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select')) return;
        const k = e.key;
        if (e.target.closest('button, a') && (k === ' ' || k === 'Enter')) return;
        const d = dur();
        let used = true;
        const setVol = x => { v.muted = false; v.volume = clamp(x, 0, 1); hud(`Volume ${Math.round(v.volume * 100)}%`); };
        if (k === ' ' || k === 'k' || k === 'K') toggle();
        else if (k === 'ArrowLeft') skip(-5, 'l');
        else if (k === 'ArrowRight') skip(5, 'r');
        else if (k === 'j' || k === 'J') skip(-10, 'l');
        else if (k === 'l' || k === 'L') skip(10, 'r');
        else if (k === 'ArrowUp') setVol(v.volume + .05);
        else if (k === 'ArrowDown') setVol(v.volume - .05);
        else if (k === 'm' || k === 'M') { muteB.click(); hud(v.muted ? 'Muted' : 'Unmuted'); }
        else if (k === 'f' || k === 'F') toggleFs();
        else if (k === 'Home') jump(0);
        else if (k === 'End') jump(d);
        else if (/^[0-9]$/.test(k) && d) jump(d * Number(k) / 10);
        else if ((k === ',' || k === '.') && v.paused) jump(v.currentTime + (k === ',' ? -1 : 1) / 30);
        else if (k === '<' || k === '>') {
            const i = clamp(SPEEDS.indexOf(v.playbackRate) + (k === '>' ? 1 : -1), 0, SPEEDS.length - 1);
            v.playbackRate = SPEEDS[i];
            hud(`${SPEEDS[i]}x`);
        }
        else if (k === 'Escape' && menuOpen()) { closeMenu(); e.stopPropagation(); }
        else used = false;
        if (used) e.preventDefault();
    };
    playB.onclick = toggle;
    muteB.onclick = () => { v.muted = !v.muted; if (!v.muted && v.volume === 0) v.volume = .5; };
    fsB.onclick = toggleFs;
    const fitMenu = () => { if (!menuOpen()) return; menu.removeAttribute('data-tall'); flag(menu, 'tall', menu.scrollHeight > root.clientHeight - 76); };
    moreB.onclick = () => { menu.toggleAttribute('data-open'); fitMenu(); };
    loopB.onclick = () => { v.loop = !v.loop; syncMenu(); };
    pipB.onclick = async () => {
        try { document.pictureInPictureElement === v ? await document.exitPictureInPicture() : await v.requestPictureInPicture(); }
        catch { toast('Picture-in-picture is not available for this video'); }
    };
    pipB.hidden = !document.pictureInPictureEnabled || v.disablePictureInPicture;
    copyB.onclick = () => { closeMenu(); copyMediaLink(linkOf(), 'Video URL'); };
    openA.onpointerenter = openA.onfocus = () => { openA.href = linkOf(); };
    downB.onclick = () => { closeMenu(); mediaDownload(v.dataset.fullSrc || srcOf(), type => { if (typeof opts.name === 'function') return opts.name(type); const n = String(opts.name || 'video').replace(/[\\/:*?"<>|]+/g, '_'); return /\.\w{2,4}$/.test(n) ? n : `${n}.${getExtension(type, false)}`; }); };
    drag(vol, f => { v.muted = f === 0; v.volume = f; });
    drag(seek, f => { scrub = f; if (dur()) v.currentTime = f * dur(); paint(); }, () => root.setAttribute('data-scrub', ''), () => { scrub = -1; root.removeAttribute('data-scrub'); paint(); }, e => {
        const d = dur();
        if (!d) return;
        const peek = t => {
            if (!pvOk) return;
            if (pvBusy) { pvWant = t; return; }
            pvBusy = true;
            pv.currentTime = t;
        };
        if (!pv && opts.preview !== false && srcOf()) pv = makeEl('video', '', {
            muted: true, preload: 'metadata', playsInline: true,
            onloadedmetadata: () => {
                if (!pv.videoWidth) return;
                pvCanvas.width = 160;
                pvCanvas.height = Math.round(160 * pv.videoHeight / pv.videoWidth) || 90;
                pvOk = true;
                tip.setAttribute('data-pv', '');
            },
            onseeked: () => {
                try { pvCanvas.getContext('2d').drawImage(pv, 0, 0, pvCanvas.width, pvCanvas.height); } catch { }
                pvBusy = false;
                if (pvWant >= 0) { const t = pvWant; pvWant = -1; peek(t); }
            },
            onerror: () => { pvOk = pvBusy = false; tip.removeAttribute('data-pv'); },
            src: srcOf()
        });
        const r = seek.getBoundingClientRect(), x = clamp(e.clientX - r.left, 0, r.width), half = tip.offsetWidth / 2;
        tipTime.textContent = fmt(x / r.width * d);
        tip.style.left = `${clamp(x, half, Math.max(half, r.width - half))}px`;
        peek(x / r.width * d);
    });
    v.onpointerdown = e => { ptype = e.pointerType || 'mouse'; wasIdle = root.hasAttribute('data-idle'); };
    v.onclick = e => {
        if (ptype !== 'touch') return toggle();
        if (wasIdle) return;
        const now = Date.now();
        if (now - lastTap < 300) {
            clearTimeout(tapT);
            lastTap = now;
            const r = v.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
            return x < .33 ? skip(-10, 'l') : x > .67 ? skip(10, 'r') : toggleFs();
        }
        lastTap = now;
        tapT = setTimeout(toggle, 300);
    };
    v.ondblclick = () => { if (ptype !== 'touch') toggleFs(); };
    v.onplay = () => {
        syncPlay(); cancelAnimationFrame(raf); const loop = () => { if (!root.isConnected) return; paint(); raf = requestAnimationFrame(loop); }; loop(); poke();
        document.querySelectorAll('.vp video').forEach(o => { if (o !== v && !o.paused) o.pause(); });
    };
    v.onpause = v.onended = () => {
        syncPlay();
        cancelAnimationFrame(raf);
        paint();
        root.removeAttribute('data-idle');
        clearTimeout(idleT);
    };
    v.onloadedmetadata = () => { ready(); opts.onMeta?.(); };
    v.onseeked = ready;
    v.ondurationchange = v.ontimeupdate = v.onprogress = sync;
    v.onvolumechange = () => { paintVol(); localStorage.setItem('aihub_player', JSON.stringify({ volume: v.volume, muted: v.muted })); };
    v.onratechange = syncMenu;
    v.onloadstart = v.onwaiting = v.onseeking = () => setLoading(true);
    v.onloadeddata = v.oncanplay = v.onplaying = v.onabort = v.onemptied = () => setLoading(false);
    v.onerror = async () => { setLoading(false); if (!(await fixVideo(v))) opts.onError?.(); };
    new ResizeObserver(([e]) => {
        const w = e.contentRect.width;
        flag(root, 'narrow', w < 440);
        flag(root, 'tiny', w < 300);
        fitMenu();
    }).observe(root);
    sync(); paintVol(); syncPlay(); syncMenu();
    if (v.readyState < 2 && v.networkState === 2) setLoading(true);
    return root;
};
const show = (...els) => els.flat().forEach(el => el.style.display = 'inline-flex');
const metaSpans = form => [...form.querySelectorAll('.routes span')];
const saveUrl = (url, name) => { const a = document.createElement('a'); a.href = url; a.download = String(name).replace(/[\/:]/g, '_'); a.click(); };
const makeEl = (tag, className, props = {}) => Object.assign(document.createElement(tag), { className, ...props });
const openFilePreview = (file, mount = null, fromHistory = false) => {
    if (!mount && document.querySelector('.fp_overlay')) return;
    const pv = cfg?.limits?.files?.preview;
    const known = (message, retry = false) => Object.assign(new Error(message), { known: true, retry });
    const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '', blobUrls = [], usable = fromHistory ? 'You can still download it.' : 'You can still use the file for generation.';
    const overlay = makeEl('div', 'fp_overlay'), win = makeEl('div', 'fp_win'), bar = makeEl('div', 'fp_bar'), body = mount || makeEl('div', 'fp_body');
    const closeBtn = makeEl('span', 'fp_close', { textContent: '✖', title: 'Close', tabIndex: 0 });
    closeBtn.setAttribute('role', 'button');
    const copyBtn = makeEl('button', 'fp_view_btn fp_copy', { type: 'button', textContent: 'Copy', title: 'Copy the whole file content' });
    copyBtn.onclick = async () => {
        const raw = await file.text(), text = ext === 'pdf' || raw.includes('\0') ? body.innerText : raw;
        flashLabel(copyBtn, !text.trim() ? 'Nothing to copy' : (await copyText(text)) ? 'Copied ✓' : 'Copy failed');
    };
    bar.append(makeEl('span', 'fp_title', { textContent: file.name, title: file.name }), copyBtn, closeBtn);
    if (!mount) { win.append(bar, body); overlay.append(win); }
    const fitTitle = () => {
        if (!win.isConnected) return;
        const title = bar.firstElementChild;
        win.style.width = '';
        const spare = bar.clientWidth - title.clientWidth;
        win.style.width = `min(${Math.max(1100, Math.ceil(title.scrollWidth + spare + 2))}px, 100%)`;
    };
    const close = () => { blobUrls.forEach(u => URL.revokeObjectURL(u)); removeEventListener('resize', fitTitle); overlay.remove(); };
    closeBtn.onclick = close;
    closeBtn.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(); } };
    if (!mount) { document.body.append(overlay); closeBtn.focus(); fitTitle(); document.fonts?.ready.then(fitTitle); addEventListener('resize', fitTitle); }
    const alive = () => (mount || overlay).isConnected;
    const note = msg => body.replaceChildren(makeEl('div', 'fp_note', { textContent: msg }));
    const showError = (message, retry, detail) => {
        const box = makeEl('div', 'fp_error');
        box.append(makeEl('div', 'fp_error_icon', { textContent: '!' }), makeEl('div', 'fp_error_title', { textContent: 'This file cannot be previewed right now' }), makeEl('div', 'fp_error_msg', { textContent: message }));
        if (detail) box.append(makeEl('div', 'fp_error_detail', { textContent: detail }));
        if (retry) { const r = makeEl('span', 'fp_retry', { textContent: 'Try again', tabIndex: 0 }); r.setAttribute('role', 'button'); r.onclick = run; r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } }; box.append(r); }
        body.replaceChildren(box);
    };
    const lib = async (key, global, label) => {
        if (window[global]) return;
        if (navigator.onLine === false) throw known(`You are offline. The ${label} preview needs to download a small viewer file once. Connect to the internet and try again.`, true);
        try { await loadScriptOnce(pv.libraries[key], pv.libraryTimeoutSeconds); }
        catch (err) { throw known(`${err.message} The ${label} preview needs a small viewer file from the internet. Check your connection and try again.`, true); }
        if (!window[global]) throw known(`The ${label} viewer downloaded but did not start. Please try again.`, true);
    };
    const table = rows => {
        const maxR = pv.maxSheetRows ?? Infinity, maxC = pv.maxSheetCols ?? Infinity, t = makeEl('table', 'fp_table'), w = makeEl('div', 'fp_table_wrap');
        rows.slice(0, maxR).forEach((r, i) => { const tr = t.insertRow(); r.slice(0, maxC).forEach(v => { const c = document.createElement(i === 0 ? 'th' : 'td'); c.textContent = v ?? ''; tr.append(c); }); });
        w.append(t);
        const cut = [rows.length > maxR ? `the first ${maxR.toLocaleString()} of ${rows.length.toLocaleString()} rows` : '', rows.some(r => r.length > maxC) ? `the first ${maxC.toLocaleString()} columns` : ''].filter(Boolean).join(' and ');
        if (cut) w.append(makeEl('div', 'fp_note', { textContent: `Showing ${cut}` }));
        return w;
    };
    const hexView = async why => {
        const head = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
        const ascii = a => Array.from(a, b => b > 31 && b < 127 ? String.fromCharCode(b) : '.').join('');
        const decoded = new TextDecoder().decode(head), isText = head.length && !/[\u0000-\u0008\u000e-\u001a]/.test(decoded);
        const out = isText ? await file.slice(0, 200000).text() : Array.from({ length: Math.ceil(head.length / 16) }, (_, i) => { const row = head.slice(i * 16, i * 16 + 16); return `${(i * 16).toString(16).padStart(6, '0')}  ${Array.from(row, b => b.toString(16).padStart(2, '0')).join(' ').padEnd(47)}  ${ascii(row)}`; }).join('\n');
        if (!alive()) return;
        copyBtn.hidden = false;
        body.replaceChildren(makeEl('div', 'fp_note', { textContent: `${why} ${file.size.toLocaleString()} bytes. Showing ${isText ? (file.size > 200000 ? 'the first 200,000 bytes as text' : 'its text') : (file.size > 4096 ? 'the first 4,096 bytes' : 'its bytes')}.` }), makeEl('pre', 'fp_text', { textContent: out || '(empty file)' }));
    };
    const listing = rows => { if (alive()) body.replaceChildren(table([['Name', 'Size (bytes)'], ...rows])); };
    const tarRows = bytes => {
        const rows = [], str = (a, b) => new TextDecoder().decode(bytes.slice(a, b)).replace(/\0.*$/s, '');
        for (let at = 0; at + 512 <= bytes.length && bytes[at];) { const size = parseInt(str(at + 124, at + 136).trim(), 8) || 0; rows.push([str(at, at + 100), size]); at += 512 + Math.ceil(size / 512) * 512; }
        return rows;
    };
    const serverView = async (endpoint, field, tag) => {
        const fd = new FormData(); fd.append(field, file);
        const out = await (await apiFetch(endpoint, { method: 'POST', body: fd }, 'Preview conversion failed.')).blob();
        const url = URL.createObjectURL(out); blobUrls.push(url);
        const wrap = makeEl('div', 'fp_img_wrap'); wrap.append(makeEl(tag, tag === 'img' ? 'fp_img' : 'fp_media', { src: url, controls: tag === 'video' }));
        if (alive()) body.replaceChildren(wrap);
    };
    const render = async () => {
        if (!pv) throw known('The running server is older than this page, so it did not send the preview settings. Stop the server, start it again so it loads the latest AI_Hub_Server.js, then reload this page.');
        if (pv.maxFileBytes && file.size > pv.maxFileBytes) throw known(`This file is ${(file.size / 1048576).toFixed(1)} MB, but the preview limit is ${(pv.maxFileBytes / 1048576).toFixed(0)} MB. ${usable}`);
        if (ext === 'pdf') {
            const u = URL.createObjectURL(new Blob([file], { type: 'application/pdf' })); blobUrls.push(u);
            if (!alive()) return;
            body.replaceChildren(Object.assign(makeEl('iframe', 'fp_frame'), { src: u, title: file.name }));
        } else if (ext === 'docx') {
            await lib('mammoth', 'mammoth', 'Word');
            const { value } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
            const doc = new DOMParser().parseFromString(value, 'text/html');
            doc.querySelectorAll('script,iframe,object,embed,link,style').forEach(n => n.remove());
            doc.body.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) n.removeAttribute(a.name); }));
            if (!doc.body.textContent.trim() && !doc.body.querySelector('img,table')) throw known('This Word file has no readable content.');
            const page = makeEl('div', 'fp_doc'); page.append(...doc.body.childNodes);
            if (!alive()) return;
            body.replaceChildren(page);
        } else if (['xlsx', 'xls', 'xlsm', 'xlsb', 'ods'].includes(ext)) {
            await lib('xlsx', 'XLSX', 'Excel');
            const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }), tabs = makeEl('div', 'fp_tabs'), view = makeEl('div', 'fp_sheet');
            if (!wb.SheetNames.length) throw known('This Excel file has no sheets.');
            const show = name => { [...tabs.children].forEach(t => t.toggleAttribute('data-on', t.textContent === name)); view.replaceChildren(table(XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: false }))); };
            wb.SheetNames.forEach(n => { const t = makeEl('span', 'fp_tab', { textContent: n, tabIndex: 0 }); t.setAttribute('role', 'button'); t.onclick = () => show(n); t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n); } }; tabs.append(t); });
            if (!alive()) return;
            body.replaceChildren(tabs, view); show(wb.SheetNames[0]);
        } else if (ext === 'pptx') {
            await lib('jszip', 'JSZip', 'PowerPoint');
            const zip = await JSZip.loadAsync(await file.arrayBuffer());
            const names = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((x, y) => parseInt(x.match(/\d+/)[0]) - parseInt(y.match(/\d+/)[0]));
            if (!names.length) throw known('No slides were found in this PowerPoint file.');
            const wrap = makeEl('div', 'fp_doc');
            for (const [i, n] of names.entries()) {
                const xml = new DOMParser().parseFromString(await zip.files[n].async('string'), 'application/xml');
                const card = makeEl('div', 'fp_slide'); card.append(makeEl('div', 'fp_slide_no', { textContent: `Slide ${i + 1}` }));
                [...xml.getElementsByTagName('a:p')].forEach(p => { const t = [...p.getElementsByTagName('a:t')].map(x => x.textContent).join(''); if (t.trim()) card.append(makeEl('p', '', { textContent: t })); });
                wrap.append(card);
            }
            if (!alive()) return;
            body.replaceChildren(wrap);
        } else if (['odt', 'odp'].includes(ext)) {
            await lib('jszip', 'JSZip', 'OpenDocument');
            const zip = await JSZip.loadAsync(await file.arrayBuffer());
            const xml = new DOMParser().parseFromString(await zip.file('content.xml').async('string'), 'application/xml');
            const page = makeEl('div', 'fp_doc');
            [...xml.getElementsByTagName('*')].filter(n => n.nodeName === 'text:p' || n.nodeName === 'text:h').forEach(n => page.append(makeEl('p', '', { textContent: n.textContent })));
            if (alive()) body.replaceChildren(page);
        } else if (['zip', 'jar', 'apk', 'epub', 'mcaddon', 'mcpack', 'mcworld', 'vsix'].includes(ext)) {
            await lib('jszip', 'JSZip', 'archive');
            const zip = await JSZip.loadAsync(await file.arrayBuffer());
            listing(Object.values(zip.files).map(f => [f.name, f.dir ? '' : f._data?.uncompressedSize ?? '']));
        } else if (ext === 'tar') {
            listing(tarRows(new Uint8Array(await file.arrayBuffer())));
        } else if ((ext === 'gz' || ext === 'tgz') && window.DecompressionStream) {
            const bytes = new Uint8Array(await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
            if (ext === 'tgz' || /\.tar\.gz$/i.test(file.name)) listing(tarRows(bytes));
            else if (alive()) body.replaceChildren(makeEl('pre', 'fp_text', { textContent: new TextDecoder().decode(bytes.slice(0, 200000)) }));
        } else if (['tif', 'tiff', 'heic', 'heif', 'psd', 'tga'].includes(ext)) {
            await serverView(EP().imagePreview, FLD().imageEditor.file, 'img');
        } else if (PREVIEW_IMAGE_MIME[ext]) {
            copyBtn.hidden = true;
            const url = URL.createObjectURL(new Blob([file], { type: PREVIEW_IMAGE_MIME[ext] })); blobUrls.push(url);
            const img = makeEl('img', 'fp_img', { alt: file.name, decoding: 'async' });
            const shown = await new Promise(resolve => { img.onload = () => resolve(true); img.onerror = () => resolve(false); img.src = url; });
            if (!alive()) return;
            if (!shown) {
                const text = await file.text();
                if (text.trim() && !/\u0000/.test(text.slice(0, 4000))) { copyBtn.hidden = false; body.replaceChildren(makeEl('pre', 'fp_text', { textContent: text })); return; }
                throw known(`This file is named .${ext} but it is not a readable image, so it cannot be shown. ${usable}`);
            }
            const wrap = makeEl('div', 'fp_img_wrap'); wrap.append(img);
            body.replaceChildren(wrap);
        } else if (PREVIEW_MEDIA_MIME[ext]) {
            copyBtn.hidden = true;
            const url = URL.createObjectURL(new Blob([file], { type: PREVIEW_MEDIA_MIME[ext] })); blobUrls.push(url);
            const isVideo = PREVIEW_MEDIA_MIME[ext].startsWith('video/');
            const el = makeEl(isVideo ? 'video' : 'audio', 'fp_media', { controls: !isVideo, preload: 'metadata' });
            let player = null;
            const playable = await new Promise(resolve => {
                if (isVideo) {
                    player = makePlayer(el, { fill: true, spaces: true, download: true, name: file.name, onError: () => resolve(false) });
                    el.addEventListener('loadedmetadata', () => resolve(true));
                } else {
                    el.onloadedmetadata = () => resolve(true);
                    el.onerror = () => resolve(false);
                }
                el.src = url;
            });
            if (!alive()) return;
            if (!playable) {
                if (!isVideo) return hexView(`Your browser cannot play this .${ext} audio.`);
                note('Converting the video so your browser can play it…');
                return serverView(EP().videoPreview, FLD().clipper.file, 'video');
            }
            const wrap = makeEl('div', 'fp_img_wrap'); wrap.append(player || el);
            body.replaceChildren(wrap);
        } else if (pv.textExtensions.includes(ext) || file.type.startsWith('text/')) {
            const text = await file.text();
            if (!text.trim()) throw known('This file has no text in it.');
            if (/\u0000/.test(text.slice(0, 4000))) throw known('This looks like a binary file, not text, so it cannot be shown.');
            if (!alive()) return;
            body.replaceChildren(makeEl('pre', 'fp_text', { textContent: text }));
        } else await hexView(`There is no rich viewer for ${ext ? `.${ext}` : 'this kind of'} files.`);
    };
    const run = async () => {
        note('Opening preview…');
        try { await render(); fitTitle(); }
        catch (err) {
            fitTitle();
            if (!alive()) return;
            if (err.known && err.retry) showError(err.message, err.retry);
            else await hexView(err.known ? err.message : `This could not be opened as a .${ext || 'known'} file. It may be damaged or password-protected.`).catch(() => showError('The file could not be read.', false, err.message));
        }
    };
    run();
};
const historyFit = () => { const d = document.querySelector('main > details'); if (!d) return; d.style.marginBottom = '0px'; const rest = document.documentElement.scrollHeight - (d.getBoundingClientRect().top + window.scrollY) + parseFloat(getComputedStyle(d).marginTop || 0); const after = rest - d.offsetHeight, view = window.innerHeight; d.style.marginBottom = `${Math.ceil(rest <= view ? view - rest : !d.open && after < view ? view - after : 0)}px`; };
const sentenceLines = text => String(text).replace(/(?<!\b(?:e\.g|i\.e|vs|etc)\.)(?<=[.!?:])(["')\]]?)[ \t]+(?=\S)/g, '$1\n');
const colorSizes = (el, flow = false) => {
    el.classList.add('sent_lines');
    el.textContent = flow ? el.textContent.replace(/\s*\n\s*/g, ' ').trim() : sentenceLines(el.textContent);
    const re = /"[^"\n]*"|\bYour input:|\bLikely too heavy because of:|\bhigh resolution\b|\blarge size\b|\blong duration\b|\bslow, memory-hungry WEBM encoding\b|\bmany files\b|\b\d+ files\b|\d+(?=×\d)|(?<=×)\d+|\b(?:MP4|MOV|WEBM|MKV|AVI|MPEG)\b|(?<=\b(?:MP4|MOV|WEBM|MKV|AVI|MPEG) )output\b|Video (?:Clipper|Merger)|Image Editor|\bat (?:least|most)\b|(?:(?:was|were|is|are) )?(?:also )?not (?:added|a supported)\b|\bis empty\b|\balready added\b|\bleft unchanged\b|\bRemove\b|(?<![\w.])\d[\d,]*(?:\.\d+)?(?:\s?(GB|MB|KB|x|ms|seconds?|secs?|minutes?|mins?|fps|px|s|%))?(?!\w)/gi;
    const kinds = { gb: 'size', mb: 'size', kb: 'size', x: 'speed', ms: 'time', s: 'time', sec: 'time', secs: 'time', second: 'time', seconds: 'time', min: 'time', mins: 'time', minute: 'time', minutes: 'time' };
    const lineKinds = [[/^It was not added\b/, 'line_bad'], [/^To use it anyway\b/, 'line_good'], [/^(Add it there|Then send)\b/, 'line_tip']];
    const nodes = [];
    el.textContent.split('\n').forEach((line, i) => {
        if (i) nodes.push('\n');
        const parts = [];
        let last = 0, m;
        re.lastIndex = 0;
        while ((m = re.exec(line))) {
            const token = m[0];
            const cls = token[0] === '"' ? 'val_name' : /^(?:video |image editor)/i.test(token) ? 'val_tool' : /^at (?:least|most)$/i.test(token) ? 'val_limit' : /not (?:added|a supported)$|^is empty$/i.test(token) ? 'val_bad' : /^already added$/i.test(token) ? 'val_warn' : /^left unchanged$/i.test(token) ? 'val_good' : /^remove$/i.test(token) ? 'val_action' : /^your input:$/i.test(token) ? 'val_label' : /^likely too heavy/i.test(token) ? 'val_why' : /^high resolution$/i.test(token) || line[m.index + token.length] === '×' ? 'val_width' : line[m.index - 1] === '×' ? 'val_height' : /^large size$/i.test(token) ? 'val_size' : /^long duration$/i.test(token) ? 'val_time' : /files$/i.test(token) ? 'val_files' : /^output$/i.test(token) ? 'val_output' : /webm encoding$|^(?:mp4|mov|webm|mkv|avi|mpeg)$/i.test(token) ? 'val_format' : `val_${kinds[(m[1] || '').toLowerCase()] || 'num'}`;
            parts.push(line.slice(last, m.index), makeEl('span', cls, { textContent: token }));
            last = m.index + token.length;
        }
        parts.push(line.slice(last));
        const lineClass = lineKinds.find(([test]) => test.test(line))?.[1];
        if (lineClass) {
            const wrap = makeEl('span', lineClass);
            wrap.append(...parts);
            nodes.push(wrap);
        } else nodes.push(...parts);
    });
    el.replaceChildren(...nodes);
    return el;
};
const durNodes = (sec, legacy = false) => {
    sec = Math.max(0, Number(sec) || 0);
    const pair = (n, u) => [makeEl('strong', '', { textContent: n }), makeEl('em', '', { textContent: u })];
    if (legacy) {
        if (sec < 60) return pair(sec.toFixed(3), 'sec');
        const lm = Math.floor(sec / 60);
        return [...pair(String(lm), 'min'), ...pair((sec - lm * 60).toFixed(3), 'sec')];
    }
    sec = Math.floor(sec);
    if (sec < 60) return pair(String(sec), 'sec');
    const m = Math.floor(sec / 60);
    return [...pair(String(m), 'min'), ...pair(String(sec - m * 60), 'sec')];
};
const paintTime = (span, rows) => {
    delete span.dataset.end;
    span.style.display = 'inline-flex';
    span.replaceChildren(...rows.map(([key, label, sec]) => {
        const row = makeEl('span', `tm_${key}`);
        row.append(makeEl('small', '', { textContent: label }), ...durNodes(sec));
        return row;
    }));
};
const startTimer = span => {
    const start = performance.now(), paint = () => paintTime(span, [['total', 'Time elapsed', (performance.now() - start) / 1000]]);
    paint();
    timers.set(span, { id: setInterval(paint, 50), paint });
};
const stopTimer = span => {
    if (!timers.get(span)) return;
    clearInterval(timers.get(span).id);
    timers.get(span).paint?.();
    timers.delete(span);
};
const stampSpans = ({ date, time, ampm }) => { const clock = makeEl('span', ''); clock.append(makeEl('span', 'st_time', { textContent: time }), makeEl('span', 'st_ampm', { textContent: ampm })); return [makeEl('span', 'st_date', { textContent: date }), clock]; };
const planMoney = plan => plan.currency === 'INR' ? `Rs.${plan.price}` : new Intl.NumberFormat('en-US', { style: 'currency', currency: plan.currency, minimumFractionDigits: 0 }).format(plan.price);
const planSpan = days => days === 30 ? '1 month' : days === 7 ? '1 week' : days === 365 ? '1 year' : days === 1 ? '1 day' : `${days} days`;
const payChecks = () => {
    const get = id => document.getElementById(id), utr = get('plan_reference').value, payer = get('plan_payer').value.trim(), upi = get('plan_payer_upi').value.trim();
    return [
        ['plan_reference', !/^\d{12}$/.test(utr) ? `The UTR must be exactly 12 digits, and you have entered ${utr.length}. Copy it from your payment history.` : /^(\d)\1{11}$/.test(utr) ? 'The UTR cannot be one digit repeated. Copy it from your payment.' : ''],
        ['plan_payer', !/^[\p{L}\p{M} .'-]{2,60}$/u.test(payer) ? 'Enter the name on the paying UPI account (letters only, at least 2).' : ''],
        ['plan_payer_upi', !/^[\w.-]{2,100}@[a-z][a-z0-9.-]{1,63}$/i.test(upi) ? 'Enter the UPI ID you paid from, with @, for example name@bank.' : ''],
        ['plan_utr_agree', !get('plan_utr_agree').checked ? 'Please confirm you have verified the UTR.' : ''],
        ['plan_agree', !get('plan_agree').checked ? 'Please accept the no-refund policy.' : '']
    ].filter(([, text]) => text).map(([id, text]) => ({ id, text }));
};
const payHost = el => el.closest('.plan_field, .plan_check');
const planJump = (el, block = 'start') => {
    const target = el && !el.hidden ? el : document.getElementById('plan_panel');
    if (target) pageScroll(target, { behavior: 'instant', block });
};
const payErrorSet = (id, text) => {
    const el = document.getElementById(id), note = document.getElementById(`${id}_err`);
    note.hidden = !text;
    note.textContent = text || '';
    payHost(el).toggleAttribute('data-invalid', !!text);
    el.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (text) el.setAttribute('aria-describedby', note.id); else el.removeAttribute('aria-describedby');
};
const paintPayErrors = (problems, jump = false) => {
    const bad = new Map(problems.map(p => [p.id, p.text]));
    PAY_IDS.forEach(id => {
        if (jump && bad.has(id)) { const host = payHost(document.getElementById(id)); host.removeAttribute('data-invalid'); void host.offsetWidth; }
        payErrorSet(id, bad.get(id));
    });
    if (!jump || !problems.length) return;
    const first = document.getElementById(problems[0].id);
    pageScroll(payHost(first), { behavior: 'instant', block: 'center' });
    first.focus({ preventScroll: true });
};
const refreshPayError = id => {
    if (!payHost(document.getElementById(id)).hasAttribute('data-invalid')) return;
    payErrorSet(id, payChecks().find(p => p.id === id)?.text || '');
};
const planGenBusy = () => Object.values(aiSpaces).some(g => g.processing) || vcProcessing || mergerProcessing || ieProcessing;
const syncPlanLock = () => {
    const blocked = planOp || historyOp, generating = planGenBusy();
    ['plan_buy', 'plan_submit', 'plan_redeem'].forEach(id => { const button = document.getElementById(id); button.disabled = blocked || generating; button.title = generating ? 'Please wait until your generation finishes.' : ''; });
    ['plan_cancel', 'plan_cancel_confirm'].forEach(id => {
        const button = document.getElementById(id);
        button.disabled = blocked || generating;
        button.title = generating ? 'Please wait until your generation finishes before cancelling.' : '';
    });
};
const setPlanOp = value => {
    planOp = value;
    syncAuthHook?.();
    syncPlanLock();
};
const syncBuy = () => syncPlanLock();
const planAction = async (reference, payer, upiId) => {
    const res = await apiFetch(EP().subscribe, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [FLD().subscribe.reference]: reference, [FLD().subscribe.agree]: true, [FLD().subscribe.payer]: payer, [FLD().subscribe.upiId]: upiId, [FLD().subscribe.utrAgree]: true }) }, 'Could not start your plan.');
    showPlan(await res.json());
};
const cancelAction = async phrase => {
    const res = await apiFetch(EP().cancel, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [FLD().cancel.confirm]: phrase }) }, 'Could not cancel your subscription.');
    showPlan(await res.json());
    toast('Your subscription was cancelled. You are back on the free plan.', 5000);
};
const startAds = () => {
    const ads = cfg?.ads, slot = document.getElementById('ad_slot');
    if (adsStarted || !ads?.client || !ads?.slot) return;
    adsStarted = true;
    const script = Object.assign(document.createElement('script'), { async: true, crossOrigin: 'anonymous', src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ads.client)}` });
    const unit = Object.assign(document.createElement('ins'), { className: 'adsbygoogle' });
    unit.style.display = 'block';
    Object.entries({ 'data-ad-client': ads.client, 'data-ad-slot': ads.slot, 'data-ad-format': 'auto', 'data-full-width-responsive': 'true' }).forEach(([k, v]) => unit.setAttribute(k, v));
    const remove = makeEl('button', '', { type: 'button', textContent: 'Remove ads with Pro' });
    remove.dataset.scroll = 'plan_panel';
    slot.classList.add('ad_live');
    slot.replaceChildren(makeEl('small', '', { textContent: 'Advertisement' }), unit, remove);
    document.head.append(script);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (err) { console.warn('Ad could not be started:', err.message); }
};
const seenKey = payment => `AI_Hub_Payment_Seen_${payment.reference}_${payment.at}`;
const showPayment = plan => {
    const box = document.getElementById('plan_result'), payment = plan?.payment;
    let seen = false;
    try { seen = !!payment && !!localStorage.getItem(seenKey(payment)); } catch { }
    const show = !!payment && !seen && (payment.status !== 'pending' || !!payment.message) && (payment.status !== 'approved' || !!plan.paidUntil);
    const key = !plan ? undefined : show ? `${payment.reference}|${payment.status}|${!!payment.message}` : '';
    const changed = payKey !== undefined && key !== undefined && key !== payKey && show;
    if (plan) payKey = key; else payKey = undefined;
    box.hidden = !show;
    if (!show) return;
    const [title, text] = {
        approved: ['Payment accepted', `Payment ${payment.reference} was approved. Your Pro plan is active.`],
        rejected: ['Payment rejected', `Payment ${payment.reference} was not approved, so Pro was not activated.`],
        pending: ['Message about your payment', `Payment ${payment.reference} is still being verified.`]
    }[payment.status];
    box.dataset.status = payment.status;
    document.getElementById('plan_result_title').textContent = title;
    document.getElementById('plan_result_text').textContent = text;
    const note = document.getElementById('plan_result_message');
    note.hidden = !payment.message;
    note.textContent = payment.message ? `Message from the site owner: ${payment.message}` : '';
    const close = document.getElementById('plan_result_close');
    close.hidden = payment.status === 'pending';
    close.onclick = () => { try { localStorage.setItem(seenKey(payment), '1'); } catch { } box.hidden = true; planJump(); };
    if (changed) pageScroll(box, { behavior: 'instant', block: 'view' });
};
const showPlan = plan => {
    planNow = plan;
    const get = id => document.getElementById(id), paid = !!plan?.paidUntil, offer = !!plan && !paid && !plan.pending, charged = !!plan && plan.price > 0, left = plan ? Math.max(0, plan.free - plan.used) : 0;
    if (!offer || !charged) payOpen = false;
    get('ad_slot').hidden = paid;
    if (!paid && (plan || !auth?.currentUser)) startAds();
    get('plan_name').textContent = paid ? 'Pro plan' : 'Free plan';
    get('plan_status').textContent = !plan ? 'Sign in with Google to get your free AI generations.' : paid ? `Unlimited AI generations until ${new Date(plan.paidUntil).toLocaleDateString(undefined, { dateStyle: 'medium' })}` : plan.pending ? `Payment ${plan.pending} is being verified. ${left} free generations left.` : left ? `${left} of ${plan.free} free generations left` : 'You have used all your free generations';
    get('plan_meter').hidden = !plan || paid;
    get('plan_meter').replaceChildren(...Array.from({ length: Math.min(plan?.free || 0, 50) }, (_, i) => makeEl('span', i < left ? 'plan_left' : 'plan_used')));
    get('plan_offer').hidden = !offer;
    get('plan_redeem_box').hidden = !plan || paid;
    get('plan_price').textContent = plan ? `${planMoney(plan)} for ${planSpan(plan.periodDays)}` : '';
    get('plan_buy').hidden = !offer || (charged && payOpen);
    get('plan_buy').textContent = !charged ? 'Upgrade to Pro' : 'Buy Pro';
    if (!(offer && charged && payOpen)) paintPayErrors([]);
    get('plan_pay').hidden = !(offer && charged && payOpen);
    get('plan_amount').textContent = plan ? planMoney(plan) : '';
    get('plan_qr').hidden = !plan?.qr;
    if (plan?.qr) get('plan_qr').src = plan.qr;
    get('plan_upi').textContent = plan?.upiId ? `UPI ID: ${plan.upiId}` : '';
    ['plan_link', 'plan_url_copy'].forEach(id => { get(id).hidden = !plan?.upiLink; });
    if (plan?.upiLink) get('plan_link').href = plan.upiLink;
    get('plan_cancel').hidden = !paid || !get('plan_cancel_box').hidden;
    if (!paid) get('plan_cancel_box').hidden = true;
    if (paid) get('plan_cancel_text').textContent = `Pro ends immediately and you go back to the free plan (${left} of ${plan.free} free generations left). You will not get a refund for the remaining days of your ${planSpan(plan.periodDays)}.`;
    showPayment(plan);
    clearTimeout(planPoll);
    if (plan?.pending) planPoll = setTimeout(refreshPlan, 10000);
    syncBuy();
};
const refreshPlan = async () => {
    if (!cfg || !auth?.currentUser) return showPlan(null);
    try { showPlan(await (await apiFetch(EP().plan, {}, 'Could not load your plan.')).json()); }
    catch (err) {
        document.getElementById('plan_status').textContent = err.message;
        clearTimeout(planPoll);
        if (planNow?.pending) planPoll = setTimeout(refreshPlan, 10000);
    }
};
const bindPlan = () => {
    const get = id => document.getElementById(id), buy = get('plan_buy'), submit = get('plan_submit'), input = get('plan_reference'), agree = get('plan_agree'), payer = get('plan_payer'), upi = get('plan_payer_upi'), utrAgree = get('plan_utr_agree');
    input.oninput = () => { input.value = input.value.replace(/\D/g, '').slice(0, 12); refreshPayError('plan_reference'); };
    payer.oninput = () => refreshPayError('plan_payer');
    upi.oninput = () => refreshPayError('plan_payer_upi');
    utrAgree.onchange = () => refreshPayError('plan_utr_agree');
    agree.onchange = () => refreshPayError('plan_agree');
    const send = async () => {
        const problems = planNow?.price > 0 ? payChecks() : [];
        if (problems.length) return paintPayErrors(problems, true);
        setPlanOp(true);
        try { await planAction(input.value, payer.value.trim(), upi.value.trim()); input.value = payer.value = upi.value = ''; agree.checked = utrAgree.checked = false; paintPayErrors([]); planJump(get('plan_result')); }
        catch (err) { uiAlert(err.message, { title: 'Payment not submitted', tone: 'danger' }); }
        setPlanOp(false);
        syncBuy();
    };
    buy.onclick = () => {
        if (planNow?.price > 0 && !payOpen) { payOpen = true; showPlan(planNow); planJump(get('plan_pay'), 'view'); return; }
        send();
    };
    submit.onclick = send;
    get('plan_redeem_code').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); get('plan_redeem').click(); } };
    get('plan_redeem').onclick = async () => {
        const box = get('plan_redeem_code');
        if (!box.value) return uiAlert('Please type your redeem code first.', { title: 'No redeem code', tone: 'warn' });
        setPlanOp(true);
        try {
            const res = await apiFetch('AI_Hub_Redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: box.value }) }, 'Could not redeem the code.');
            showPlan(await res.json());
            box.value = '';
            planJump();
            uiAlert('You have redeemed the Pro plan for free.', { title: 'Pro plan activated' });
        } catch (err) { uiAlert(err.message, { title: 'Redeem failed', tone: 'danger' }); }
        setPlanOp(false);
    };
    get('plan_url_copy').onclick = () => navigator.clipboard.writeText(planNow?.upiLink || '').then(() => toast('Payment link copied.'), () => toast('Could not copy. Select the link and copy it yourself.'));
    get('plan_back').onclick = () => { payOpen = false; showPlan(planNow); planJump(); };
    get('plan_cancel').onclick = () => { get('plan_cancel_box').hidden = false; get('plan_cancel').hidden = true; planJump(get('plan_cancel_box'), 'view'); };
    get('plan_cancel_keep').onclick = () => { get('plan_cancel_box').hidden = true; get('plan_cancel').hidden = false; planJump(); };
    get('plan_cancel_confirm').onclick = async () => {
        const email = auth?.currentUser?.email;
        if (!email) return toast('Please sign in first.');
        const phrase = `All_In_One_AI_Hub ${email} Subscription Cancel`;
        const typed = await uiPrompt('To cancel your subscription, type the following exactly (case sensitive).', { title: 'Type to cancel your subscription', tone: 'danger', expected: phrase, okText: 'Cancel my subscription', cancelText: 'Keep Pro' });
        if (!await uiPhraseOk(typed, phrase, 'your subscription was not cancelled')) return;
        if (planOp || historyOp || planGenBusy()) return toast('Please wait until the running operation finishes, then try again.');
        setPlanOp(true);
        try { await cancelAction(phrase); planJump(); }
        catch (err) { get('plan_status').textContent = err.message; planJump(); }
        setPlanOp(false);
    };
};
const TOOL_ACTIONS = { clipper: 'trimming', merger: 'merging', imageEditor: 'image editing', imageEditorLoad: 'image loading', imageEditorEnhance: 'Auto Enhance', videoPreview: 'video preview', imagePreview: 'image preview' };
const toolOf = endpoint => Object.keys(TOOL_ACTIONS).find(key => cfg?.contract?.endpoints?.[key] === String(endpoint || '').split('?')[0].replace(/^\/+/, ''));
const mediaFacts = file => new Promise(resolve => {
    const video = file.type.startsWith('video/'), url = URL.createObjectURL(file), el = document.createElement(video ? 'video' : 'img');
    const done = () => { clearTimeout(timer); URL.revokeObjectURL(url); resolve({ side: Math.max(el.videoWidth || el.naturalWidth || 0, el.videoHeight || el.naturalHeight || 0), width: el.videoWidth || el.naturalWidth || 0, height: el.videoHeight || el.naturalHeight || 0, seconds: Number.isFinite(el.duration) ? el.duration : 0 }); };
    const timer = setTimeout(done, 3000);
    el[video ? 'onloadedmetadata' : 'onload'] = el.onerror = done;
    if (video) el.preload = 'metadata';
    el.src = url;
});
const heavyInput = async (tool, body) => {
    let files = body instanceof FormData ? [...body.values()].filter(v => v instanceof Blob) : [];
    if (!files.length) files = [tool.startsWith('imageEditor') ? ieCurrentFile : vcCurrentFile].filter(Boolean);
    if (!files.length) return '';
    const facts = await Promise.all(files.map(mediaFacts)), big = facts.reduce((a, b) => b.side > a.side ? b : a);
    const mb = files.reduce((sum, f) => sum + f.size, 0) / 1048576, seconds = facts.reduce((sum, f) => sum + f.seconds, 0);
    const format = body instanceof FormData && tool === 'clipper' ? String(body.get(FLD().clipper.format) || '') : '';
    const facts_text = [`${files.length > 1 ? `${files.length} files, ` : ''}${mb.toFixed(1)} MB`, big.side ? `${big.width}×${big.height}` : '', seconds ? `${Math.round(seconds)} seconds long` : '', /webm/i.test(format) ? 'WEBM output' : ''].filter(Boolean).join(', ');
    const heavy = [big.side >= 1920 && 'high resolution', mb >= 50 && 'large size', seconds >= 300 && 'long duration', /webm/i.test(format) && 'slow, memory-hungry WEBM encoding', files.length > 3 && 'many files'].filter(Boolean);
    return ` Your input: ${facts_text}.${heavy.length ? ` Likely too heavy because of: ${heavy.join(', ')}.` : ''}`;
};
const serverFault = async (tool, options, started) => {
    const network = message => Object.assign(new Error(message), { kind: 'network' });
    const server = message => Object.assign(new Error(message), { kind: 'server' });
    const health = `${API_ORIGIN}/AI_Hub_Health`, offline = 'Your device is offline. Check your internet connection, then try again.';
    const probe = init => fetch(health, { cache: 'no-store', signal: AbortSignal.timeout(8000), ...init });
    let alive = null;
    for (let i = 0; i < 6 && !alive; i++) {
        options?.signal?.throwIfAborted();
        if (!navigator.onLine) return network(offline);
        try { const res = await probe(); if (res.ok) alive = await res.json(); } catch { }
        if (!alive) await new Promise(done => setTimeout(done, 5000));
    }
    options?.signal?.throwIfAborted();
    const action = TOOL_ACTIONS[tool], advice = ' Try a shorter or smaller input, or a lower quality.';
    if (alive) {
        const restarted = alive.uptime * 1000 < Date.now() - started + 2000;
        if (alive.uptime !== undefined && !restarted) return network(`The connection was cut during ${action}, but the server did not restart. This is usually a brief network drop. Please try again.`);
        return server(`The server ${restarted ? 'crashed and restarted' : 'most likely crashed'} during ${action}, probably because it ran out of memory.${await heavyInput(tool, options?.body)}${advice}`);
    }
    try { await probe({ mode: 'no-cors' }); }
    catch { return network('Could not reach the server. Check your internet connection, then try again in a minute.'); }
    return server(`The server stopped responding during ${action} and is still down or restarting, probably because it ran out of memory.${await heavyInput(tool, options?.body)} Wait a minute before trying again.${advice}`);
};
const apiFetch = async (endpoint, options, fallback) => {
    let res;
    const headers = { 'X-Time-Zone': TIME_ZONE };
    if (auth?.currentUser) {
        try { headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`; }
        catch { }
    }
    options = { ...options, headers: { ...options?.headers, ...headers } };
    const tool = toolOf(endpoint), started = Date.now();
    try {
        res = await fetch(`${API_ORIGIN}/${String(endpoint || '').replace(/^\/+/, '')}`, options);
        if (tool && res.ok) res = new Response(await res.blob(), { status: res.status, headers: res.headers });
    }
    catch (err) {
        if (err?.name === 'AbortError') throw err;
        if (tool) throw await serverFault(tool, options, started);
        throw Object.assign(new Error('Could not reach the server. Check that it is running and your connection is working, then try again.'), { kind: 'network' });
    }
    if (Object.values(cfg?.contract?.endpoints?.generate || {}).includes(endpoint)) refreshPlan();
    if (!res.ok) {
        const error = (await res.json().catch(() => ({}))).error;
        if (tool && !error && [502, 503, 504].includes(res.status)) throw await serverFault(tool, options, started);
        if (tool && /ran out of memory/i.test(error || '')) throw Object.assign(new Error(`The server ran out of memory during ${TOOL_ACTIONS[tool]}.${await heavyInput(tool, options?.body)} Try a shorter or smaller input, or a lower quality.`), { status: res.status, kind: 'server' });
        throw Object.assign(new Error(error || fallback), { status: res.status });
    }
    return res;
};
const serverWake = async () => {
    const started = Date.now(), ping = async () => { try { return (await fetch(`${API_ORIGIN}/AI_Hub_Health`, { cache: 'no-store' })).ok; } catch { return false; } };
    let banner = null, tick = 0;
    const slow = setTimeout(() => {
        banner = makeEl('div', 'server_wake', { role: 'status' });
        const show = () => { banner.replaceChildren('⏳ Server is waking up after being idle. This can take about a minute (', makeEl('span', 'server_wake_time', { textContent: `${Math.round((Date.now() - started) / 1000)}s` }), ')'); };
        show();
        tick = setInterval(show, 1000);
        document.body.append(banner);
    }, 3000);
    let up = await ping(), delay = 3000;
    while (!up) {
        await new Promise(done => setTimeout(done, delay));
        delay = Math.min(delay * 1.5, 30000);
        up = await ping();
    }
    clearTimeout(slow);
    clearInterval(tick);
    if (!banner) return;
    banner.textContent = '✅ Server ready';
    banner.classList.add('ready');
    genAlert('Server', 'ready');
    setTimeout(() => banner.remove(), 5000);
};
const draftDb = () => draftOpen ||= new Promise((resolve, reject) => {
    const r = indexedDB.open('aihub_draft', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('d');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
});
const draftIO = async (mode, run) => {
    const tx = (await draftDb()).transaction('d', mode), req = run(tx.objectStore('d'));
    return new Promise((resolve, reject) => { tx.oncomplete = () => resolve(req?.result); tx.onerror = tx.onabort = () => reject(tx.error); });
};
const draftForms = () => [...document.querySelectorAll('form')].filter(form => form.id);
const draftFields = form => [...form.querySelectorAll('textarea, input, select')].filter(el => !['file', 'button', 'submit'].includes(el.type) && !el.readOnly && (el.id || /^opt_ctl_/.test(el.className)));
const draftFiles = id => {
    if (id === 'mv') return mergerItems.map(i => ({ file: i.file, speed: i.speed, duration: i.imageDuration }));
    const g = aiSpaces[id], list = id === 'vc' ? [vcCurrentFile] : id === 'ie' ? [ieCurrentFile] : g?.doc ? (g.file ? g.files : []) : [g?.file];
    return list.filter(file => file instanceof File).map(file => ({ file, ...(id === 'ie' ? { rot: ieRot, flipH: ieFlipH, flipV: ieFlipV } : {}) }));
};
const draftSave = async () => {
    const owner = draftOwner;
    if (!draftOn() || !owner || !draftDirty || draftBusy) return;
    try {
        const fields = {};
        draftForms().forEach(form => fields[form.id] = Object.fromEntries(draftFields(form).map(el => [el.id || el.className, el.type === 'checkbox' ? el.checked : el.value])));
        const typed = JSON.stringify([owner, fields]);
        if (typed !== draftLast) {
            await draftIO('readwrite', s => s.put({ at: Date.now(), fields }, `${owner}|fields`));
            draftLast = typed;
        }
        for (const { id } of draftForms()) {
            const items = draftFiles(id), sig = JSON.stringify(items.map(({ file, ...rest }) => [file.name, file.size, file.lastModified, rest]));
            if (sig === draftSigs[id] || (!items.length && draftSigs[id] === undefined)) continue;
            await draftIO('readwrite', s => items.length ? s.put(items, `${owner}|files|${id}`) : s.delete(`${owner}|files|${id}`));
            draftSigs[id] = sig;
        }
    } catch { }
};
const draftClear = async () => {
    const owner = draftOwner;
    draftOwner = null;
    try { await draftIO('readwrite', s => s.delete(IDBKeyRange.bound(`${owner}|`, `${owner}|\uffff`))); } catch { }
};
const draftWait = async ready => { for (let i = 0; i < 300 && !ready(); i++) await new Promise(r => setTimeout(r, 200)); return ready(); };
const draftRestore = async owner => {
    if (!draftOn()) return;
    draftBusy = true;
    let restored = false;
    try {
        await draftWait(() => cfg);
        const saved = await draftIO('readonly', s => s.get(`${owner}|fields`));
        if (saved && Date.now() - saved.at < DRAFT_MAX_AGE_MS) await Promise.all(draftForms().map(async form => {
            const id = form.id, values = saved.fields[id] || {}, items = await draftIO('readonly', s => s.get(`${owner}|files|${id}`)) || [];
            const typed = draftFields(form).some(el => (el.type === 'textarea' || el.classList.contains('url_input')) && el.value);
            if (typed || draftFiles(id).length) return;
            const input = form.querySelector('input[type="file"]');
            if (items.length && input) {
                draftSigs[id] = 'restored';
                const dt = new DataTransfer();
                items.forEach(i => dt.items.add(i.file));
                input.files = dt.files;
                input.dispatchEvent(new Event('change', { bubbles: true }));
                if (await draftWait(() => draftFiles(id).length >= items.length && (id !== 'ie' || ieDims) && (id !== 'vc' || vcDuration))) restored = true;
                if (id === 'mv') mergerItems.forEach((item, n) => { if (items[n]) { item.speed = items[n].speed; item.imageDuration = items[n].duration; if (item.input) item.input.value = String(item.kind === 'video' ? item.speed : item.imageDuration); } });
                if (id === 'ie' && ieDims) {
                    for (let n = 0; n < (items[0].rot || 0) / 90; n++) ieTurn(1);
                    if (items[0].flipH) ieFlip(ieRot % 180 === 0);
                    if (items[0].flipV) ieFlip(ieRot % 180 !== 0);
                }
            }
            draftFields(form).forEach(el => {
                const value = values[el.id || el.className];
                if (value === undefined || (el.tagName === 'SELECT' && ![...el.options].some(o => o.value === value))) return;
                if (el.type === 'checkbox' ? el.checked === value : el.value === value) return;
                if (el.type === 'checkbox') el.checked = value; else el.value = value;
                restored = true;
                if (!el.classList.contains('url_input')) ['input', 'change'].forEach(type => el.dispatchEvent(new Event(type, { bubbles: true })));
            });
        }));
    } catch { }
    draftBusy = false;
    if (restored) toast('Restored your unfinished inputs', 4000);
};
const draftUser = user => {
    const next = user?.uid || (draftSeen ? null : 'guest');
    if (user) draftSeen = true;
    if (next === draftOwner) return;
    draftOwner = next;
    draftSigs = {};
    if (next) draftRestore(next);
};
const draftOn = () => { try { return localStorage.getItem(DRAFT_PREF) === 'on'; } catch { return false; } };
const addPromptClear = () => document.querySelectorAll('textarea.prompt').forEach(area => {
    const btn = makeEl('button', 'prompt_clear', { type: 'button', textContent: '✖', title: 'Clear text' });
    btn.setAttribute('aria-label', 'Clear text');
    btn.onclick = () => {
        if (area.disabled || !area.value) return;
        area.value = '';
        ['input', 'change'].forEach(type => area.dispatchEvent(new Event(type, { bubbles: true })));
        area.focus();
    };
    const copy = makeEl('button', 'prompt_copy', { type: 'button', textContent: '⧉ Copy', title: 'Copy text' }), tools = makeEl('div', 'prompt_tools');
    copy.onclick = async () => { if (area.value) toast(await copyText(area.value) ? 'Text copied' : 'Copy failed', 2000); };
    tools.append(copy, btn);
    area.before(tools);
});
const addDraftToggle = () => {
    const label = makeEl('label', 'draft_toggle'), box = makeEl('input', '', { type: 'checkbox', checked: draftOn() });
    box.onchange = async () => {
        try { localStorage.setItem(DRAFT_PREF, box.checked ? 'on' : 'off'); }
        catch { box.checked = false; return toast('Your browser is blocking local storage', 4000); }
        draftSigs = {};
        draftLast = '';
        if (box.checked) { draftDirty = true; await draftSave(); }
        else try { await draftIO('readwrite', s => s.clear()); } catch { }
        toast(box.checked ? 'Inputs will be saved on this device' : 'Saved inputs removed from this device', 3000);
    };
    label.append(box, makeEl('span', '', { textContent: 'Keep my inputs after reload' }));
    label.title = 'Saves typed text and uploaded files on this device only';
    const side = makeEl('div', '', { id: 'header_side' }), user = document.querySelector('header > #user');
    user.before(side);
    side.append(user, label);
};
const draftStart = () => {
    addPromptClear();
    addDraftToggle();
    ['input', 'change', 'click', 'drop', 'paste'].forEach(type => document.addEventListener(type, e => { if (e.isTrusted) draftDirty = true; }, true));
    document.addEventListener('visibilitychange', () => draftSave());
    setInterval(draftSave, 1000);
};
const outputFileName = (label, ext, when) => {
    const d = new Date(when || Date.now()), h = d.getHours();
    const clean = t => String(t).replace(/[\\/:*?"<>|\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim();
    return `All_In_One_AI_Hub - ${clean(typeof acct !== 'undefined' && acct.user?.email || '').replace(/\s/g, '') || 'Guest'}, ${clean(String(label).replace(/\s*(?:->|=>|→|>)\s*/g, ' to ')) || 'Output'}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}, ${String(h % 12 || 12).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}${h < 12 ? ' am' : ' pm'}.${ext}`;
};
const mediaName = (label, file, isImage) => mime => file?.name || outputFileName(label, getExtension(mime || file?.type || '', isImage));
const tsLabel = ms => {
    const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000), x = Math.round(ms % 1000);
    return `${h}h_${m}m_${s}s_${x}ms`;
};
const mergerLabel = items => {
    const dur = items.filter(i => i.kind === 'image').map(i => `${+i.imageDuration}s`);
    const spd = items.filter(i => i.kind === 'video').map(i => `${+i.speed}x`);
    const parts = [];
    if (dur.length) parts.push(`Duration ${dur.join('_')}`);
    if (spd.length) parts.push(`Speed ${spd.join('_')}`);
    return `Merged Video (${parts.join(', ')})`;
};
const mergedNameLabel = items => {
    const same = list => list.length > 0 && list.every(v => v === list[0]);
    const dur = items.filter(i => i.kind === 'image').map(i => +i.imageDuration);
    const spd = items.filter(i => i.kind === 'video').map(i => +i.speed);
    const parts = [];
    if (same(dur)) parts.push(`Image Duration ${dur[0]}s`);
    if (same(spd)) parts.push(`Video Speed ${spd[0]}x`);
    return parts.length ? `Merged Video (${parts.join(', ')})` : 'Merged Video';
};
const need = () => {
    if (!cfg) throw Object.assign(new Error('The server settings could not be loaded, \nso this action is unavailable. Make sure the backend is running, \nthen reload the page.'), { kind: 'network' });
    return cfg;
};
const EP = () => need().contract.endpoints;
const FLD = () => need().contract.fields;
const getExtension = (mime, isImage) => (cfg?.formats.find(f => f.mime === mime) || null)?.extensions[0] || cfg?.fallbackExtensions?.[isImage ? 'image' : 'video'] || 'bin';
const responseExt = (res, blob, isImage) => {
    let name = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(res.headers.get('Content-Disposition') || '')?.[1] || '';
    try { name = decodeURIComponent(name); } catch { }
    return /\.([A-Za-z0-9]{1,8})$/.exec(name)?.[1].toLowerCase() || getExtension(blob.type, isImage);
};
const mediaKindOf = file => {
    const main = (file.type || '').split('/')[0];
    if (main === 'image' || main === 'video') return main;
    return cfg?.formats.find(f => f.extensions.includes((/\.([^.]+)$/.exec(file.name)?.[1] || '').toLowerCase()))?.kind || null;
};
const sniffClient = async file => {
    const b = new Uint8Array(await file.slice(0, 512).arrayBuffer());
    const hex = (at, n) => [...b.subarray(at, at + n)].map(x => x.toString(16).padStart(2, '0')).join(''), str = (at, n) => String.fromCharCode(...b.subarray(at, at + n));
    const u32 = at => b.length >= at + 4 ? (b[at] | b[at + 1] << 8 | b[at + 2] << 16 | b[at + 3] << 24) >>> 0 : null;
    return cfg.formats.find(f => f.signatures?.some(sig => sig.every(({ at, hex: h, u32le, notAscii, within, ascii }) => {
        if (h) return hex(at, h.length / 2) === h;
        if (u32le) return u32le.includes(u32(at));
        if (notAscii) return !notAscii.some(t => str(at, t.length) === t);
        return within ? str(at, within).includes(ascii) : str(at, ascii.length) === ascii;
    }))) || null;
};
const kindNoun = k => k === 'image' ? 'an image' : 'a video';
const inputProblem = async (file, kinds) => {
    if (!file?.size) return 'It is empty.';
    if (!cfg?.formats?.some(f => f.signatures)) return kinds.includes(mediaKindOf(file)) ? '' : `It is not ${kinds.map(kindNoun).join(' or ')}.`;
    let found = null;
    try { found = await sniffClient(file); } catch { return 'It could not be read.'; }
    if (!found) return `Its contents are not a real ${kinds.join(' or ')} file in a supported format, whatever its name says.`;
    return kinds.includes(found.kind) ? '' : `It is ${kindNoun(found.kind)}, but ${kinds.map(kindNoun).join(' or ')} is needed here.`;
};
const mediaDownload = async (url, nameFor) => {
    if (!url) return;
    if (/^(blob|data):/.test(url)) return saveUrl(url, nameFor(''));
    toast('Preparing download...');
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('bad status');
        const blob = await res.blob(), blobUrl = URL.createObjectURL(blob);
        saveUrl(blobUrl, nameFor(blob.type));
        setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
        toast('Download started');
    } catch {
        toast('The host blocked a direct download, so it opened in a new tab');
        window.open(url, '_blank', 'noopener');
    }
};
const isHttps = u => /^https:\/\//i.test(String(u || ''));
const copyMediaLink = async (url, what) => {
    if (!url) return toast('No link available');
    if (!(await copyText(url))) return toast('Copy failed');
    toast(/^blob:/.test(url) ? `${what} copied (temporary local link: it only works in this browser while this page stays open)` : `${what} copied`, /^blob:/.test(url) ? 4500 : 1800);
};
const displayableImage = async blob => {
    if (NATIVE_IMAGE.test(blob.type || '')) return blob;
    const probe = URL.createObjectURL(blob);
    try { const im = new Image(); im.src = probe; await im.decode(); if (im.naturalWidth > 0 && im.naturalHeight > 0) return blob; }
    catch { }
    finally { URL.revokeObjectURL(probe); }
    try {
        const fd = new FormData();
        fd.append(FLD().imageEditor.file, blob instanceof File ? blob : new File([blob], 'image', { type: blob.type }));
        const out = await (await apiFetch(EP().imagePreview, { method: 'POST', body: fd }, 'Image preview failed.')).blob();
        return out.size ? out : blob;
    } catch { return blob; }
};
const loaderEl = (text, cls = '') => {
    const box = makeEl('div', `img_loader${cls ? ` ${cls}` : ''}`), dots = makeEl('span', 'ld_dots');
    dots.append(makeEl('i', ''), makeEl('i', ''), makeEl('i', ''));
    box.append(makeEl('span', 'ld_text', { textContent: text }), dots);
    const frame = text === 'Extracting preview';
    if (frame || text === 'Checking the new image' || text === 'Preparing your image') {
        const clock = makeEl('span', 'ld_clock'), start = Date.now();
        const part = (text, color) => { const el = makeEl('span', '', { textContent: text }); el.style.cssText = `color:${color};-webkit-text-fill-color:${color};font-weight:800`; return el; };
        const paint = sec => clock.replaceChildren(...(sec < 60 ? [[sec, 's']] : [[Math.floor(sec / 60), 'm '], [sec % 60, 's']]).flatMap(([n, unit]) => [part(n, frame ? '#ff6bd6' : '#ffd21f'), part(unit, frame ? '#5eead4' : '#7cc4ff')]));
        paint(0);
        let shown = false;
        box.append(clock);
        const tick = setInterval(() => {
            if (!box.isConnected) { if (shown || Date.now() - start > 60000) clearInterval(tick); return; }
            shown = true;
            const sec = Math.floor((Date.now() - start) / 1000);
            paint(sec);
        }, 250);
    }
    return box;
};
const readyImage = async (blob, raw = URL.createObjectURL(blob)) => {
    const shown = await displayableImage(blob), url = shown === blob ? raw : URL.createObjectURL(shown);
    let ok = false;
    try { const im = new Image(); im.src = url; await im.decode(); ok = im.naturalWidth > 0 && im.naturalHeight > 0; } catch { }
    return { raw, url, ok, converted: shown !== blob };
};
const loaderBeat = () => new Promise(r => setTimeout(r, 450));
const showDisplayable = (img, blob, onUrl, raw) => {
    img.dataset.pending = '1';
    readyImage(blob, raw).then(({ raw: full, url, converted }) => {
        if (converted) { img.dataset.fullSrc = full; if (onUrl) onUrl(url); }
        delete img.dataset.pending;
        img.src = url;
    });
};
const makeImageFrame = (img, opts = {}) => {
    const frame = makeEl('div', 'ip'), bar = makeEl('div', 'ip_bar');
    const spaces = !!opts.spaces;
    const linkOf = () => (typeof opts.link === 'function' ? opts.link() : opts.link) || (spaces ? '' : img.src);
    const copyB = btn('ip_btn', 'Copy Image URL', svg('link'));
    const openA = makeEl('a', 'ip_btn', { title: 'Open in New Tab', target: '_blank', rel: 'noopener', innerHTML: svg('tab') });
    const downB = btn('ip_btn', 'Download Image', svg('down'));
    openA.setAttribute('aria-label', 'Open in New Tab');
    const refresh = () => {
        const pub = !spaces || isHttps(linkOf());
        copyB.style.display = openA.style.display = pub ? '' : 'none';
        if (pub) openA.href = linkOf(); else openA.removeAttribute('href');
        bar.style.display = [...bar.children].some(c => c.style.display !== 'none') ? '' : 'none';
    };
    copyB.onclick = () => copyMediaLink(linkOf(), 'Image URL');
    downB.onclick = () => mediaDownload(img.dataset.fullSrc || img.src, mime => typeof opts.name === 'function' ? opts.name(mime) : opts.name || `image.${getExtension(mime, true)}`);
    if (spaces) {
        bar.append(copyB);
        if (opts.download) bar.append(downB);
        bar.append(openA);
        ['pointerenter', 'pointerdown', 'focusin'].forEach(ev => frame.addEventListener(ev, refresh));
        refresh();
    } else {
        openA.href = linkOf();
        openA.onpointerenter = openA.onfocus = () => { openA.href = linkOf(); };
        if (!opts.noSave) bar.append(copyB, downB);
        bar.append(openA);
    }
    const wait = loaderEl('Preparing image');
    const done = ok => {
        if (img.dataset.pending) return;
        if (ok) { frame.classList.remove('ip_wait'); wait.remove(); return; }
        wait.classList.add('ld_fail');
        wait.replaceChildren(makeEl('span', 'ld_text', { textContent: 'This image could not be displayed.' }));
    };
    img.addEventListener('load', () => setTimeout(() => done(img.naturalWidth > 0), 0));
    img.addEventListener('error', () => setTimeout(() => done(false), 0));
    frame.classList.add('ip_wait');
    frame.append(img, bar, wait);
    setTimeout(() => { if (img.complete && img.naturalWidth > 0) done(true); }, 0);
    return frame;
};
const renderBlob = async (outputEl, downloadBtn, blob, filename, tag, autoplay = false, onClose = null) => {
    const prep = tag === 'img' ? await readyImage(blob) : null;
    if (outputEl.objectUrl) URL.revokeObjectURL(outputEl.objectUrl);
    if (outputEl.previewUrl) { URL.revokeObjectURL(outputEl.previewUrl); delete outputEl.previewUrl; }
    const url = outputEl.objectUrl = prep ? prep.raw : URL.createObjectURL(blob);
    const result = { kind: tag === 'img' ? 'image' : 'video', blob, name: filename, mime: blob.type };
    const el = document.createElement(tag), link = () => result.hostedLink || null;
    if (prep?.converted) { outputEl.previewUrl = prep.url; el.dataset.fullSrc = url; }
    el.src = prep ? prep.url : url;
    if (tag === 'video') el.autoplay = autoplay;
    const wrap = makeEl('div', 'text_wrap');
    let shown = tag === 'video' ? makePlayer(el, { name: filename, link, spaces: true }) : makeImageFrame(el, { name: filename, link, spaces: true });
    if (onClose) {
        const closeWrap = makeEl('div', 'close_wrap'), x = makeEl('span', 'close_btn', { textContent: '✖', title: 'Remove this output' });
        x.onclick = onClose;
        closeWrap.append(shown, x);
        shown = closeWrap;
    }
    const outHead = makeEl('div', 'in_head');
    outHead.append(makeEl('span', 'wrap_text', { textContent: 'Your Output : ' }), makeEl('input', 'in_name', { type: 'text', value: filename, title: filename, readOnly: true }));
    wrap.append(outHead, shown);
    outputEl.replaceChildren(wrap);
    outputEl.result = result;
    downloadBtn.style.display = 'inline-flex';
    downloadBtn.onclick = () => saveUrl(url, filename);
};
const setDisabled = (el, disabled) => {
    if (!el) return;
    disabled = Boolean(disabled);
    if ('disabled' in el) el.disabled = disabled;
    else {
        if (disabled && el._savedTab === undefined && el.hasAttribute('tabindex')) el._savedTab = el.getAttribute('tabindex');
        if (el._savedTab !== undefined) el.setAttribute('tabindex', disabled ? '-1' : el._savedTab);
    }
    flag(el, 'disabled', disabled);
    el.setAttribute('aria-disabled', String(disabled));
};
const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch { }
    const focused = document.activeElement, area = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(area);
    area.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch { }
    area.remove();
    focused?.focus?.();
    return done;
};
const withTextBar = (el, getText, getName, noBar = false, ext = 'txt') => {
    const wrap = makeEl('div', 'tx');
    if (el.parentNode) el.replaceWith(wrap);
    if (!noBar) {
        const bar = makeEl('div', 'tx_bar');
        const copyB = btn('ip_btn', 'Copy text', svg('copy'));
        const downB = btn('ip_btn', 'Download text as file', svg('down'));
        copyB.onclick = async () => {
            if (!getText().trim()) return toast('Nothing to copy');
            toast((await copyText(getText())) ? 'Text copied' : 'Copy failed');
        };
        downB.onclick = () => {
            if (!getText().trim()) return toast('Nothing to download');
            const url = URL.createObjectURL(new Blob([getText()], { type: 'text/plain;charset=utf-8' }));
            saveUrl(url, outputFileName(getName(), ext));
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast('Download started');
        };
        bar.append(copyB, downB);
        wrap.append(bar);
    }
    wrap.append(el);
    return wrap;
};
const flashLabel = (btn, label, ms = 1400) => {
    if (!btn.label) btn.label = btn.textContent;
    btn.textContent = label;
    clearTimeout(btn._flash);
    btn._flash = setTimeout(() => btn.textContent = btn.label, ms);
};
const copyErrorBtn = getText => {
    const b = makeEl('span', 'copy_err', { textContent: 'Copy error' });
    b.tabIndex = 0;
    b.onclick = async e => { e.preventDefault(); e.stopPropagation(); flashLabel(b, (await copyText(getText())) ? 'Copied ✓' : 'Copy failed'); };
    b.onkeydown = async e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); flashLabel(b, (await copyText(getText())) ? 'Copied ✓' : 'Copy failed'); } };
    return b;
};
const closeBtn = onClose => {
    const b = makeEl('span', 'err_close', { textContent: '✕', title: 'Dismiss' });
    b.tabIndex = 0;
    b.setAttribute('role', 'button');
    b.setAttribute('aria-label', 'Close');
    const go = e => { e.preventDefault(); e.stopPropagation(); onClose(); };
    b.onclick = go;
    b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') go(e); };
    return b;
};
const clearInputNote = host => { host.inputNote?.remove(); host.inputNote = null; };
const setInputNote = (host, message) => {
    clearInputNote(host);
    if (!message) return;
    const note = makeEl('div', 'in_note');
    note.append(colorSizes(makeEl('span', 'in_note_msg', { textContent: message })), copyErrorBtn(() => message), closeBtn(() => clearInputNote(host)));
    host.actual.before(note);
    host.inputNote = note;
    revealNote(note);
};
const setPostNote = (host, key, text, kind = '', { retry = null, hint = '', retryLabel = 'Retry' } = {}) => {
    host.noteEls ||= {};
    host.noteEls[key]?.remove();
    delete host.noteEls[key];
    if (text) {
        if (!host.notes) { host.notes = makeEl('div', ''); host.time.after(host.notes); }
        const box = makeEl('div', `note_${kind || 'plain'}`);
        box.append(colorSizes(makeEl('span', '', { textContent: text })));
        if (hint) box.append(makeEl('span', 'note_hint sent_lines', { textContent: sentenceLines(hint) }));
        if (kind === 'error') box.append(copyErrorBtn(() => text));
        if (kind === 'error' && retry) {
            box.setAttribute('data-noclose', '');
            const go = e => { e.preventDefault(); e.stopPropagation(); retry(); };
            const rb = makeEl('span', 'retry_btn', { textContent: retryLabel, tabIndex: 0 });
            rb.setAttribute('role', 'button');
            rb.onclick = go;
            rb.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') go(e); };
            box.append(rb);
        } else {
            if (kind === 'error') box.append(closeBtn(() => setPostNote(host, key, '')));
            if (retry) {
                box.setAttribute('data-retry', '');
                box.tabIndex = 0;
                box.onclick = e => {
                    if (e.target.closest('.copy_err')) return;
                    if (String(getSelection()).trim() && box.contains(getSelection().anchorNode)) return;
                    retry();
                };
                box.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === box) { e.preventDefault(); retry(); } };
            }
        }
        host.notes.append(box);
        host.noteEls[key] = box;
    }
    if (host.notes) host.notes.hidden = !Object.keys(host.noteEls).length;
    if (text && (kind === 'error' || kind === 'info')) revealNote(host.noteEls[key]);
};
const clearPostNotes = host => Object.keys(host.noteEls || {}).forEach(key => setPostNote(host, key, ''));
const preGenError = (host, err, { hideTime = false } = {}) => {
    host.pending = null;
    clearPostNotes(host);
    if (hideTime) { host.time.style.display = 'none'; host.time.textContent = ''; }
    else {
        stopTimer(host.time);
        const tag = host.time.querySelector('small'), end = err?.kind === 'cancelled' ? 'cancelled' : 'failed';
        if (tag) { tag.textContent = end === 'cancelled' ? 'Cancelled after' : 'Failed after'; host.time.dataset.end = end; }
    }
    const e = err || {}, cancelled = e.kind === 'cancelled', auth = e.kind === 'auth' || e.status === 401;
    if (host.output.objectUrl) { URL.revokeObjectURL(host.output.objectUrl); delete host.output.objectUrl; }
    if (host.output.previewUrl) { URL.revokeObjectURL(host.output.previewUrl); delete host.output.previewUrl; }
    delete host.output.result;
    host.download.style.display = 'none';
    host.download.onclick = null;
    metaSpans(host.form).forEach(sp => sp.style.display = 'none');
    const card = makeEl('section', `out_error${cancelled ? '_info' : auth ? '_auth' : ''}`);
    const head = makeEl('div', ''), title = [[x => x.kind === 'cancelled', 'Cancelled'], [x => x.kind === 'auth' || x.status === 401, 'Sign in required'], [x => x.kind === 'input', 'Check your input'], [x => x.kind === 'network', 'Connection problem'], [x => x.kind === 'server', 'Server error'], [x => x.status === 413, 'File too large'], [x => x.status === 429, 'Too many requests'], [x => x.status === 501, 'Not available yet'], [x => x.status === 404, 'Service not found'], [x => x.status >= 500, 'Server error'], [x => x.status >= 400, 'Request could not be processed']].find(([test]) => test(e))?.[1] || 'Something went wrong', message = String(e.message || '').trim() || 'An unexpected error occurred.';
    head.append(makeEl('span', 'oe_label', { textContent: host.name }), makeEl('span', 'oe_title', { textContent: title }));
    if (e.status) head.append(makeEl('span', 'oe_code', { textContent: `HTTP ${e.status}` }));
    const body = makeEl('div', '');
    body.append(head, colorSizes(makeEl('div', 'oe_msg', { textContent: String(message).split(`${host.name} generation`).join(`${host.name.replace(/ /g, '\u00a0')}\u00a0generation`).split(host.name).join(host.name.replace(/ /g, '\u00a0')) })), makeEl('div', 'oe_hint sent_lines', { textContent: sentenceLines(cancelled ? 'Nothing was generated. You can start again whenever you like.' : auth ? 'Nothing was generated. Sign in with the button at the top, then press the action button again.' : 'Nothing was generated. Adjust your input and try again.') }));
    if (!cancelled) body.append(copyErrorBtn(() => `${host.name} - ${title}${e.status ? ` (HTTP ${e.status})` : ''}: ${message}`));
    card.append(makeEl('span', 'oe_icon', { textContent: cancelled ? 'i' : auth ? '🔒' : '!' }), body, closeBtn(() => { host.output.textContent = host.placeholder ?? ''; host.time.style.display = 'none'; host.time.textContent = ''; }));
    host.output.replaceChildren(card);
    if (cancelled) pageScroll(card, { behavior: 'instant', block: 'center' });
};
const markdownHtml = text => {
    const MD = { fence: /^(\s*)(`{3,}|~{3,})\s*([^\s`]*)[^`]*$/, heading: /^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/, hr: /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/, quote: /^ {0,3}>[ \t]?(.*)$/, list: /^(\s*)([-*+]|\d{1,9}[.)])[ \t]+(.*)$/, tableSep: /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/ };
    const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const mdBlocks = lines => {
        const out = [];
        let i = 0;
        const mdInlineBr = raw => {
            const stash = [];
            let s = String(raw).replace(/\u0000/g, '');
            s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, __, code) => `\u0000${stash.push(`<code>${escHtml(code.replace(/\n/g, ' '))}</code>`) - 1}\u0000`);
            s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|~>])/g, (_, ch) => `\u0000${stash.push(escHtml(ch)) - 1}\u0000`);
            s = s.replace(/!?\[([^\]\n]+)\]\(((?:[^\s()\u0000]|\([^\s()\u0000]*\))+)\)/g, (m, text, url) => /^(https?:\/\/|mailto:)/i.test(url) ? `\u0000${stash.push(`<a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer">${escHtml(text).replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w])__(?=\S)([\s\S]*?\S)__(?!\w)/g, '$1<strong>$2</strong>').replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>').replace(/\*(?=\S)([^*\n]*?\S)\*/g, '<em>$1</em>').replace(/(^|[^\w])_(?=\S)([^_\n]*?\S)_(?!\w)/g, '$1<em>$2</em>')}</a>`) - 1}\u0000` : m);
            s = s.replace(/\bhttps?:\/\/[^\s<>\u0000]+/g, m => {
                let url = m, tail = '';
                while (/[.,;:!?'")\]]$/.test(url)) { tail = url.slice(-1) + tail; url = url.slice(0, -1); }
                return url.length > 8 ? `\u0000${stash.push(`<a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer">${escHtml(url)}</a>`) - 1}\u0000` + tail : m;
            });
            s = escHtml(s).replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w])__(?=\S)([\s\S]*?\S)__(?!\w)/g, '$1<strong>$2</strong>').replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>').replace(/\*(?=\S)([^*\n]*?\S)\*/g, '<em>$1</em>').replace(/(^|[^\w])_(?=\S)([^_\n]*?\S)_(?!\w)/g, '$1<em>$2</em>');
            for (let n = 0; n < 4 && s.includes('\u0000'); n++) s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[i] ?? '');
            return s.replace(/\n/g, '<br>');
        };
        const mdSplitRow = row => {
            let r = row.trim();
            if (r.startsWith('|')) r = r.slice(1);
            if (r.endsWith('|') && !r.endsWith('\\|')) r = r.slice(0, -1);
            const cells = [];
            let cur = '';
            for (let k = 0; k < r.length; k++) {
                if (r[k] === '\\' && r[k + 1] === '|') { cur += '|'; k++; }
                else if (r[k] === '|') { cells.push(cur.trim()); cur = ''; }
                else cur += r[k];
            }
            cells.push(cur.trim());
            return cells;
        };
        while (i < lines.length) {
            const line = lines[i];
            let m;
            if (!line.trim()) { i++; continue; }
            if (MD.fence.test(line)) {
                const fm = MD.fence.exec(lines[i]), marker = fm[2];
                const body = [];
                let j = i + 1;
                while (j < lines.length && !new RegExp(`^\\s*${marker[0] === '`' ? '`' : '~'}{${marker.length},}\\s*$`).test(lines[j])) body.push(lines[j++].replace(new RegExp(`^ {0,${fm[1].length}}`), ''));
                out.push(`<div class="md_code"><div class="md_code_bar"><span>${escHtml((fm[3] || 'text').slice(0, 24))}</span><button type="button" class="tr_mini">Copy</button></div><pre><code>${escHtml(body.join('\n'))}</code></pre></div>`);
                i = j < lines.length ? j + 1 : j;
                continue;
            }
            if ((m = MD.heading.exec(line))) {
                out.push(`<h${m[1].length}>${mdInlineBr(m[2])}</h${m[1].length}>`);
                i++;
                continue;
            }
            if (MD.hr.test(line)) { out.push('<hr>'); i++; continue; }
            if (MD.quote.test(line)) {
                const quoted = [];
                while (i < lines.length && MD.quote.test(lines[i])) quoted.push(MD.quote.exec(lines[i++])[1]);
                out.push(`<blockquote>${mdBlocks(quoted)}</blockquote>`);
                continue;
            }
            if (lines[i].includes('|') && i + 1 < lines.length && MD.tableSep.test(lines[i + 1]) && mdSplitRow(lines[i]).length === mdSplitRow(lines[i + 1]).length) {
                let j = i + 2, rows = '';
                const heads = mdSplitRow(lines[i]), aligns = mdSplitRow(lines[i + 1]).map(c => /^:-+:$/.test(c) ? 'center' : /^-+:$/.test(c) ? 'right' : 'left');
                while (j < lines.length && lines[j].trim() && lines[j].includes('|') && !MD.fence.test(lines[j])) {
                    rows += `<tr>${heads.map((_, k) => `<td class="md_${aligns[k]}">${mdInlineBr((mdSplitRow(lines[j])[k] || '').replace(/<br\s*\/?>/gi, '\n'))}</td>`).join('')}</tr>`;
                    j++;
                }
                out.push(`<div class="md_table_wrap"><table><thead><tr>${heads.map((h, k) => `<th class="md_${aligns[k]}">${mdInlineBr(h.replace(/<br\s*\/?>/gi, '\n'))}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`);
                i = j;
                continue;
            }
            if (MD.list.test(line)) {
                const items = [];
                let j = i;
                while (j < lines.length) {
                    const line = lines[j], m = MD.list.exec(line);
                    if (m && !MD.hr.test(line)) {
                        items.push({ indent: m[1].replace(/\t/g, '    ').length, ordered: /\d/.test(m[2]), num: parseInt(m[2], 10), text: m[3], extra: '', kids: [] });
                        j++;
                    } else if (!line.trim()) {
                        let k = j + 1;
                        while (k < lines.length && !lines[k].trim()) k++;
                        const next = lines[k];
                        if (items.length && next !== undefined && ((MD.list.test(next) && !MD.hr.test(next)) || /^\s{2,}\S/.test(next))) j = k; else break;
                    } else if (items.length && /^\s+\S/.test(line)) {
                        if (MD.fence.test(line)) {
                            const fm = MD.fence.exec(lines[j]), marker = fm[2];
                            const body = [];
                            let k = j + 1;
                            while (k < lines.length && !new RegExp(`^\\s*${marker[0] === '`' ? '`' : '~'}{${marker.length},}\\s*$`).test(lines[k])) body.push(lines[k++].replace(new RegExp(`^ {0,${fm[1].length}}`), ''));
                            items[items.length - 1].extra += `<div class="md_code"><div class="md_code_bar"><span>${escHtml((fm[3] || 'text').slice(0, 24))}</span><button type="button" class="tr_mini">Copy</button></div><pre><code>${escHtml(body.join('\n'))}</code></pre></div>`;
                            j = k < lines.length ? k + 1 : k;
                        }
                        else { items[items.length - 1].text += '\n' + line.trim(); j++; }
                    } else break;
                }
                const stack = [{ indent: -1, kids: [] }];
                items.forEach(it => {
                    while (stack.length > 1 && it.indent <= stack[stack.length - 1].indent) stack.pop();
                    stack[stack.length - 1].kids.push(it);
                    stack.push(it);
                });
                const render = kids => {
                    let html = '', k = 0;
                    while (k < kids.length) {
                        const ordered = kids[k].ordered, group = [];
                        while (k < kids.length && kids[k].ordered === ordered) group.push(kids[k++]);
                        html += `<${ordered ? 'ol' : 'ul'}${ordered && Number.isFinite(group[0].num) && group[0].num !== 1 ? ` start="${group[0].num}"` : ''}>${group.map(it => {
                            const task = /^\[( |x|X)\][ \t]+/.exec(it.text);
                            return `<li${task ? ' class="md_task_item"' : ''}>${task ? `<span class="${task[1] === ' ' ? 'md_task' : 'md_task_done'}"></span>` : ''}${mdInlineBr((task ? it.text.slice(task[0].length) : it.text).replace(/^([^:\n*_`()\[\]]{1,40}):(?=\s+\S)/, '**$1:**'))}${it.extra}${it.kids.length ? render(it.kids) : ''}</li>`;
                        }).join('')}</${ordered ? 'ol' : 'ul'}>`;
                    }
                    return html;
                };
                out.push(render(stack[0].kids));
                i = j;
                continue;
            }
            const para = [line.trim()];
            i++;
            while (i < lines.length && lines[i].trim() && !(MD.fence.test(lines[i]) || MD.heading.test(lines[i]) || MD.hr.test(lines[i]) || MD.quote.test(lines[i]) || MD.list.test(lines[i]) || (lines[i].includes('|') && i + 1 < lines.length && MD.tableSep.test(lines[i + 1]) && mdSplitRow(lines[i]).length === mdSplitRow(lines[i + 1]).length))) para.push(lines[i++].trim());
            out.push(`<p${/^(?:\*\*[^*\n]+\*\*|__[^_\n]+__)$/.test(para.join('\n')) ? ' class="md_label"' : ''}>${mdInlineBr(para.join('\n'))}</p>`);
        }
        return out.join('');
    };
    try { return mdBlocks(String(text).replace(/\r\n?/g, '\n').split('\n')); } catch { return `<pre class="md_fallback">${escHtml(text)}</pre>`; }
};
const accountFetch = (endpoint, options = {}) => apiFetch(endpoint, options, 'Request failed.');
const discardJobOnServer = async token => {
    if (!token) return;
    try { await accountFetch(EP().discardJob, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [FLD().discardJob.token]: token }) }); } catch { }
};
const resetOutput = host => {
    if (host.pending && acct.user) loadHistory(acct.user.uid, { quiet: true });
    host.pending = null;
    host.rendered = false;
    clearPostNotes(host);
    host.time.style.display = 'none';
    host.time.textContent = '';
    if (host.output.objectUrl) { URL.revokeObjectURL(host.output.objectUrl); delete host.output.objectUrl; }
    if (host.output.previewUrl) { URL.revokeObjectURL(host.output.previewUrl); delete host.output.previewUrl; }
    delete host.output.result;
    host.download.style.display = 'none';
    host.download.onclick = null;
    metaSpans(host.form).forEach(sp => sp.style.display = 'none');
    host.output.textContent = host.placeholder ?? '';
};
const showBusy = (host, { title, kind = 'video', hint = ({ text: 'Your answer is being written. This usually takes a few seconds.', image: 'Images usually take a few seconds to a minute.', video: 'Videos can take several minutes. Please keep this tab open.' })[kind], steps = [] } = {}) => {
    const wrap = makeEl('div', `out_busy_${kind}`, { role: 'status' });
    wrap.setAttribute('aria-live', 'polite');
    const head = makeEl('div', 'ob_head'), name = makeEl('span', 'ob_title'), dots = makeEl('span', 'ob_dots');
    dots.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 4; i++) dots.append(makeEl('i', '', { textContent: '.' }));
    name.append(makeEl('span', 'ob_text', { textContent: title }), dots);
    head.append(makeEl('span', 'ob_ring'), name);
    let stage;
    if (kind === 'text') {
        stage = makeEl('div', 'tr_skeleton_lines');
        for (let i = 0; i < 6; i++) stage.append(makeEl('span', 'tr_line'));
    } else {
        stage = makeEl('div', 'ob_frame');
        stage.append(makeEl('span', 'ob_icon', { textContent: kind === 'image' ? '🖼️' : '🎬' }));
    }
    const bar = makeEl('div', 'ob_bar');
    bar.append(makeEl('span'));
    wrap.append(head, stage, makeEl('div', 'ob_status', { textContent: hint }), bar);
    if (steps.length) {
        const row = makeEl('div', 'ob_steps');
        steps.forEach(([phase, label], i) => { const chip = makeEl('span', 'ob_step', { textContent: label }); chip.dataset.phase = phase; flag(chip, 'on', !i); row.append(chip); });
        wrap.append(row);
    }
    host.output.replaceChildren(wrap);
};
const loadHistory = async (uid, { quiet = false, more = false } = {}) => {
    if (!quiet && !more) { acct.loading = true; acct.error = null; renderHistory(); }
    try {
        const data = await (await accountFetch(`${EP().history}${more && acct.next ? `?before=${acct.next}` : ''}`)).json();
        if (acct.user?.uid !== uid) return;
        const fresh = data.items || [];
        if (more) { acct.items = [...acct.items, ...fresh]; acct.next = data.nextBefore || null; }
        else {
            const keep = quiet && data.nextBefore ? acct.items.filter(x => x.createdAtMs < (fresh.length ? fresh[fresh.length - 1].createdAtMs : 0)) : [];
            acct.items = [...fresh, ...keep];
            if (!keep.length) acct.next = data.nextBefore || null;
            acct.legacy = data.legacy || null;
        }
        acct.error = null;
        if (!more) {
            acct.saving = Number(data.saving) || 0;
            clearTimeout(acct.savingTimer);
            if (acct.saving > 0) acct.savingTimer = setTimeout(() => { if (acct.user?.uid === uid) loadHistory(uid, { quiet: true }); }, (cfg?.limits?.saving?.pollSeconds || 3) * 1000);
        }
    } catch (err) {
        if (acct.user?.uid !== uid) return;
        acct.error = err.message || String(err);
    }
    acct.loading = false;
    renderHistory();
};
const toast = (message, ms = 1800) => {
    toastEl ||= document.body.appendChild(makeEl('div', '', { id: 'hc_toast' }));
    toastEl.textContent = message;
    toastEl.setAttribute('data-show', '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.removeAttribute('data-show'), ms);
};
const uiDialog = spec => new Promise(resolve => { uiDlg.queue.push({ spec, resolve }); if (!uiDlg.open) uiDialogNext(); });
const uiDialogNext = () => {
    const job = uiDlg.queue.shift();
    if (!job) { uiDlg.open = false; document.documentElement.classList.remove('ui_dlg_lock'); return; }
    uiDlg.open = true;
    genAlert('Action needed', 'attention');
    document.documentElement.classList.add('ui_dlg_lock');
    const { spec, resolve } = job, kind = spec.kind, tone = spec.tone || (kind === 'alert' ? 'info' : 'question');
    const paras = String(spec.message ?? '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
    const title = spec.title || (paras.length > 1 ? paras.shift() : ({ alert: 'Notice', confirm: 'Please confirm', prompt: 'Confirmation needed' })[kind]);
    const uid = `ui_dlg_${Math.random().toString(36).slice(2, 8)}`;
    const overlay = makeEl('div', 'ui_dlg_overlay', { id: `${uid}_overlay` }), box = makeEl('div', 'ui_dlg', { tabIndex: -1 });
    overlay.dataset.state = 'opening';
    box.dataset.tone = tone;
    box.setAttribute('role', kind === 'alert' ? 'alertdialog' : 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', `${uid}_title`);
    box.setAttribute('aria-describedby', `${uid}_body`);
    const head = makeEl('div', 'ui_dlg_head'), body = makeEl('div', 'ui_dlg_body', { id: `${uid}_body` }), foot = makeEl('div', 'ui_dlg_foot');
    head.append(makeEl('span', 'ui_dlg_icon', { textContent: ({ info: 'i', question: '?', warn: '!', danger: '!', success: '✓' })[tone] || 'i' }), makeEl('h3', 'ui_dlg_title', { id: `${uid}_title`, textContent: title }));
    paras.forEach(p => body.append(makeEl('p', '', { textContent: p })));
    const strict = kind === 'prompt' && !!spec.expected, blockedNote = 'Pasting, dragging and auto-filling are disabled. Please type it yourself, one character at a time.';
    if (strict) box.classList.add('ui_dlg_strict');
    let input = null, hint = null;
    if (kind === 'prompt') {
        if (spec.expected) {
            const phrase = makeEl('div', 'ui_dlg_phrase');
            phrase.dataset.text = spec.expected;
            phrase.setAttribute('role', 'img');
            phrase.setAttribute('aria-label', spec.expected);
            body.append(phrase);
        }
        input = makeEl('input', 'ui_dlg_input', { type: 'text', placeholder: spec.placeholder || 'Type it here', autocomplete: 'off', spellcheck: false });
        input.setAttribute('aria-label', 'Confirmation text');
        input.setAttribute('autocapitalize', 'off');
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('data-lpignore', 'true');
        input.setAttribute('data-1p-ignore', 'true');
        input.name = `confirm_${Math.random().toString(36).slice(2, 10)}`;
        hint = makeEl('p', 'ui_dlg_hint', { textContent: spec.expected ? 'Must match exactly (case sensitive).' : '' });
        body.append(input, hint);
        let prev = '', noteTimer = null;
        const refresh = () => {
            if (!spec.expected) return;
            const v = input.value, state = !v ? '' : v === spec.expected ? 'match' : 'wrong';
            input.dataset.state = hint.dataset.state = state;
            hint.textContent = !v ? 'Must match exactly (case sensitive).' : state === 'match' ? '✓ Matches' : 'Does not match yet. Check capitals, spaces and underscores.';
        };
        const note = msg => {
            hint.textContent = msg;
            input.dataset.state = hint.dataset.state = 'wrong';
            clearTimeout(noteTimer);
            noteTimer = setTimeout(refresh, 2600);
        };
        input.oninput = e => {
            if (strict && !e?.isComposing && input.value.length > prev.length + 1) { input.value = prev; return note(blockedNote); }
            prev = input.value;
            refresh();
        };
        if (strict) {
            input.addEventListener('beforeinput', e => { if (/^(insertFromPaste|insertFromPasteAsQuotation|insertFromDrop|insertFromYank|insertReplacementText)$/.test(e.inputType)) { e.preventDefault(); note(blockedNote); } });
            ['paste', 'drop'].forEach(t => input.addEventListener(t, e => { e.preventDefault(); note(blockedNote); }));
            ['copy', 'cut', 'dragstart', 'contextmenu'].forEach(t => box.addEventListener(t, e => e.preventDefault()));
            box.addEventListener('selectstart', e => { if (e.target !== input) e.preventDefault(); });
        }
    }
    const ok = makeEl('button', 'ui_dlg_btn ui_dlg_ok', { type: 'button', textContent: spec.okText || (kind === 'alert' ? 'OK' : kind === 'prompt' ? 'Continue' : 'Confirm') });
    const cancel = kind === 'alert' ? null : makeEl('button', 'ui_dlg_btn ui_dlg_cancel', { type: 'button', textContent: spec.cancelText || 'Cancel' });
    if (cancel) foot.append(cancel);
    foot.append(ok);
    box.append(head, body, foot);
    const cross = spec.dismissible === false ? null : makeEl('button', 'ui_dlg_x', { type: 'button', textContent: '✖', title: 'Close' });
    if (cross) { cross.setAttribute('aria-label', 'Close'); box.append(cross); }
    overlay.append(box);
    const cancelValue = kind === 'alert' ? undefined : kind === 'prompt' ? null : false, prevFocus = document.activeElement, inerted = [];
    let done = false;
    const finish = value => {
        if (done) return;
        done = true;
        document.removeEventListener('keydown', onKey, true);
        overlay.dataset.state = 'closing';
        resolve(value);
        const remove = () => {
            overlay.remove();
            inerted.forEach(el => { el.inert = false; });
            try { if (prevFocus?.isConnected && prevFocus.focus) prevFocus.focus({ preventScroll: true }); } catch { }
            uiDialogNext();
        };
        setTimeout(remove, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
    };
    const submit = () => finish(kind === 'prompt' ? input.value : kind === 'confirm' ? true : undefined);
    function onKey(e) {
        if (e.key === 'Escape') {
            e.preventDefault(); e.stopPropagation();
            if (spec.dismissible !== false) finish(cancelValue);
        }
        else if (e.key === 'Tab') {
            const items = [...box.querySelectorAll('button:not(:disabled), input')];
            if (!items.length) return;
            const first = items[0], last = items[items.length - 1];
            if (!box.contains(document.activeElement) || (e.shiftKey && document.activeElement === first)) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        else if (strict && (((e.ctrlKey || e.metaKey) && ['v', 'c', 'x'].includes(String(e.key).toLowerCase())) || (e.key === 'Insert' && (e.shiftKey || e.ctrlKey)))) e.preventDefault();
        else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); e.stopPropagation(); submit(); }
    }
    ok.onclick = submit;
    if (cancel) cancel.onclick = () => finish(cancelValue);
    if (cross) cross.onclick = () => finish(cancelValue);
    document.addEventListener('keydown', onKey, true);
    [...document.body.children].forEach(el => { if (el !== overlay && el.tagName !== 'SCRIPT' && !el.inert) { el.inert = true; inerted.push(el); } });
    document.body.append(overlay);
    void overlay.offsetWidth;
    overlay.dataset.state = 'open';
    (input || (kind === 'confirm' && (tone === 'danger' || tone === 'warn') ? cancel : ok)).focus({ preventScroll: true });
};
const uiAlert = (message, o = {}) => uiDialog({ kind: 'alert', message, ...o });
const uiConfirm = (message, o = {}) => uiDialog({ kind: 'confirm', message, ...o });
const uiPrompt = (message, o = {}) => uiDialog({ kind: 'prompt', message, ...o });
const uiPhraseOk = async (typed, phrase, outcome) => {
    if (typed === phrase) return true;
    if (typed !== null) await uiAlert(`The text you entered did not match the required phrase, so ${outcome}.\n\nNothing has been changed. If you still want to continue, please try again and type the phrase exactly as shown.`, { title: 'Text did not match', tone: 'warn' });
    return false;
};
const historyLocked = () => historyOp || vcProcessing || mergerProcessing || ieProcessing || vcH.loadingUrl || mvH.loadingUrl || ieH.loadingUrl || Object.values(aiSpaces).some(g => g.processing || g.loadingUrl);
const syncHistoryLock = () => {
    const locked = historyLocked();
    [history_clear, history_import, ...document.querySelectorAll('.hc_del')].forEach(b => { b.disabled = locked; b.title = locked ? HISTORY_LOCK_TIP : (b.classList.contains('hc_del') ? 'Delete this entry and its hosted files' : ''); });
    syncPlanLock();
    syncDeleteHook?.();
};
const inlineToggle = row => Object.assign(row, { row });
const withDownloadAll = list => {
    const rows = [...list.querySelectorAll('.hc_file')], box = makeEl('div', 'hc_files');
    const all = makeEl('button', 'fp_view_btn dl_all', { type: 'button', textContent: rows.length > 1 ? `⬇ Download All (${rows.length})` : '⬇ Download' });
    all.onclick = async () => {
        all.disabled = true;
        for (const row of rows) {
            await row.download();
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        all.disabled = false;
    };
    box.append(list, all);
    return box;
};
const fileRow = (label, link, auto = false) => {
    const row = makeEl('div', 'fc_row hc_file'), view = makeEl('button', 'fp_view_btn', { type: 'button', textContent: '👁 View' });
    view.onclick = async () => {
        try {
            const res = await fetch(link);
            if (!res.ok) throw new Error(res.status);
            openFilePreview(new File([await res.blob()], label), null, true);
        } catch { window.open(link, '_blank', 'noopener'); }
    };
    row.download = async () => {
        try {
            const res = await fetch(link);
            if (!res.ok) throw new Error(res.status);
            const url = URL.createObjectURL(await res.blob());
            makeEl('a', '', { href: url, download: label }).click();
            setTimeout(() => URL.revokeObjectURL(url), 60000);
        } catch { window.open(link, '_blank', 'noopener'); }
    };
    const title = makeEl('span', 'hc_prompt');
    title.append(...label.split(', ').flatMap((part, i, all) => [makeEl('span', 'fn_part', { textContent: i < all.length - 1 ? `${part},` : part }), ' ']));
    row.append(title, view);
    if (/^https:/i.test(link)) {
        const copy = makeEl('button', 'fp_view_btn', { type: 'button', textContent: '🔗 Copy URL', title: 'Copy the file link to paste into any space' });
        copy.onclick = async () => toast(await copyText(link) ? 'File link copied' : 'Copy failed', 3000);
        row.append(copy);
    }
    const ext = label.includes('.') ? label.split('.').pop().toLowerCase() : '';
    return inlineToggle(row, async () => {
        const res = await fetch(link);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return new File([await res.blob()], label);
    }, auto && (cfg?.limits?.files?.preview?.textExtensions || []).includes(ext));
};
const refreshSavedNotes = () => document.querySelectorAll('[data-history-key]').forEach(note => {
    const n = acct.numbers?.get(note.dataset.historyKey);
    if (n) note.dataset.seen = '1';
    const text = n ? `Saved to your account ✓ (Generation #${n})` : note.dataset.seen ? 'This result was deleted from your history.' : 'Saved to your account ✓';
    const span = note.querySelector('span');
    if (span && span.textContent !== text) span.textContent = text;
});
const renderHistory = () => {
    const historyBox = generation_history, tools = history_tools;
    historyBox.replaceChildren(tools);
    history_count.textContent = '';
    const showTools = (download, imp) => { history_download.hidden = !download; history_clear.hidden = !download; history_import.hidden = !imp; tools.hidden = !(download || imp); syncHistoryLock(); };
    showTools(false, false);
    const message = text => historyBox.append(makeEl('div', '', { id: 'history_msg', textContent: text }));
    if (!acct.user) return message('Please sign in to view your generation history.');
    showTools(false, true);
    if (acct.loading) return message('Loading your history...');
    if (acct.error) return message(`Could not load your history: ${acct.error}`);
    if (acct.saving > 0) historyBox.append(makeEl('div', 'history_saving', { textContent: `${acct.saving} new result${acct.saving === 1 ? ' is' : 's are'} still being saved to your history. ${acct.saving === 1 ? 'It' : 'They'} will appear here on ${acct.saving === 1 ? 'its' : 'their'} own.` }));
    const legacy = acct.legacy || {};
    const entries = [...(acct.items || []).map(e => ({ key: e.historyKey || e.id, kind: e.kind, e })), ...Object.entries(legacy.texts || {}).map(([key, e]) => ({ key, kind: 'text', group: 'texts', e: e || {} })), ...Object.entries(legacy.images || {}).map(([key, e]) => ({ key, kind: 'image', group: 'images', e: e || {} })), ...Object.entries(legacy.videos || {}).map(([key, e]) => ({ key, kind: 'video', group: 'videos', e: e || {} }))].map(x => {
        const m = /^(\d{2})\/(\d{2})\/(\d{4}), (?:Day - )?([^,]+), (\d{1,2}):(\d{2}):(\d{2})\s?(am|pm)$/i.exec(String(x.e.createdAt || ''));
        let stamp = null;
        if (m) {
            let h = Number(m[5]);
            const pm = m[8].toLowerCase() === 'pm';
            if (pm && h !== 12) h += 12;
            if (!pm && h === 12) h = 0;
            stamp = { date: `${m[1]}/${m[2]}/${m[3]}`, day: m[4].trim(), time: `${Number(m[5])}:${m[6]}:${m[7]}`, ampm: m[8].toLowerCase(), ms: new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), h, Number(m[6]), Number(m[7])).getTime() };
        }
        return { ...x, stamp, t: Number(x.e.createdAtMs) || stamp?.ms || 0, n: parseInt(String(x.key).replace(/[^\d]/g, ''), 10) || 0 };
    }).sort((a, b) => b.t - a.t || b.n - a.n);
    const counts = { text: 0, image: 0, video: 0 };
    const isDocEntry = e => /^(Document|File -> (Code|Document))$/.test(String(e?.type || ''));
    counts.document = 0;
    entries.forEach(x => { if (isDocEntry(x.e)) counts.document++; else counts[x.kind]++; });
    const cnt = (cls, n, word) => { const c = makeEl('span', cls); c.append(makeEl('strong', '', { textContent: n.toLocaleString() }), ` ${word}`); return c; };
    history_count.replaceChildren(cnt('history', entries.length, entries.length === 1 ? 'generation' : 'generations'), cnt('text', counts.text, 'text'), cnt('document', counts.document, counts.document === 1 ? 'document' : 'documents'), cnt('image', counts.image, counts.image === 1 ? 'image' : 'images'), cnt('video', counts.video, counts.video === 1 ? 'video' : 'videos'));
    showTools(entries.length > 0, true);
    acct.numbers = new Map(entries.map((x, i) => [x.key, entries.length - i]));
    refreshSavedNotes();
    if (!entries.length) return message('No history yet. Whatever you generate while signed in will appear here.');
    entries.forEach(({ kind, e, stamp, key, group }, i) => {
        const hcSection = (label, ...kids) => {
            const s = makeEl('section', /video/i.test(label) ? 'video' : /image/i.test(label) ? 'image' : 'text');
            s.append(makeEl('h4', '', { textContent: label }), ...kids);
            return s;
        };
        const mediaSection = (label, url, kind, fileLabel) => {
            if (kind === 'video') {
                const frame = makeEl('div', 'hc_player');
                const video = makeEl('video', '', { src: url.includes('#') ? url : `${url}#t=0.001`, preload: 'metadata', playsInline: true });
                video.disablePictureInPicture = false;
                video.addEventListener('loadedmetadata', () => { video.dataset.sized = '1'; });
                video.addEventListener('loadeddata', () => { video.dataset.ready = '1'; });
                frame.append(makePlayer(video, { preview: false, link: url, name: mime => outputFileName(fileLabel, getExtension(mime, false)), onError: () => frame.replaceWith(makeEl('div', 'hc_missing', { textContent: 'This video could not be loaded. Its link may have expired.' })) }));
                return hcSection(label, frame);
            }
            const media = makeEl('img', '', { src: url, alt: label, loading: 'lazy', referrerPolicy: 'no-referrer' });
            media.onload = () => {
                if (media.dataset.retried) return;
                if (![[0, 0]].some(([w, h]) => media.naturalWidth === w && media.naturalHeight === h)) return;
                media.dataset.retried = '1';
                media.src = `${url}${url.includes('?') ? '&' : '?'}r=${Date.now()}`;
            };
            const frame = makeImageFrame(media, { name: mime => outputFileName(fileLabel, getExtension(mime, true)) });
            const missing = () => frame.replaceWith(makeEl('div', 'hc_missing', { textContent: `This ${kind} could not be loaded. Its link may have expired.` }));
            media.onerror = async () => {
                if (media.dataset.converted) return missing();
                media.dataset.converted = '1';
                media.dataset.pending = '1';
                try {
                    const raw = await (await fetch(url, { referrerPolicy: 'no-referrer' })).blob(), shown = await displayableImage(raw);
                    if (shown === raw) return missing();
                    const conv = URL.createObjectURL(shown);
                    try { const im = new Image(); im.src = conv; await im.decode(); } catch { }
                    media.dataset.fullSrc = url;
                    delete media.dataset.pending;
                    media.src = conv;
                } catch { missing(); }
            };
            return hcSection(label, frame);
        };
        const isHttp = url => /^https?:\/\//i.test(url || '');
        const card = makeEl('article', 'history_card'), head = makeEl('div', 'hc_head'), name = e.type || 'Generated';
        const [inWord] = String(e.type || '').split(/\s*(?:->|→)\s*/);
        const ty = w => makeEl('span', /video/i.test(w) ? 'video' : /image/i.test(w) ? 'image' : /text/i.test(w) ? 'text' : /code|document/i.test(w) ? 'code' : /file/i.test(w) ? 'file' : 'tool', { textContent: /^code$/i.test(w || '') ? 'Document' : w || 'Generated' });
        const typeEl = makeEl('span', 'hc_type'), created = makeEl('span', 'hc_created'), took = makeEl('span', 'hc_took');
        if (/^(Document|File -> (Code|Document))$/.test(e.type)) typeEl.append(makeEl('span', 'code', { textContent: 'Document' }));
        else typeEl.append(ty(inWord), makeEl('i', '', { textContent: '→' }), ty(String(e.type || '').split(/\s*(?:->|→)\s*/)[1]));
        created.append(makeEl('small', '', { textContent: 'Created :' }), ...(stamp ? stampSpans(stamp) : [makeEl('span', 'st_date', { textContent: e.createdAt || '-' })]));
        took.append(makeEl('small', '', { textContent: 'Time Taken :' }), ...durNodes(e.time, /\./.test(String(e.time ?? ''))));
        if (e.hosting_retried) took.append(makeEl('small', 'hc_retried', { textContent: '(Hosting Retried)' }));
        head.append(makeEl('span', 'hc_serial', { textContent: `#${i + 1}` }), typeEl, created, took);
        const delId = e.id || null, delKey = !delId && group ? key : null;
        if (delId || delKey) {
            const del = makeEl('button', 'hc_del', { type: 'button', textContent: '🗑 Delete', title: 'Delete this entry and its hosted files' });
            del.onclick = async () => {
                if (historyLocked()) return toast(HISTORY_LOCK_TIP);
                if (!await uiConfirm('This permanently deletes the entry and its hosted files, except files that another history entry or user still uses. This cannot be undone.', { title: 'Delete this history entry?', tone: 'danger', okText: 'Delete' })) return;
                if (historyLocked()) return toast(HISTORY_LOCK_TIP);
                historyOp = true;
                syncHistoryLock();
                try {
                    const F = FLD().deleteHistory;
                    await accountFetch(EP().deleteHistory, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(delId ? { [F.id]: delId } : { [F.id]: delKey, [F.legacy]: group }) });
                    if (delId) acct.items = acct.items.filter(x => x.id !== delId);
                    else if (acct.legacy?.[group]) { const rest = { ...acct.legacy[group] }; delete rest[delKey]; acct.legacy = { ...acct.legacy, [group]: rest }; }
                    renderHistory();
                } catch (err) { toast(err.message); }
                finally { historyOp = false; syncHistoryLock(); }
            };
            if (historyLocked()) { del.disabled = true; del.title = HISTORY_LOCK_TIP; }
            head.append(del);
        }
        card.append(head);
        const inLink = e.input_video_link || e.input_image_link, inKind = e.input_video_link || /video/i.test(inWord || '') ? 'video' : 'image';
        if (isHttp(inLink)) card.append(mediaSection(`Input ${inKind}`, inLink, inKind, `${name} Input`));
        if (Array.isArray(e.input_files)) card.append(hcSection('Input files', (() => { const list = makeEl('div', 'hc_files'); list.append(...e.input_files.filter(f => isHttp(f.link)).map(f => fileRow(String(f.name), f.link))); return withDownloadAll(list); })()));
        if (e.input_file_name && !e.input_files) card.append(hcSection('Input file', makeEl('div', 'hc_prompt', { textContent: String(e.input_file_name) })));
        if (e.prompt) {
            const text = String(e.prompt);
            card.append(hcSection('Input prompt', withTextBar(makeEl('div', 'hc_prompt', { textContent: text }), () => text, () => `${name} Prompt`)));
        }
        if (e.settings) {
            const labels = { mode: 'Mode', model: 'Model', quality: 'Quality', duration: 'Duration', audio: 'Audio', resolution: 'Resolution' };
            const unit = (key, v) => /^\d+(?:\.\d+)?$/.test(v) ? `${v}${key === 'duration' ? 's' : key === 'audio' ? '' : 'p'}` : v;
            const unitOf = (key, e0) => unit(key, String(e0).replace(/^auto$/, 'Input size').replace(/^Default$/, key === 'duration' ? 'Full clip' : 'Default'));
            const box = makeEl('div', 'hc_prompt hc_settings');
            Object.keys(labels).filter(key => e.settings[key] !== undefined).forEach((key, n) => {
                if (n) box.append(makeEl('span', 'su_sep', { textContent: '•' }));
                const item = makeEl('span', `su_item su_${key}`);
                box.append(item);
                item.append(makeEl('span', 'su_label', { textContent: `${labels[key]}:` }), makeEl('span', 'su_value', { textContent: unitOf(key, e.settings[key]) }));
            });
            card.append(hcSection('Settings used', box));
        }
        if (kind === 'text') {
            const text = String(e.output_text || '');
            if (Array.isArray(e.output_files)) {
                const list = makeEl('div', 'hc_files');
                list.append(...e.output_files.filter(f => isHttp(f.link)).map((f, i, all) => fileRow(outputFileName(`${name}${all.length > 1 ? ` ${i + 1}` : ''}`, String(f.name).split('.').pop(), e.createdAtMs), f.link, all.length <= 3)));
                if (text !== e.output_files.map(f => f.name).join('\n')) card.append(hcSection('Textual Response', withTextBar(makeEl('div', 'tr_md', { innerHTML: markdownHtml(text) }), () => text, () => name)));
                card.append(hcSection('Output Files', withDownloadAll(list)));
            }
            else if ((e.type === 'File -> Code' || e.type === 'Document') && e.output_ext) {
                const ext = String(e.output_ext || 'txt').replace(/[^a-z0-9+#_-]/gi, '') || 'txt';
                {
                    const list = makeEl('div', 'hc_files');
                    list.append(fileRow(outputFileName(name, ext, e.createdAtMs), isHttp(e.link) ? e.link : URL.createObjectURL(new Blob([text], { type: 'text/plain' })), true));
                    card.append(hcSection('Output Files', withDownloadAll(list)));
                }
            }
            else card.append(hcSection('Textual Response', withTextBar(makeEl('div', 'tr_md', { innerHTML: markdownHtml(text) }), () => text, () => name)));
        }
        else if (isHttp(e.link)) card.append(mediaSection(kind === 'video' ? 'Output video' : 'Output image', e.link, kind, name));
        historyBox.append(card);
    });
    if (acct.next) {
        const more = makeEl('button', 'tr_raw', { type: 'button', textContent: 'Load more' });
        more.onclick = async () => { more.disabled = true; await loadHistory(acct.user.uid, { more: true, quiet: true }); };
        historyBox.append(more);
    }
};
const tsPart = el => { const v = Math.floor(Number(String(el.value).trim())); return Number.isFinite(v) && v > 0 ? v : 0; };
const tsToMs = ([h, m, s, ms]) => (tsPart(h) * 3600 + tsPart(m) * 60 + tsPart(s)) * 1000 + tsPart(ms);
const tsToSec = parts => tsToMs(parts) / 1000;
const msToTs = (total, [h, m, s, ms]) => {
    total = Math.max(0, Math.floor(total));
    h.value = Math.floor(total / 3600000);
    m.value = Math.floor(total % 3600000 / 60000);
    s.value = Math.floor(total % 60000 / 1000);
    ms.value = total % 1000;
};
const clipperRequest = async (file, extra, options, failMsg) => {
    const fld = FLD().clipper, send = useToken => {
        const fd = new FormData();
        if (useToken) fd.append(fld.fileToken, file.clipToken); else if (file) fd.append(fld.file, file);
        Object.entries(extra).forEach(([k, v]) => fd.append(k, v));
        return apiFetch(`${EP().clipper}?t=${Date.now()}`, { method: 'POST', body: fd, ...options }, failMsg);
    };
    while (file && !file.clipToken && clipperGate.has(file)) await clipperGate.get(file);
    const job = (async () => {
        let res;
        try { res = await send(!!file?.clipToken); }
        catch (err) { if (!(file?.clipToken && err?.status === 410)) throw err; file.clipToken = null; res = await send(false); }
        const tok = res.headers.get('X-Clip-Token');
        if (tok && file) file.clipToken = tok;
        return res;
    })();
    if (Boolean(file && !file.clipToken)) {
        const gate = job.then(() => { }, () => { });
        clipperGate.set(file, gate);
        gate.then(() => { if (clipperGate.get(file) === gate) clipperGate.delete(file); });
    }
    return job;
};
const runFramePreview = async (type, time) => {
    if (!vcCurrentFile) return;
    const box = vcPreview[type], token = ++vcPreviewSeq[type];
    vcPreviewCtl[type]?.abort();
    vcPreviewCtl[type] = new AbortController();
    let safe = time;
    if (type === 'end' && vcDuration > 0 && safe >= vcDuration - 0.05) safe = Math.max(0, vcDuration - 0.05);
    safe = Math.max(0, Math.floor(safe * 1000 + 1e-6) / 1000);
    delete box.result;
    box.replaceChildren(loaderEl('Extracting preview'));
    box.parentElement.querySelectorAll('.frame_routes span').forEach(s => s.style.display = 'none');
    try {
        const fld = FLD().clipper;
        const res = await clipperRequest(vcCurrentFile, { [fld.mode]: fld.modes.frame, [fld.timestamp]: safe }, { signal: vcPreviewCtl[type].signal }, 'Preview fetch failed'), blob = await res.blob();
        if (!blob.size) throw new Error('Empty blob returned');
        if (token !== vcPreviewSeq[type]) return;
        if (box.querySelector('img')?.src.startsWith('blob:')) URL.revokeObjectURL(box.querySelector('img').src);
        const name = outputFileName(mergerLabel(mergerItems), responseExt(res, blob, false));
        box.replaceChildren(makeImageFrame(makeEl('img', '', { src: URL.createObjectURL(blob), alt: `${type} frame` }), { name, spaces: true, download: true }));
        box.result = { kind: 'image', blob, name, mime: blob.type || (cfg?.formats.find(f => f.extensions.includes(responseExt(res, blob, true)))?.mime || '') };
        box.parentElement.querySelectorAll('.frame_routes span').forEach(s => s.style.display = 'inline-flex');
        vcPreviewAt[type] = Math.round(time * 1000);
        genAlert(`${type === 'start' ? 'Start' : 'End'} frame preview`, 'ready');
    } catch (err) { if (token !== vcPreviewSeq[type]) return; delete box.result; box.replaceChildren(colorSizes(makeEl('span', '', { textContent: err.status === 401 ? 'Sign in to preview video frames.' : `Preview unavailable: ${err.message}` }))); genAlert(`${type === 'start' ? 'Start' : 'End'} frame preview`, 'error'); }
};
const syncTimestamps = async (changed, { regenerate = true } = {}) => {
    if (!vcCurrentFile || !vcDuration || vcProcessing) return;
    const durMs = Math.floor(vcDuration * 1000 + 1e-6);
    const readMs = parts => Math.min(tsToMs(parts), durMs);
    if (durMs < 1) { msToTs(0, vcTs.start); msToTs(0, vcTs.end); return; }
    let s = readMs(vcTs.start), e = readMs(vcTs.end);
    if (changed === 'start') { if (s >= e) s = Math.max(0, e - 1); }
    else if (e <= s) e = Math.min(durMs, s + 1);
    if (s >= e) s = Math.max(0, e - 1);
    if (e <= s) e = Math.min(durMs, s + 1);
    msToTs(s, vcTs.start); msToTs(e, vcTs.end);
    if (!regenerate) return;
    const refresh = async (type, ms) => {
        const job = vcPreviewJob[type];
        if (job && job.ms === ms) return job.done;
        if (vcPreviewAt[type] !== ms) {
            const job = { ms: Math.round(ms / 1000 * 1000) };
            job.done = runFramePreview(type, ms / 1000).finally(() => { if (vcPreviewJob[type] === job) vcPreviewJob[type] = null; });
            vcPreviewJob[type] = job;
            await job.done;
        }
    };
    await refresh(changed, changed === 'start' ? s : e);
    await refresh(changed === 'start' ? 'end' : 'start', changed === 'start' ? e : s);
};
const mergerElement = item => mergerEls.get(item);
const updateArrowButtons = () => mergerItems.forEach((item, index) => {
    const el = mergerElement(item);
    if (!el) return;
    setDisabled(el.querySelector('.merger_up'), mergerProcessing || index === 0);
    setDisabled(el.querySelector('.merger_down'), mergerProcessing || index === mergerItems.length - 1);
});
const updateClearAllButton = () => {
    mv_clear_all.style.display = mergerItems.length ? 'inline-flex' : 'none';
    mv_global_video_speed_wrap.style.display = mergerItems.some(i => i.kind === 'video') ? 'inline-flex' : 'none';
    mv_global_image_duration_wrap.style.display = mergerItems.some(i => i.kind === 'image') ? 'inline-flex' : 'none';
    syncLocks(mvH);
};
const mergerLimit = kind => need().limits.merger[kind === 'speed' ? 'speed' : 'imageDuration'];
const mergerStep = kind => { return mergerLimit(kind).step === null ? 'any' : String(mergerLimit(kind).step); };
const mergerValid = (kind, raw) => {
    const lim = mergerLimit(kind), text = String(raw ?? '').trim(), typed = Number(text);
    if (!text || !Number.isFinite(typed)) return lim.default;
    const max = lim.max === null ? Infinity : lim.max, places = Number.isFinite(lim.decimalPlaces) && lim.decimalPlaces !== null ? Math.floor(lim.decimalPlaces) : null, grid = 10 ** (places ?? 0);
    let n = Math.min(Math.max(typed, lim.min), max);
    if (places !== null) {
        n = Math.round(n * grid) / grid;
        if (n < lim.min) n = Math.ceil(lim.min * grid - 1e-9) / grid;
        if (n > max) n = Math.floor(max * grid + 1e-9) / grid;
    }
    return n >= lim.min && n <= max ? n : lim.default;
};
const mergerCap = () => { const c = cfg?.limits?.merger?.maxInputs; return Number.isFinite(c) && c > 0 ? c : null; };
const mergerFullMsg = () => { const c = mergerCap(); return c !== null && mergerItems.length >= c ? `The Video Merger holds at most ${c} input${c === 1 ? '' : 's'}, and ${c === 1 ? 'it is' : `all ${c} are`} already added. Remove one before adding another.` : ''; };
const updateMergerLabels = () => mergerItems.forEach((item, index) => {
    const el = mergerElement(item);
    const serial = el?.querySelector('.merger_serial'), name = el?.querySelector('.merger_file_name');
    if (serial) serial.textContent = `${index + 1})`;
    if (name) name.value = item.file.name;
});
const moveMergerItem = (id, delta, focusClass) => {
    if (mergerProcessing) return;
    const from = mergerItems.findIndex(x => x.id === id), to = from + delta;
    if (from < 0 || to < 0 || to >= mergerItems.length) return;
    const movedItem = mergerItems[from], targetItem = mergerItems[to];
    [mergerItems[from], mergerItems[to]] = [targetItem, movedItem];
    const moved = mergerElement(movedItem), target = mergerElement(targetItem);
    if (moved && target) { delta > 0 ? target.after(moved) : target.before(moved); }
    updateMergerLabels();
    updateArrowButtons();
    const keep = moved?.querySelector(`.${focusClass}`);
    (keep && !keep.disabled ? keep : moved?.querySelector(focusClass === 'merger_up' ? '.merger_down' : '.merger_up'))?.focus({ preventScroll: true });
    moved?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
};
const genRunning = h => h.id === 'vc' ? vcProcessing : h.id === 'mv' ? mergerProcessing : h.id === 'ie' ? ieProcessing : !!aiSpaces[h.id]?.processing;
const syncLocks = h => {
    let genNow = false;
    try { genNow = genRunning(h); } catch { }
    if (genWasRunning[h.id] && !genNow) setTimeout(() => genAlert(h.name || 'Generation', genOutcome(h)), 0);
    genWasRunning[h.id] = genNow;
    const run = h.busy(), any = run || Boolean(h.loadingUrl), full = h === mvH && Boolean(mergerFullMsg());
    setDisabled(h.fileInput, any || full);
    setDisabled(h.urlInput, any || full);
    setDisabled(h.urlClear, any);
    h.lock?.(run, any);
    document.querySelectorAll(`span[id$="_to_${h.id}"]`).forEach(btn => setDisabled(btn, any || full));
    document.querySelectorAll(`span[id^="${h.id}_to_"]`).forEach(btn => setDisabled(btn, run));
    syncAuthHook?.();
};
const clipperPreviewReset = () => {
    ['start', 'end'].forEach(t => {
        vcPreviewSeq[t]++;
        vcPreviewJob[t] = null;
        vcPreviewCtl[t]?.abort();
        vcPreviewCtl[t] = null;
        vcPreview[t].querySelectorAll('img').forEach(img => { if (img.src?.startsWith('blob:')) URL.revokeObjectURL(img.src); });
        delete vcPreview[t].result;
    });
    vcPreview.start.innerHTML = 'Start Frame Preview';
    vcPreview.end.innerHTML = 'End Frame Preview';
    document.querySelectorAll('.frame_routes span').forEach(s => s.style.display = 'none');
    vcPreviewAt.start = vcPreviewAt.end = null;
};
const confirmReplace = (space, what = 'input') => uiConfirm(`${space} already has ${what}. Continuing will replace it.`, { title: 'Replace existing input?', tone: 'warn', okText: 'Replace', cancelText: 'Keep current' });
const clipperShortMsg = async file => {
    const min = cfg?.limits?.clipper?.minVideoSeconds;
    if (!min) return '';
    const duration = await new Promise(resolve => {
        const v = document.createElement('video'), url = URL.createObjectURL(file);
        let done = false, timer = null;
        const finish = d => { if (done) return; done = true; clearTimeout(timer); v.onloadedmetadata = v.onerror = null; v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); resolve(d); };
        timer = setTimeout(() => finish(NaN), 15000);
        v.preload = 'metadata'; v.muted = true;
        v.onloadedmetadata = () => finish(v.duration);
        v.onerror = () => finish(NaN);
        v.src = url;
    });
    if (!(Number.isFinite(duration) && duration < min)) return '';
    const secs = n => `${+n.toFixed(3)} second${Math.abs(n - 1) < 1e-9 ? '' : 's'}`;
    const lim = mergerLimit('speed'), max = lim.max === null ? Infinity : lim.max;
    const places = Number.isFinite(lim.decimalPlaces) ? Math.floor(lim.decimalPlaces) : 6, unit = 10 ** places;
    const speed = Math.floor(duration / min * unit + 1e-9) / unit;
    return `"${file.name}" is only ${secs(duration)} long. The Video Clipper needs at least ${secs(min)} to trim a video. It was not added.${speed >= lim.min && speed <= max ? ` To use it anyway, stretch it in the Video Merger: Add it there and set its speed to ${+speed.toFixed(places)}x (about ${secs(duration / speed)}). Then send the merged result to the Video Clipper.` : ' To use it anyway, merge it with other media in the Video Merger. Then send the merged result to the Video Clipper.'}`;
};
const loadClipperFile = async (file, onError, signal = null, { clipToken = null, confirmed = false, onShort = null } = {}) => {
    const say = msg => { try { onError?.(msg); } catch { } };
    if (vcProcessing) return say('Video Clipper is busy right now. Please wait.'), false;
    const vcVideoFile = file instanceof File ? file : null;
    if (!vcVideoFile || signal?.aborted) return false;
    const vcBad = await inputProblem(vcVideoFile, ['video']);
    if (vcBad) return say(`"${vcVideoFile.name}" is not a supported video file, so it was not added. ${vcBad} Your existing input was left unchanged.`), false;
    if (!vcVideoFile.size) return say(`"${vcVideoFile.name}" is empty, so it was not added. Your existing input was left unchanged.`), false;
    const shortMsg = await clipperShortMsg(vcVideoFile);
    if (signal?.aborted) return false;
    if (shortMsg) return (onShort ? (() => { try { onShort(shortMsg); } catch { } })() : say(shortMsg)), false;
    if (vcCurrentFile && !confirmed && !(await confirmReplace('Video Clipper', 'an input video'))) return null;
    let videoUrl = null, textWrap;
    try {
        const video = document.createElement('video');
        videoUrl = video.src = URL.createObjectURL(vcVideoFile);
        video.addEventListener('error', async () => { if (!(await fixVideo(video)) && vcCurrentFile === vcVideoFile) setInputNote(vcHost, 'Your browser could not read this video, so the trim controls and previews are unavailable for it.'); });
        const closeLabel = makeEl('span', 'close_btn', { textContent: '✖' });
        const closeWrap = makeEl('div', 'close_wrap');
        closeWrap.append(makePlayer(video, {
            spaces: true, download: true,
            name: mediaName('Video Clipper Input', vcVideoFile, false), onMeta: () => {
                if (vcCurrentFile !== vcVideoFile) return;
                vcDuration = Number.isFinite(video.duration) ? video.duration : 0;
                const secToTs = (sec, parts) => msToTs(Math.floor(sec * 1000 + 1e-6), parts);
                secToTs(0, vcTs.start);
                secToTs(vcDuration, vcTs.end);
                vcResetVolume();
                vcDims = video.videoWidth && video.videoHeight ? { w: video.videoWidth, h: video.videoHeight } : null;
                vcFillQuality();
                vc_trim_controls.style.display = 'flex';
                runFramePreview('start', 0).then(() => runFramePreview('end', tsToSec(vcTs.end)));
            }
        }), closeLabel);
        textWrap = makeEl('div', 'text_wrap');
        const inHead = makeEl('div', 'in_head');
        inHead.append(makeEl('span', 'wrap_text', { textContent: 'Your Input : ' }), makeEl('input', 'in_name', { type: 'text', value: vcVideoFile.name, title: vcVideoFile.name, readOnly: true }));
        textWrap.append(inHead, closeWrap);
        closeLabel.onclick = () => {
            if (vcProcessing || vcH.loadingUrl) return;
            clearInputNote(vcHost);
            vcActualInput.querySelectorAll('video').forEach(v => { if (v.src?.startsWith('blob:')) URL.revokeObjectURL(v.src); });
            vcCurrentFile = null;
            vcDuration = 0;
            vcDims = null;
            vc_file.value = '';
            vcActualInput.textContent = vcActualInput.ph;
            vc_trim_controls.style.display = 'none';
            clipperPreviewReset();
        };
    } catch (err) {
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        return say(`That video could not be prepared: ${err.message}`), false;
    }
    clearInputNote(vcHost);
    vcActualInput.querySelectorAll('video').forEach(v => { if (v.src?.startsWith('blob:')) URL.revokeObjectURL(v.src); });
    clipperPreviewReset();
    vcDuration = 0;
    vcDims = null;
    vc_trim_controls.style.display = 'none';
    vcCurrentFile = vcVideoFile;
    if (clipToken) vcVideoFile.clipToken = clipToken;
    vcActualInput.replaceChildren(textWrap);
    vc_file.value = '';
    scrollToInput(textWrap);
    return true;
};
const addMergerFile = async (file, onError, slot = null, signal = null) => {
    const release = slot || (() => { });
    try {
        const say = msg => { try { onError?.(msg); } catch { } };
        if (mergerProcessing) return say('Video Merger is busy right now. Please wait.'), false;
        const mergerFile = file instanceof File ? file : null;
        if (!mergerFile || signal?.aborted) return false;
        const fullMsg = mergerFullMsg();
        if (fullMsg) return say(`"${mergerFile.name}" was not added. ${fullMsg}`), false;
        const mvBad = await inputProblem(mergerFile, ['image', 'video']);
        if (mvBad) return say(`"${mergerFile.name}" is not a supported image or video file, so it was not added. ${mvBad}`), false;
        const fileKind = cfg?.formats?.some(f => f.signatures) ? (await sniffClient(mergerFile)).kind : mediaKindOf(mergerFile);
        if (!mergerFile.size) return say(`"${mergerFile.name}" is empty, so it was not added.`), false;
        clearInputNote(mvHost);
        const item = { id: `merger-${Date.now()}-${Math.random().toString(36).slice(2)}`, file: mergerFile, kind: fileKind, objectURL: URL.createObjectURL(mergerFile), speed: mergerValid('speed', mv_global_video_speed.value), imageDuration: mergerValid('duration', mv_global_image_duration.value) };
        release();
        mergerItems.push(item);
        try {
            if (mergerItems.length === 1) mvActualInput.textContent = '';
            const isVideo = item.kind === 'video';
            const block = makeEl('div', 'merger_item');
            mergerEls.set(item, block);
            const label = makeEl('div', 'merger_label');
            label.append(makeEl('span', 'merger_serial', { textContent: `${mergerItems.indexOf(item) + 1})` }), makeEl('input', 'merger_file_name', { type: 'text', value: item.file.name, readOnly: true }));
            const controls = makeEl('div', 'merger_controls');
            const valueInput = makeEl('input', `merger_${(isVideo ? 'speed' : 'duration')}_input`, { type: 'number', min: String(mergerLimit((isVideo ? 'speed' : 'duration')).min), step: mergerStep((isVideo ? 'speed' : 'duration')), value: String(isVideo ? item.speed : item.imageDuration) });
            if (mergerLimit((isVideo ? 'speed' : 'duration')).max !== null) valueInput.max = String(mergerLimit((isVideo ? 'speed' : 'duration')).max);
            item.input = valueInput;
            valueInput.onblur = () => {
                if ((isVideo ? 'speed' : 'duration') === 'speed') item.speed = mergerValid((isVideo ? 'speed' : 'duration'), valueInput.value); else item.imageDuration = mergerValid((isVideo ? 'speed' : 'duration'), valueInput.value);
                valueInput.value = String(mergerValid((isVideo ? 'speed' : 'duration'), valueInput.value));
            };
            valueInput.onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); };
            controls.append(makeEl('span', `merger_${(isVideo ? 'speed' : 'duration')}_label`, { textContent: isVideo ? 'Video Speed : x' : 'Image Duration (sec) :' }), valueInput);
            const button = (cls, text, onclick) => makeEl('button', cls, { type: 'button', textContent: text, onclick: e => { e.stopPropagation(); onclick(); } });
            controls.append(button('merger_up', '↑', () => moveMergerItem(item.id, -1, 'merger_up')), button('merger_down', '↓', () => moveMergerItem(item.id, 1, 'merger_down')), button('merger_close', '✖', () => {
                if (mergerProcessing || mvH.loadingUrl) return;
                const index = mergerItems.findIndex(x => x.id === item.id);
                if (index < 0) return;
                mergerElement(mergerItems[index])?.remove();
                if (mergerItems[index]?.objectURL) { URL.revokeObjectURL(mergerItems[index].objectURL); mergerItems[index].objectURL = null; }
                mergerItems.splice(index, 1);
                updateMergerLabels();
                updateClearAllButton();
                if (!mergerItems.length) mvActualInput.textContent = mvActualInput.ph;
                if (!mergerFullMsg()) { clearInputNote(mvHost); mvH.lastFailedUrl = null; }
            }));
            const itemMedia = makeEl(item.kind === 'image' ? 'img' : 'video', '', item.kind === 'image' ? {} : { src: item.objectURL });
            if (item.kind === 'image') showDisplayable(itemMedia, item.file, null, item.objectURL);
            if (isVideo) { itemMedia.preload = 'metadata'; itemMedia.addEventListener('loadedmetadata', () => { if (Number.isFinite(itemMedia.duration)) item.duration = itemMedia.duration; }); }
            const display = makeEl('div', 'merger_display');
            display.appendChild(isVideo ? makePlayer(itemMedia, { fill: true, spaces: true, download: true, name: mediaName('Video Merger Input', item.file, false) }) : makeImageFrame(itemMedia, { spaces: true, download: true, name: mediaName('Video Merger Input', item.file, true) }));
            const header = makeEl('div', 'merger_header');
            header.append(label, controls);
            block.append(header, display);
            mvActualInput.appendChild(block);
            updateMergerLabels();
            updateClearAllButton();
            const pinBottom = () => { if (block.isConnected && mergerItems[mergerItems.length - 1] === item) mvActualInput.scrollTop = mvActualInput.scrollHeight; };
            pinBottom();
            itemMedia.addEventListener('loadedmetadata', pinBottom, { once: true });
            itemMedia.addEventListener('load', pinBottom, { once: true });
            scrollToInput(block);
            return true;
        } catch (err) {
            mergerEls.get(item)?.remove();
            if (mergerItems.indexOf(item) >= 0) mergerItems.splice(mergerItems.indexOf(item), 1);
            if (item.objectURL) { URL.revokeObjectURL(item.objectURL); item.objectURL = null; }
            if (!mergerItems.length) mvActualInput.textContent = mvActualInput.ph;
            updateClearAllButton();
            return say(`"${mergerFile.name}" could not be added: ${err.message}`), false;
        }
    } finally { release(); }
};
const makeEditorView = () => {
    const stage = makeEl('div', '', { id: 'ie_stage' }), canvas = makeEl('canvas', '', { id: 'ie_canvas' }), box = makeEl('div', 'ie_crop_box'), loupe = makeEl('canvas', 'ie_loupe');
    box.dataset.h = 'move';
    ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(h => { const dot = makeEl('span', 'ie_handle'); dot.dataset.h = h; box.append(dot); });
    stage.append(canvas, box, loupe);
    return { stage, canvas, box, loupe };
};
const ieOriented = () => { const turned = ieRot % 180 !== 0; return { w: turned ? ieDims.h : ieDims.w, h: turned ? ieDims.w : ieDims.h }; };
const ieFilter = () => [[`brightness(${Math.max(0, 1 + Number(ie_brightness.value) / 100)})`, Number(ie_brightness.value) !== 0], [`contrast(${Math.max(0, 1 + Number(ie_contrast.value) / 100)})`, Number(ie_contrast.value) !== 0], [`saturate(${ie_gray.checked ? 0 : Math.max(0, 1 + Number(ie_saturation.value) / 100)})`, ie_gray.checked || Number(ie_saturation.value) !== 0], ['sepia(1)', ie_sepia.checked]].filter(([, on]) => on).map(([part]) => part).join(' ') || 'none';
const ieSyncAdjust = () => {
    ieSliders.forEach(sl => { const v = Number(sl.value); sl.nextElementSibling.textContent = `${v > 0 ? '+' : ''}${v}`; });
    ieView.canvas.style.filter = ieFilter();
};
const ieSyncCrop = () => {
    const o = ieOriented(), px = [ieCrop.x * o.w, ieCrop.y * o.h, ieCrop.w * o.w, ieCrop.h * o.h];
    Object.assign(ieView.box.style, { left: `${ieCrop.x * 100}%`, top: `${ieCrop.y * 100}%`, width: `${ieCrop.w * 100}%`, height: `${ieCrop.h * 100}%` });
    ieCropInputs.forEach((inp, i) => { inp.value = String(Math.round(px[i])); inp.max = String(i % 2 ? o.h : o.w); });
};
const ieDraw = () => {
    const turned = ieRot % 180 !== 0, pw = ieSource.naturalWidth, ph = ieSource.naturalHeight, cv = ieView.canvas, ctx = cv.getContext('2d');
    cv.width = turned ? ph : pw;
    cv.height = turned ? pw : ph;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.save();
    ctx.translate(cv.width / 2, cv.height / 2);
    ctx.rotate(ieRot * Math.PI / 180);
    ctx.scale(ieFlipH ? -1 : 1, ieFlipV ? -1 : 1);
    ctx.drawImage(ieSource, -pw / 2, -ph / 2, pw, ph);
    ctx.restore();
    ieSyncCrop();
    ieSyncAdjust();
    ieFillResolutions();
};
const ieSetCrop = (x, y, w, h) => {
    const o = ieOriented();
    ieCrop.w = Math.min(1, Math.max(Math.min(1, 16 / o.w), w));
    ieCrop.h = Math.min(1, Math.max(Math.min(1, 16 / o.h), h));
    ieCrop.x = Math.min(1 - ieCrop.w, Math.max(0, x));
    ieCrop.y = Math.min(1 - ieCrop.h, Math.max(0, y));
    ieSyncCrop();
    ieFillResolutions();
};
const ieRatio = () => {
    if (ie_aspect.value === 'free') return null;
    if (ie_aspect.value === 'original') { const o = ieOriented(); return o.w / o.h; }
    const [a, b] = ie_aspect.value.split(':').map(Number);
    return a / b;
};
const ieFitAspect = () => {
    const ratio = ieRatio();
    if (!ratio) return;
    const o = ieOriented(), cw = ieCrop.w * o.w, ch = ieCrop.h * o.h, cx = (ieCrop.x + ieCrop.w / 2) * o.w, cy = (ieCrop.y + ieCrop.h / 2) * o.h;
    const w = cw / ch > ratio ? ch * ratio : cw, h = cw / ch > ratio ? ch : cw / ratio;
    ieSetCrop((cx - w / 2) / o.w, (cy - h / 2) / o.h, w / o.w, h / o.h);
};
const ieReadCrop = () => {
    const o = ieOriented(), v = ieCropInputs.map(inp => Math.floor(Number(inp.value)) || 0);
    const x = Math.min(o.w - 1, Math.max(0, v[0])), y = Math.min(o.h - 1, Math.max(0, v[1]));
    ieSetCrop(x / o.w, y / o.h, Math.min(o.w - x, Math.max(1, v[2] || o.w)) / o.w, Math.min(o.h - y, Math.max(1, v[3] || o.h)) / o.h);
};
const ieDragTo = e => {
    if (!ieDrag) return;
    const o = ieOriented(), dx = (e.clientX - ieDrag.x) / ieDrag.rect.width, dy = (e.clientY - ieDrag.y) / ieDrag.rect.height, c = ieDrag.crop, m = ieDrag.mode, ratio = ieRatio();
    if (m === 'move') return ieSetCrop(c.x + dx, c.y + dy, c.w, c.h);
    const left = m.includes('w'), right = m.includes('e'), top = m.includes('n'), bottom = m.includes('s');
    if (ratio && (left || right) && (top || bottom)) {
        const ax = left ? c.x + c.w : c.x, ay = top ? c.y + c.h : c.y;
        const px = Math.min(1, Math.max(0, (left ? c.x : c.x + c.w) + dx)), py = Math.min(1, Math.max(0, (top ? c.y : c.y + c.h) + dy));
        const toRight = px >= ax, toBottom = py >= ay, roomX = (toRight ? 1 - ax : ax) * o.w, roomY = (toBottom ? 1 - ay : ay) * o.h;
        const wide = Math.min(Math.max(Math.abs(px - ax) * o.w, Math.abs(py - ay) * o.h * ratio, Math.min(16, roomX, roomY * ratio)), roomX, roomY * ratio), tall = wide / ratio;
        return ieSetCrop(toRight ? ax : ax - wide / o.w, toBottom ? ay : ay - tall / o.h, wide / o.w, tall / o.h);
    }
    const minW = Math.min(1, 16 / o.w), minH = Math.min(1, 16 / o.h);
    let x1 = c.x, y1 = c.y, x2 = c.x + c.w, y2 = c.y + c.h;
    if (left) x1 = Math.min(x2 - minW, Math.max(0, x1 + dx));
    if (right) x2 = Math.max(x1 + minW, Math.min(1, x2 + dx));
    if (top) y1 = Math.min(y2 - minH, Math.max(0, y1 + dy));
    if (bottom) y2 = Math.max(y1 + minH, Math.min(1, y2 + dy));
    ieSetCrop(x1, y1, x2 - x1, y2 - y1);
};
const ieTurn = dir => {
    const { x, y, w, h } = ieCrop, flipped = ie_aspect.value.includes(':') ? ie_aspect.value.split(':').reverse().join(':') : '';
    ieRot = (ieRot + (dir > 0 ? 90 : 270)) % 360;
    Object.assign(ieCrop, dir > 0 ? { x: 1 - y - h, y: x, w: h, h: w } : { x: y, y: 1 - x - w, w: h, h: w });
    if (flipped && [...ie_aspect.options].some(o => o.value === flipped)) ie_aspect.value = flipped;
    ieDraw();
};
const ieFlip = horizontal => {
    if (horizontal === (ieRot % 180 === 0)) ieFlipH = !ieFlipH; else ieFlipV = !ieFlipV;
    if (horizontal) ieCrop.x = 1 - ieCrop.x - ieCrop.w; else ieCrop.y = 1 - ieCrop.y - ieCrop.h;
    ieDraw();
};
const ieLoupe = () => {
    if (!ieDrag || ieDrag.mode === 'move') return;
    const o = ieOriented(), m = ieDrag.mode, rect = ieView.canvas.getBoundingClientRect(), view = ieView.loupe, dpr = window.devicePixelRatio || 1;
    const size = Math.round(Math.max(90, Math.min(150, rect.width - 16, rect.height - 16))), ctx = view.getContext('2d');
    const px = (m.includes('w') ? ieCrop.x : m.includes('e') ? ieCrop.x + ieCrop.w : ieCrop.x + ieCrop.w / 2) * o.w, py = (m.includes('n') ? ieCrop.y : m.includes('s') ? ieCrop.y + ieCrop.h : ieCrop.y + ieCrop.h / 2) * o.h;
    const k = rect.width / o.w * 4, lx = (ieCrop.x * o.w - px) * k + size / 2, ly = (ieCrop.y * o.h - py) * k + size / 2, lw = ieCrop.w * o.w * k, lh = ieCrop.h * o.h * k;
    const near = px / o.w * rect.width < size + 30 && py / o.h * rect.height < size + 30;
    view.width = view.height = Math.round(size * dpr);
    Object.assign(view.style, { width: `${size}px`, height: `${size}px`, left: `${near ? rect.width - size - 8 : 8}px`, top: `${near ? rect.height - size - 8 : 8}px`, filter: ieView.canvas.style.filter });
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = k < 1;
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.scale(k, k);
    ctx.translate(-px, -py);
    ctx.translate(o.w / 2, o.h / 2);
    ctx.rotate(ieRot * Math.PI / 180);
    ctx.scale(ieFlipH ? -1 : 1, ieFlipV ? -1 : 1);
    ctx.drawImage(ieSource, -ieDims.w / 2, -ieDims.h / 2, ieDims.w, ieDims.h);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.beginPath();
    ctx.rect(0, 0, size, size);
    ctx.rect(lx, ly, lw, lh);
    ctx.fill('evenodd');
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, ly, lw, lh);
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2 - 8, size / 2);
    ctx.lineTo(size / 2 + 8, size / 2);
    ctx.moveTo(size / 2, size / 2 - 8);
    ctx.lineTo(size / 2, size / 2 + 8);
    ctx.stroke();
};
const ieResetOrientation = () => {
    while (ieRot) ieTurn(-1);
    if (ieFlipH) ieCrop.x = 1 - ieCrop.x - ieCrop.w;
    if (ieFlipV) ieCrop.y = 1 - ieCrop.y - ieCrop.h;
    ieFlipH = ieFlipV = false;
    ieDraw();
};
const ieCropLock = on => ieCropControls.forEach(el => setDisabled(el, on || ieProcessing));
const ieShapeLabel = s => s === 'free' ? 'Free' : s === 'original' ? 'Original' : s.split(':').join(' : ');
const ieFillShapes = () => { const lim = need().limits.imageEditor; ie_aspect.replaceChildren(...lim.shapes.map(s => new Option(ieShapeLabel(s), s))); ie_aspect.value = lim.shapeDefault; };
const ieResetCrop = () => {
    const lim = need().limits.imageEditor, o = ieDims ? ieOriented() : null, left = o ? Math.min(lim.crop.left, Math.max(0, o.w - 16)) / o.w : 0, top = o ? Math.min(lim.crop.top, Math.max(0, o.h - 16)) / o.h : 0;
    ie_aspect.value = lim.shapeDefault;
    Object.assign(ieCrop, { x: left, y: top, w: 1 - left, h: 1 - top });
    flag(ieView.stage, 'lock', lim.shapeDefault !== 'free');
    if (o) ieFitAspect();
    ieSyncCrop();
    ieFillResolutions();
};
const ieResetAdjust = () => {
    ieSliders.forEach(sl => { sl.value = String(need().limits.imageEditor.adjust.default); });
    ie_gray.checked = ie_sepia.checked = false;
    ieSyncAdjust();
};
const ieOut = () => { if (!ieDims) return null; const o = ieOriented(); return { w: Math.max(1, Math.round(o.w * ieCrop.w)), h: Math.max(1, Math.round(o.h * ieCrop.h)) }; };
const ieLongFor = (o, px) => Math.round(px * Math.max(o.w, o.h) / Math.min(o.w, o.h));
const ieMaxSide = () => { const o = ieOut(), px = Number(ie_resolution.value); return o && px ? ieLongFor(o, px) : 0; };
const ieFillResolutions = () => {
    const o = ieOut(), keep = ie_resolution.value;
    if (!o) { ie_resolution.replaceChildren(); return; }
    const lim = need().limits.imageEditor, s = Math.min(o.w, o.h), same = lim.resolutions.find(r => r.px === s);
    const list = lim.resolutions.filter(r => r.px < s && ieLongFor(o, r.px) >= lim.maxSide.min && ieLongFor(o, r.px) <= lim.maxSide.max).sort((a, b) => a.px - b.px).map(r => new Option(`${r.label} · ${o.w >= o.h ? `${ieLongFor(o, r.px)}x${r.px}` : `${r.px}x${ieLongFor(o, r.px)}`}`, String(r.px)));
    if (Math.max(o.w, o.h) <= lim.maxSide.max) list.unshift(new Option(`${same ? `${same.label} · ` : ''}${o.w}x${o.h}`, 'original'));
    ie_resolution.replaceChildren(...list);
    ie_resolution.value = list.some(x => x.value === keep) ? keep : list[0]?.value || '';
};
const ieImageFormats = () => (cfg?.limits?.imageEditor?.formats || []).map(ext => (cfg?.formats || []).find(f => f.kind === 'image' && f.extensions[0] === ext && f.export !== false)).filter(Boolean);
const ieFillFormats = () => {
    const list = ieImageFormats().sort((a, b) => a.extensions[0].localeCompare(b.extensions[0])), want = ieInputFormat === 'heif' ? 'heic' : ieInputFormat, same = list.find(f => f.extensions[0] === want);
    const pick = same || list[0];
    ie_format.replaceChildren(...(pick ? [pick, ...list.filter(f => f !== pick)] : list).map(f => new Option(`${f.label || f.extensions[0].toUpperCase()}`, f.extensions[0])));
    ie_format.value = pick?.extensions[0] || ie_format.options[0]?.value || '';
    ieFormatFallback = ieInputFormat && !same && pick ? `${ieInputFormat.toUpperCase()} export is not available on this server, so ${pick.extensions[0].toUpperCase()} is preselected.` : '';
};
const ieSyncExport = () => {
    setDisabled(ie_resolution, ieProcessing || ieH.loadingUrl || !ieDims);
    const note = document.getElementById('ie_format_note');
    if (note) note.replaceChildren(...[ieFormatFallback, ...(ie_format.value === 'ico' ? [`${ieFormatFallback ? ' ' : ''}ICO scales images above `, makeEl('b', 'ie_note_limit', { textContent: '256px' }), ' down.'] : [])].filter(Boolean));
};
const ieResetExport = () => {
    ieFillFormats();
    ie_resolution.replaceChildren();
    ieFillResolutions();
    ieSyncExport();
};
const ieResponseLabel = res => { try { return decodeURIComponent(res.headers.get('X-Edit-Label') || '') || 'Refined Image'; } catch { return 'Refined Image'; } };
const HEIC_LIB = 'https://cdn.jsdelivr.net/npm/libheif-js@1.18.2/libheif-wasm/libheif-bundle.js';
const heicCache = new WeakMap();
const heicToBrowserImage = async file => {
    if (!/^image\/hei[cf]/i.test(file.type) && !/\.(heic|heif|hif)$/i.test(file.name || '')) return null;
    if (heicCache.has(file)) return heicCache.get(file);
    try {
        await loadScriptOnce(HEIC_LIB, 30);
        let lib = window.libheif;
        if (typeof lib === 'function') lib = lib();
        if (lib.ready) await lib.ready;
        const image = new lib.HeifDecoder().decode(new Uint8Array(await file.arrayBuffer()))[0];
        const w = image.get_width(), h = image.get_height(), canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d'), pixels = ctx.createImageData(w, h);
        await new Promise((ok, no) => image.display(pixels, out => out ? ok() : no(new Error('HEIC decode failed'))));
        ctx.putImageData(pixels, 0, 0);
        let clear = false;
        for (let i = 3; i < pixels.data.length && !clear; i += 4) clear = pixels.data[i] < 255;
        const type = clear ? 'image/png' : 'image/jpeg';
        const blob = await new Promise(ok => canvas.toBlob(ok, type, 0.95));
        if (!blob) return null;
        const out = new File([blob], String(file.name || 'image').replace(/\.[^.]*$/, '') + (clear ? '.png' : '.jpg'), { type });
        heicCache.set(file, out);
        return out;
    } catch (err) {
        console.warn('Browser HEIC decode failed, uploading the original.', err);
        return null;
    }
};
const ieUpload = async (file, signal = null) => {
    const fld = FLD().imageEditor, fd = new FormData();
    signal?.throwIfAborted();
    fd.append(fld.file, file);
    const res = await apiFetch(EP().imageEditorLoad, { method: 'POST', body: fd, signal }, 'Image editing failed.'), blob = await res.blob(), token = res.headers.get('X-Edit-Token'), num = name => Number(res.headers.get(name));
    if (!blob.size || !token) throw new Error('The server returned an empty preview.');
    return { blob, token, w: num('X-Edit-Width'), h: num('X-Edit-Height'), frames: num('X-Edit-Frames'), format: res.headers.get('X-Edit-Format') || null };
};
const ieWithToken = async call => {
    try { return await call(); }
    catch (err) {
        if (!(err?.status === 410 && ieCurrentFile)) throw err;
        ieToken = (await ieUpload(ieCurrentFile, ieAbortController?.signal)).token;
        return call();
    }
};
const ieAutoEnhance = async () => {
    if (ieProcessing || !ieSource) return;
    const fld = FLD().imageEditor, ef = fld.enhanceFields, label = ie_auto.textContent;
    ieProcessing = true;
    syncLocks(ieH);
    ie_auto.textContent = 'Enhancing...';
    clearInputNote(ieHost);
    try {
        const res = await ieWithToken(() => apiFetch(EP().imageEditorEnhance, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [fld.token]: ieToken }) }, 'Auto Enhance failed.')), out = await res.json();
        if (!ieSource) return;
        ie_brightness.value = String(out[ef.brightness]);
        ie_contrast.value = String(out[ef.contrast]);
        ie_saturation.value = String(out[ef.saturation]);
        ieSyncAdjust();
    } catch (err) { setInputNote(ieHost, `Auto Enhance failed: ${err.message}`); }
    finally {
        ieProcessing = false;
        ie_auto.textContent = label;
        syncLocks(ieH);
    }
};
const ieSettings = () => {
    const fld = FLD().imageEditor, sf = fld.settingFields, cf = fld.cropFields, r6 = n => Math.round(n * 1e6) / 1e6, x = r6(ieCrop.x), y = r6(ieCrop.y);
    return { [sf.rotate]: ieRot, [sf.flipH]: ieFlipH, [sf.flipV]: ieFlipV, [sf.crop]: { [cf.x]: x, [cf.y]: y, [cf.width]: Math.max(1e-6, Math.min(r6(ieCrop.w), r6(1 - x))), [cf.height]: Math.max(1e-6, Math.min(r6(ieCrop.h), r6(1 - y))) }, [sf.brightness]: Number(ie_brightness.value), [sf.contrast]: Number(ie_contrast.value), [sf.saturation]: Number(ie_saturation.value), [sf.sepia]: ie_sepia.checked, [sf.grayscale]: ie_gray.checked, [sf.format]: ie_format.value, [sf.maxSide]: ieMaxSide() };
};
const loadEditorFile = async (file, onError, signal = null, { confirmed = false } = {}) => {
    const say = msg => { try { onError?.(msg); } catch { } };
    if (ieProcessing) return say('Image Editor is busy right now. Please wait.'), false;
    const ieImageFile = file instanceof File ? file : null;
    if (!ieImageFile || signal?.aborted) return false;
    const ieBad = await inputProblem(ieImageFile, ['image']);
    if (ieBad) return say(`"${ieImageFile.name}" \nis not a supported image file, \nso it was not added. ${ieBad} Your existing input was left unchanged.`), false;
    if (!ieImageFile.size) return say(`"${ieImageFile.name}" is empty, so it was not added. Your existing input was left unchanged.`), false;
    const had = !!ieCurrentFile, prev = [...ieActualInput.childNodes], check = loaderEl('Checking the new image', 'ld_cover');
    const unlock = () => { ieProcessing = false; syncLocks(ieH); };
    const restore = () => { check.remove(); ieActualInput.replaceChildren(...prev); };
    let up, img = null, imgUrl = null;
    ieProcessing = true;
    syncLocks(ieH);
    if (had) ieActualInput.append(check);
    else ieActualInput.replaceChildren(loaderEl('Preparing your image'));
    try {
        up = await ieUpload(ieImageFile, signal);
        img = new Image();
        img.src = imgUrl = URL.createObjectURL(up.blob);
        try { await img.decode(); } catch { }
        if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
        if (!img.naturalWidth || !img.naturalHeight) throw new Error('Your browser could not show it.');
    } catch (err) {
        if (imgUrl) URL.revokeObjectURL(imgUrl);
        restore();
        unlock();
        if (err?.name !== 'AbortError') say(`"${ieImageFile.name}" \ncould not be added. ${err.message} \n\nYour existing input was left unchanged.`);
        return false;
    }
    check.remove();
    if (had && !confirmed && !(await confirmReplace('Image Editor', 'an input image'))) return URL.revokeObjectURL(imgUrl), restore(), unlock(), null;
    if (had) { ieActualInput.replaceChildren(loaderEl('Preparing your image')); await loaderBeat(); }
    unlock();
    const closeLabel = makeEl('span', 'close_btn', { textContent: '✖' }), closeWrap = makeEl('div', 'close_wrap'), textWrap = makeEl('div', 'text_wrap'), inHead = makeEl('div', 'in_head');
    closeWrap.append(ieView.stage, closeLabel);
    inHead.append(makeEl('span', 'wrap_text', { textContent: 'Your Input : ' }), makeEl('input', 'in_name', { type: 'text', value: ieImageFile.name, title: ieImageFile.name, readOnly: true }));
    textWrap.append(inHead, closeWrap);
    closeLabel.onclick = () => {
        if (ieProcessing || ieH.loadingUrl) return;
        clearInputNote(ieHost);
        if (ieSource?.src?.startsWith('blob:')) URL.revokeObjectURL(ieSource.src);
        ieSource = null;
        ieCurrentFile = null;
        ieToken = null;
        ieDims = null;
        ieInputFormat = null;
        ie_file.value = '';
        ieResetExport();
        ieActualInput.textContent = ieActualInput.ph;
        ie_edit_controls.style.display = 'none';
    };
    clearInputNote(ieHost);
    if (ieSource?.src?.startsWith('blob:')) URL.revokeObjectURL(ieSource.src);
    ieSource = img;
    ieToken = up.token;
    ieDims = { w: up.w > 0 ? up.w : img.naturalWidth, h: up.h > 0 ? up.h : img.naturalHeight };
    ieCurrentFile = ieImageFile;
    ieInputFormat = up.format;
    ieRot = 0;
    ieFlipH = ieFlipV = false;
    ieResetAdjust();
    ieResetCrop();
    ieResetExport();
    ieActualInput.replaceChildren(textWrap);
    ie_file.value = '';
    ie_edit_controls.style.display = 'flex';
    ieDraw();
    if (up.frames > 1) setInputNote(ieHost, `"${ieImageFile.name}" is an animated image (${up.frames} frames). The Image Editor works on a single frame, so only the first frame is edited and saved.`);
    scrollToInput(textWrap);
    return true;
};
const vcSyncVolume = () => { if (vc_volume.nextElementSibling.textContent !== `${vc_volume.value}%`) vc_volume.nextElementSibling.textContent = `${vc_volume.value}%`; };
const vcResetVolume = () => { vc_volume.value = String(need().limits.clipper.volume.default); vcSyncVolume(); };
const vcShortSide = () => vcDims ? Math.min(vcDims.w, vcDims.h) : 0;
const vcLongFor = px => Math.max(1, Math.round(px * Math.max(vcDims.w, vcDims.h) / vcShortSide()));
const vcFillFormat = () => {
    const ext = String(vcCurrentFile?.name || '').split('.').pop().toLowerCase(), list = [...need().limits.clipper.formats].sort();
    vc_format.replaceChildren(new Option(vcCurrentFile ? ext.toUpperCase() : 'Original format', 'original'), ...list.filter(f => f !== ({ m4v: 'mp4', mpg: 'mpeg' }[ext] || ext)).map(f => new Option(f.toUpperCase(), f)));
    vc_format.value = 'original';
};
const vcFillQuality = () => {
    vcFillFormat();
    const s = vcShortSide(), list = need().limits.clipper.resolutions;
    if (!s) { vc_quality.replaceChildren(new Option('Original', 'original')); vc_quality.value = 'original'; return; }
    const smaller = list.filter(r => r.px < s).reverse(), same = list.find(r => r.px === s);
    const opt = r => new Option(`${r.label} · ${vcDims.w >= vcDims.h ? `${vcLongFor(r.px)}x${r.px}` : `${r.px}x${vcLongFor(r.px)}`}`, String(r.px));
    vc_quality.replaceChildren(new Option(`${same ? `${same.label} · ` : ''}${vcDims.w}x${vcDims.h}`, 'original'), ...smaller.map(opt));
    vc_quality.value = 'original';
};

const loadScriptOnce = (() => {
    const seen = {}; return (src, seconds) => seen[src] ??= new Promise((ok, no) => {
        const s = document.createElement('script');
        let done = false, timer = null;
        const fail = why => { if (done) return; done = true; clearTimeout(timer); delete seen[src]; s.remove(); no(new Error(why)); };
        timer = setTimeout(() => fail(`The viewer download took longer than ${seconds} seconds.`), seconds * 1000);
        s.onload = () => { if (done) return; done = true; clearTimeout(timer); ok(); };
        s.onerror = () => fail(navigator.onLine === false ? 'You are offline.' : 'The viewer file could not be downloaded. Your network, a content blocker, or the host may be stopping it.');
        s.src = src; document.head.append(s);
    });
})();
const PREVIEW_IMAGE_MIME = { gif: 'image/gif', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', jfif: 'image/jpeg', jpe: 'image/jpeg', webp: 'image/webp', bmp: 'image/bmp', ico: 'image/x-icon', avif: 'image/avif', svg: 'image/svg+xml' };
const PREVIEW_MEDIA_MIME = { mp4: 'video/mp4', m4v: 'video/mp4', avi: 'video/x-msvideo', mkv: 'video/x-matroska', webm: 'video/webm', mov: 'video/quicktime', mpeg: 'video/mpeg', mpg: 'video/mpeg', mp3: 'audio/mpeg', wav: 'audio/wav', aac: 'audio/aac', m4a: 'audio/mp4', ogg: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac' };
const PAY_IDS = ['plan_reference', 'plan_payer', 'plan_payer_upi', 'plan_utr_agree', 'plan_agree'];
const NATIVE_IMAGE = /^image\/(jpeg|png|gif|webp|svg\+xml|bmp)$/i;
const uiDlg = { queue: [], open: false };
const genAlert = (() => {
    let ctx = null, blinkT = 0, ringT = 0, baseTitle = '', text = '', on = false;
    const unlock = () => { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { } };
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, unlock, { passive: true, capture: true }));
    const chime = kind => {
        unlock();
        if (!ctx) return;
        try {
            const t0 = ctx.currentTime, ask = kind === 'attention', bad = !ask && !['success', 'ready'].includes(kind);
            (ask ? [[880, 0], [1174.66, .14]] : bad ? [[392, 0], [311.13, .22], [233.08, .44], [174.61, .66]] : [[659.25, 0], [830.61, .17], [987.77, .34], [1318.51, .51]]).forEach(([freq, at]) => {
                const osc = ctx.createOscillator(), amp = ctx.createGain();
                osc.type = bad ? 'sawtooth' : 'sine';
                osc.frequency.value = freq;
                amp.gain.setValueAtTime(0, t0 + at);
                amp.gain.linearRampToValueAtTime(bad ? .16 : .28, t0 + at + .02);
                amp.gain.exponentialRampToValueAtTime(.001, t0 + at + (bad ? .5 : .55));
                osc.connect(amp).connect(ctx.destination);
                osc.start(t0 + at);
                osc.stop(t0 + at + .6);
            });
        } catch { }
    };
    const stop = () => { if (!on) return; on = false; clearInterval(blinkT); clearInterval(ringT); document.title = baseTitle; };
    const away = () => document.hidden || !document.hasFocus();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && document.hasFocus()) stop(); });
    addEventListener('focus', stop);
    return (name, kind = 'success') => {
        if (!away()) return;
        chime(kind);
        clearInterval(ringT);
        ringT = setInterval(() => chime(kind), 60000);
        text = kind === 'attention' ? `🔔 ${name}` : kind === 'ready' ? `✅ ${name} ready` : kind === 'success' ? `✅ ${name} finished` : kind === 'cancelled' ? `⏹️ ${name} cancelled` : `❌ ${name} failed`;
        if (on) return;
        on = true;
        baseTitle = document.title;
        document.title = text;
        let flip = false;
        blinkT = setInterval(() => { flip = !flip; document.title = flip ? baseTitle : text; }, 1000);
    };
})();
const genWasRunning = {};
const genOutcome = h => {
    const out = h?.host?.output;
    if (!out) return 'success';
    if (out.querySelector('.out_error, .out_error_auth')) return 'failed';
    if (out.querySelector('.out_error_info')) return 'cancelled';
    return 'success';
};
const [scroll_top_btn, history_import_file, history_import, history_download, history_clear, generation_history, history_tools, history_count, mv_global_video_speed_wrap, mv_global_image_duration_wrap, vc_trim_controls, user_photo, vc, vc_output, vc_download, vc_time, vc_actual_input, vc_file, vc_url, vcsb, vc_start_frame_preview, vc_end_frame_preview, vc_cancel, vc_volume, vc_quality, vc_format, vc_export_reset, mv, mv_output, mv_download, mv_time, mv_actual_input, mv_clear_all, mv_global_video_speed, mv_global_image_duration, mv_files, mv_url, mvsgb, mv_cancel, auth_toggle_btn, user_box, user_name, user_email, accountcreationtime, user_info, nav_text, nav_image, nav_video, nav_tool, nav_history, nav_footer, sec_text, sec_image, sec_video, sec_others, vc_start_hour, vc_start_minute, vc_start_second, vc_start_ms, vc_end_hour, vc_end_minute, vc_end_second, vc_end_ms, tt, tt_output, tt_input, tt_time, tt_download, tt_file, tt_actual_input, tt_url, tt_cancel, it_output, it_input, it_time, it_download, it_file, it_actual_input, it_url, it_cancel, vt, vt_output, vt_input, vt_time, vt_download, vt_file, vt_actual_input, vt_url, vt_cancel, ti, ti_output, ti_input, ti_time, ti_download, ti_file, ti_actual_input, ti_url, ti_cancel, ii, ii_output, ii_input, ii_time, ii_download, ii_file, ii_actual_input, ii_url, ii_cancel, vi, vi_output, vi_input, vi_time, vi_download, vi_file, vi_actual_input, vi_url, vi_cancel, tv, tv_output, tv_input, tv_time, tv_download, tv_file, tv_actual_input, tv_url, tv_cancel, iv, iv_output, iv_input, iv_time, iv_download, iv_file, iv_actual_input, iv_url, iv_cancel, vv, vv_output, vv_input, vv_time, vv_download, vv_file,
    vv_actual_input, vv_url, vv_cancel, ie, ie_output, ie_download, ie_time, ie_actual_input, ie_file, ie_url, iesb, ie_cancel, ie_edit_controls, ie_rotate_left, ie_rotate_right, ie_flip_h, ie_flip_v, ie_aspect, ie_crop_reset, ie_crop_x, ie_crop_y, ie_crop_w, ie_crop_h, ie_brightness, ie_contrast, ie_saturation, ie_gray, ie_sepia, ie_auto, ie_adjust_reset, ie_orient_reset, ie_format, ie_resolution,  ie_export_reset, delAcctBtn, i_t] = ['scroll_top_btn', 'history_import_file', 'history_import', 'history_download', 'history_clear', 'generation_history', 'history_tools', 'history_count', 'mv_global_video_speed_wrap', 'mv_global_image_duration_wrap', 'vc_trim_controls', 'user_photo', 'vc', 'vc_output', 'vc_download', 'vc_time', 'vc_actual_input', 'vc_file', 'vc_url', 'vcsb', 'vc_start_frame_preview', 'vc_end_frame_preview', 'vc_cancel', 'vc_volume', 'vc_quality', 'vc_format', 'vc_export_reset', 'mv', 'mv_output', 'mv_download', 'mv_time', 'mv_actual_input', 'mv_clear_all', 'mv_global_video_speed', 'mv_global_image_duration', 'mv_files', 'mv_url', 'mvsgb', 'mv_cancel', 'auth_toggle_btn', 'user', 'user_name', 'user_email', 'accountcreationtime', 'user_info', 'nav_text', 'nav_image', 'nav_video', 'nav_tool', 'nav_history', 'nav_footer', 'sec_text', 'sec_image', 'sec_video', 'sec_others', 'vc_start_hour', 'vc_start_minute', 'vc_start_second', 'vc_start_ms', 'vc_end_hour', 'vc_end_minute', 'vc_end_second', 'vc_end_ms', 'tt', 'tt_output', 'tt_input', 'tt_time', 'tt_download', 'tt_file', 'tt_actual_input', 'tt_url', 'tt_cancel', 'it_output', 'it_input', 'it_time', 'it_download', 'it_file', 'it_actual_input', 'it_url', 'it_cancel', 'vt', 'vt_output', 'vt_input', 'vt_time', 'vt_download', 'vt_file', 'vt_actual_input', 'vt_url', 'vt_cancel', 'ti', 'ti_output', 'ti_input', 'ti_time', 'ti_download', 'ti_file', 'ti_actual_input', 'ti_url', 'ti_cancel', 'ii', 'ii_output', 'ii_input', 'ii_time', 'ii_download', 'ii_file', 'ii_actual_input', 'ii_url', 'ii_cancel', 'vi', 'vi_output', 'vi_input', 'vi_time', 'vi_download', 'vi_file',
        'vi_actual_input', 'vi_url', 'vi_cancel', 'tv', 'tv_output', 'tv_input', 'tv_time', 'tv_download', 'tv_file', 'tv_actual_input', 'tv_url', 'tv_cancel', 'iv', 'iv_output', 'iv_input', 'iv_time', 'iv_download', 'iv_file', 'iv_actual_input', 'iv_url', 'iv_cancel', 'vv', 'vv_output', 'vv_input', 'vv_time', 'vv_download', 'vv_file', 'vv_actual_input', 'vv_url', 'vv_cancel', 'ie', 'ie_output', 'ie_download', 'ie_time', 'ie_actual_input', 'ie_file', 'ie_url', 'iesb', 'ie_cancel', 'ie_edit_controls', 'ie_rotate_left', 'ie_rotate_right', 'ie_flip_h', 'ie_flip_v', 'ie_aspect', 'ie_crop_reset', 'ie_crop_x', 'ie_crop_y', 'ie_crop_w', 'ie_crop_h', 'ie_brightness', 'ie_contrast', 'ie_saturation', 'ie_gray', 'ie_sepia', 'ie_auto', 'ie_adjust_reset', 'ie_orient_reset', 'ie_format', 'ie_resolution', 'ie_export_reset', 'delete_account_btn', 'it'].map(ele_id => document.getElementById(ele_id));
const aiSpaces = {};
const vcHost = { name: 'Video Clipper', form: vc, output: vc_output, download: vc_download, time: vc_time, actual: vc_actual_input, placeholder: vc_output.textContent };
const mvHost = { name: 'Video Merger', form: mv, output: mv_output, download: mv_download, time: mv_time, actual: mv_actual_input, placeholder: mv_output.textContent };
const vcTs = { start: [vc_start_hour, vc_start_minute, vc_start_second, vc_start_ms], end: [vc_end_hour, vc_end_minute, vc_end_second, vc_end_ms] };
const acct = { saving: 0, savingTimer: null, user: null, token: null, images: {}, videos: {}, texts: {}, loading: false, error: null, items: [], next: null, legacy: null };
const vcPreviewSeq = { start: 0, end: 0 };
const vcPreviewAt = { start: null, end: null };
const vcPreviewJob = { start: null, end: null };
const vcPreviewCtl = { start: null, end: null };
const mvGlobalApplied = { speed: null, duration: null };
const vcPreview = { start: vc_start_frame_preview, end: vc_end_frame_preview };
const HISTORY_TYPES = { 'Text -> Text': 'text', 'Image -> Text': 'text', 'Video -> Text': 'text', 'Text -> Image': 'image', 'Image -> Image': 'image', 'Video -> Image': 'image', 'Text -> Video': 'video', 'Image -> Video': 'video', 'Video -> Video': 'video', 'File -> Code': 'text', 'Document': 'text' };
const vcH = {
    id: 'vc', name: 'Video Clipper', host: vcHost, kinds: ['video'], multi: false, nonAi: true, urlInput: vc_url, fileInput: vc_file,
    busy: () => vcProcessing, hasInput: () => !!vcCurrentFile,
    lock: (run, any) => [vcsb, vc_volume, vc_quality, vc_format, vc_export_reset, ...vcTsInputs, vcActualInput.querySelector('.close_btn'), vcHost.output.querySelector('.close_btn')].forEach(el => setDisabled(el, any)),
    add: (file, ctx) => loadClipperFile(file, ctx.onError, ctx.signal, { clipToken: ctx.clipToken, confirmed: ctx.confirmed })
};
const mvH = {
    id: 'mv', name: 'Video Merger', host: mvHost, kinds: ['image', 'video'], multi: true, nonAi: true, urlInput: mv_url, fileInput: mv_files, busy: () => mergerProcessing, lock: (run, any) => {
        setDisabled(mvHost.output.querySelector('.close_btn'), any);
        setDisabled(mvsgb, any);
        [mv_clear_all, mv_global_video_speed, mv_global_image_duration].forEach(c => setDisabled(c, any));
        mvActualInput.querySelectorAll('.merger_close').forEach(c => setDisabled(c, any));
        mvActualInput.querySelectorAll('.merger_speed_input,.merger_duration_input').forEach(c => setDisabled(c, run));
        updateArrowButtons();
    }, fullMsg: () => mergerFullMsg(), add: (file, ctx) => addMergerFile(file, ctx.onError, ctx.slot, ctx.signal)
};
const ieHost = { name: 'Image Editor', form: ie, output: ie_output, download: ie_download, time: ie_time, actual: ie_actual_input, placeholder: ie_output.textContent };
const ieCrop = { x: 0, y: 0, w: 1, h: 1 };
const ieView = makeEditorView();
const ieSliders = [ie_brightness, ie_contrast, ie_saturation];
const ieCropInputs = [ie_crop_x, ie_crop_y, ie_crop_w, ie_crop_h];
const ieCropControls = [ie_aspect, ...ieCropInputs, ie_crop_reset];
const ieH = {
    id: 'ie', name: 'Image Editor', host: ieHost, kinds: ['image'], multi: false, nonAi: true, urlInput: ie_url, fileInput: ie_file,
    busy: () => ieProcessing, hasInput: () => !!ieCurrentFile,
    lock: (run, any) => {
        [iesb, ...ie_edit_controls.querySelectorAll('button,input,select'), ieActualInput.querySelector('.close_btn'), ieHost.output.querySelector('.close_btn')].forEach(el => setDisabled(el, any));
        flag(ieView.stage, 'busy', any);
        ieSyncExport();
    },
    add: (file, ctx) => loadEditorFile(file, ctx.onError, ctx.signal, { confirmed: ctx.confirmed })
};
const mergerItems = [];
const vcTsInputs = [...vcTs.start, ...vcTs.end];
const timers = new Map();
const mergerEls = new WeakMap();
const clipperGate = new WeakMap();
const VIEW_TOP_RATIO = 0.25;
const DRAFT_PREF = 'aihub_draft_on';
const DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
const HISTORY_LOCK_TIP = 'Please wait until the running generation, hosting, saving or link fetch finishes first.';
const API_ORIGIN = ['localhost', '127.0.0.1', ''].includes(location.hostname) ? 'http://localhost:3000' : 'https://ai-hub-backend-yp8x.onrender.com';
const vcActualInput = vcHost.actual;
const vcTime = vcHost.time;
const mvActualInput = mvHost.actual;
const mvTime = mvHost.time;
const ieActualInput = ieHost.actual;
const ieTime = ieHost.time;

let planNow = null, payKey, payOpen = false, adsStarted = false, planPoll = null, planOp = false;
let ieFormatFallback = '';
let draftOpen = null, draftOwner = null, draftSeen = false, draftDirty = false, draftBusy = false, draftSigs = {}, draftLast = '';
let syncDeleteHook = null, syncAuthHook = null, auth = null, cfg = null, toastEl = null, toastTimer = null, vcCurrentFile = null, vcDuration = 0, vcDims = null, vcPrepping = false, vcProcessing = false, vcAbortController = null, mergerAbortController = null, mergerProcessing = false, historyOp = false, ieCurrentFile = null, ieToken = null, ieDims = null, ieSource = null, ieRot = 0, ieFlipH = false, ieFlipV = false, ieDrag = null, ieProcessing = false, ieAbortController = null, ieInputFormat = null;

document.onfullscreenchange = document.onwebkitfullscreenchange = () => document.querySelectorAll('.vp').forEach(r => flag(r, 'full', (document.fullscreenElement || document.webkitFullscreenElement || null) === r));
document.onpointerdown = e => {
    if (e.target.closest('.vp_menu, .vp_more')) return;
    document.querySelectorAll('.vp_menu[data-open]').forEach(m => m.removeAttribute('data-open'));
};
document.onkeydown = dokde => {
    if (dokde.key === 'Escape') { document.activeElement.blur(); return; }
    const ta = dokde.target;
    if (dokde.key !== 'Tab' || dokde.shiftKey || dokde.altKey || dokde.ctrlKey || dokde.metaKey || !ta.matches?.('textarea.prompt') || ta.value !== '' || !ta.placeholder) return;
    dokde.preventDefault();
    ta.value = ta.placeholder.replace(/^e\.g\.\s*/i, '').replace(/…$/, '');
    ta.setSelectionRange(ta.value.length, ta.value.length);
    ta.dispatchEvent(new Event('input', { bubbles: true }));
};
user_photo.onclick = () => window.open(user_photo.src, '_blank', 'noopener');
vcHost.form.onsubmit = async e => {
    e.preventDefault();
    if (vcProcessing || vcPrepping) return;
    if (vcH.loadingUrl) return preGenError(vcHost, { kind: 'input', message: 'Your link is still being loaded. Please wait a moment.' }, { hideTime: true });
    clearInputNote(vcHost);
    if (!vcCurrentFile) return preGenError(vcHost, { kind: 'input', message: 'Please add a video first, by file or link.' }, { hideTime: true });
    vcPrepping = true;
    try {
        await syncTimestamps('start');
        await syncTimestamps('end');
        await Promise.allSettled([vcPreviewJob.start?.done, vcPreviewJob.end?.done]);
    } finally { vcPrepping = false; }
    if (!vcCurrentFile) return;
    await syncTimestamps('start', { regenerate: false });
    await syncTimestamps('end', { regenerate: false });
    if (!vcDuration) {
        const from = tsToMs(vcTs.start), to = tsToMs(vcTs.end);
        msToTs(from, vcTs.start); msToTs(to, vcTs.end);
        if (to <= from) return preGenError(vcHost, { kind: 'input', message: 'The end timestamp must be after the start timestamp.' }, { hideTime: true });
    }
    vcProcessing = true;
    syncLocks(vcH);
    clearPostNotes(vcHost);
    resetOutput(vcHost);
    showBusy(vcHost, { title: 'Trimming your video', kind: 'video', hint: 'Large videos can take a little while.' });
    vc_cancel.style.display = 'inline-flex';
    startTimer(vcTime);
    vcAbortController = new AbortController();
    let rendered = false;
    try {
        const fld = FLD().clipper;
        const volume = Math.round(Number(vc_volume.value)), quality = vc_quality.value, qualityLabel = quality === 'original' ? '' : ` Quality ${vc_quality.selectedOptions[0].textContent.split(' · ')[0]}`, res = await clipperRequest(vcCurrentFile, { [fld.mode]: fld.modes.trim, [fld.startTime]: tsToSec(vcTs.start), [fld.endTime]: tsToSec(vcTs.end), [fld.volume]: volume, [fld.quality]: quality, [fld.format]: vc_format.value }, { signal: vcAbortController.signal }, 'Trimming failed.'), blob = await res.blob();
        if (!blob.size) throw new Error('Trimmed video output is empty.');
        renderBlob(vcHost.output, vcHost.download, blob, outputFileName(`Trimmed Video (${tsLabel(tsToMs(vcTs.start))} ${tsLabel(tsToMs(vcTs.end))}${volume !== need().limits.clipper.volume.original ? ` Volume ${volume}%` : ''}${qualityLabel})`, responseExt(res, blob, false)), 'video', false, () => { if (!vcProcessing) resetOutput(vcHost); });
        rendered = true;
        show(metaSpans(vcHost.form));
    } catch (err) {
        stopTimer(vcTime);
        if (err.name === 'AbortError') preGenError(vcHost, { kind: 'cancelled', message: 'You cancelled the trimming process.' });
        else if (rendered) setPostNote(vcHost, 'error', `Failed after trimming: ${err.message}. Your trimmed video is still on screen.`, 'error');
        else preGenError(vcHost, err);
    } finally {
        stopTimer(vcTime);
        vcProcessing = false;
        syncLocks(vcH);
        vc_cancel.style.display = 'none';
        vcAbortController = null;
    }
};
vc_file.onchange = async e => {
    const picked = [...e.target.files], file = picked[0];
    e.target.value = '';
    e.target.blur();
    if (!file) return;
    if (vcH.loadingUrl) return setInputNote(vcHost, 'A link is still loading. Please wait for it or cancel it first.');
    await loadClipperFile(file, msg => setInputNote(vcHost, msg));
};
vc_cancel.onclick = () => { if (vcProcessing) vcAbortController?.abort(); };
vc_volume.oninput = () => vcSyncVolume();
vc_export_reset.onclick = () => { vcResetVolume(); vc_quality.value = vc_format.value = 'original'; };
mvHost.form.onsubmit = async e => {
    e.preventDefault();
    if (mergerProcessing) return;
    if (mvH.loadingUrl) return preGenError(mvHost, { kind: 'input', message: 'Your link is still being loaded. Please wait a moment.' }, { hideTime: true });
    clearInputNote(mvHost);
    if (!mergerItems.length) return preGenError(mvHost, { kind: 'input', message: 'Please add at least one image or video first, by file or link.' }, { hideTime: true });
    [[mv_global_video_speed, 'speed'], [mv_global_image_duration, 'duration']].forEach(([el, kind]) => { el.value = String(mergerValid(kind, el.value)); });
    mergerItems.forEach(item => {
        if (!item.input) return;
        const value = mergerValid(item.kind === 'video' ? 'speed' : 'duration', item.input.value);
        item.input.value = String(value);
        if ((item.kind === 'video' ? 'speed' : 'duration') === 'speed') item.speed = value; else item.imageDuration = value;
    });
    const capNow = mergerCap();
    if (capNow !== null && mergerItems.length > capNow) return preGenError(mvHost, { kind: 'input', message: `The Video Merger accepts at most ${capNow} input${capNow === 1 ? '' : 's'}, but ${mergerItems.length} are added. Remove ${mergerItems.length - capNow} first.` }, { hideTime: true });
    mergerProcessing = true;
    syncLocks(mvH);
    clearPostNotes(mvHost);
    resetOutput(mvHost);
    showBusy(mvHost, { title: 'Merging your media', kind: 'video', hint: 'Merging re-encodes everything, so this can take a while.' });
    mv_cancel.style.display = 'inline-flex';
    mergerAbortController = new AbortController();
    startTimer(mvTime);
    let succeeded = false, rendered = false;
    try {
        const formData = new FormData();
        const fld = FLD().merger, sf = fld.settingFields;
        formData.append(fld.settings, JSON.stringify(mergerItems.map(it => ({ [sf.speed]: it.speed, [sf.imageDuration]: it.imageDuration }))));
        mergerItems.forEach((item, i) => formData.append(fld.files, item.file, `merger-${String(i + 1).padStart(2, '0')}.${/\.([A-Za-z0-9]{1,8})$/.exec(item.file.name)?.[1]?.toLowerCase() || getExtension(item.file.type, item.kind === 'image')}`));
        const res = await apiFetch(EP().merger, { method: 'POST', body: formData, signal: mergerAbortController.signal }, 'Merge failed.'), blob = await res.blob();
        if (!blob.size) throw new Error('The merger returned an empty video.');
        renderBlob(mvHost.output, mvHost.download, blob, outputFileName(mergedNameLabel(mergerItems), responseExt(res, blob, false)), 'video', false, () => { if (!mergerProcessing) resetOutput(mvHost); });
        rendered = true;
        show(metaSpans(mvHost.form));
        succeeded = true;
    } catch (err) {
        stopTimer(mvTime);
        if (err.name === 'AbortError') preGenError(mvHost, { kind: 'cancelled', message: 'You cancelled the merging process.' });
        else if (rendered) setPostNote(mvHost, 'error', `Failed after merging: ${err.message}. Your merged video is still on screen.`, 'error');
        else preGenError(mvHost, err);
    } finally {
        if (succeeded) stopTimer(mvTime);
        mergerProcessing = false;
        syncLocks(mvH);
        mv_cancel.style.display = 'none';
        mergerAbortController = null;
        updateClearAllButton();
    }
};
mv_clear_all.onclick = async () => {
    if (mergerProcessing || mvH.loadingUrl) return setInputNote(mvHost, 'Please wait until the merge or link fetch is finished.');
    if (mergerItems.length && await uiConfirm('This removes every video and image currently added to the merger.', { title: 'Clear all merger inputs?', tone: 'warn', okText: 'Clear all' }) && !(mergerProcessing || mvH.loadingUrl)) {
        clearInputNote(mvHost);
        mergerItems.forEach(item => { if (item?.objectURL) { URL.revokeObjectURL(item.objectURL); item.objectURL = null; } });
        mergerItems.length = 0;
        mvActualInput.textContent = mvActualInput.ph;
        mv_global_video_speed.value = String(mergerLimit('speed').default); mv_global_image_duration.value = String(mergerLimit('duration').default);
        mvGlobalApplied.speed = mvGlobalApplied.duration = null;
        mvH.lastFailedUrl = null;
        updateClearAllButton();
    }
};
mv_files.onchange = async e => {
    const files = [...e.target.files];
    e.target.value = '';
    e.target.blur();
    if (!files.length) return;
    if (mergerProcessing || mvH.loadingUrl) return setInputNote(mvHost, 'Please wait until the merge or link fetch is finished.');
    const failed = [];
    for (const [at, f] of files.entries()) {
        if (mergerFullMsg()) { const left = files.length - at; failed.unshift(`${mergerFullMsg()} ${left} file${left === 1 ? ' was' : 's were'} not added.`); break; }
        await addMergerFile(f, msg => failed.push(msg));
        if (mergerProcessing) break;
    }
    if (failed.length) {
        setInputNote(mvHost, failed.length > 1 ? `${failed[0]} (${failed.length - 1} more ${failed.length === 2 ? 'file was' : 'files were'} also not added.)` : failed[0]);
        const noteEl = mvHost.inputNote;
        setTimeout(() => { if (noteEl && noteEl.isConnected) pageScroll(noteEl, { behavior: 'instant', block: 'center' }); }, 600);
    }
};
mv_cancel.onclick = () => { if (mergerProcessing) mergerAbortController?.abort(); };
ieHost.form.onsubmit = async e => {
    e.preventDefault();
    if (ieProcessing) return;
    if (ieH.loadingUrl) return preGenError(ieHost, { kind: 'input', message: 'Your link is still being loaded. Please wait a moment.' }, { hideTime: true });
    clearInputNote(ieHost);
    if (!ieCurrentFile) return preGenError(ieHost, { kind: 'input', message: 'Please add an image first, by file or link.' }, { hideTime: true });
    ieProcessing = true;
    syncLocks(ieH);
    clearPostNotes(ieHost);
    resetOutput(ieHost);
    showBusy(ieHost, { title: 'Refining your image', kind: 'image', hint: 'Edits are applied to the full-resolution image, so large images can take a moment.' });
    ie_cancel.style.display = 'inline-flex';
    startTimer(ieTime);
    ieAbortController = new AbortController();
    let rendered = false;
    try {
        const fld = FLD().imageEditor, settings = JSON.stringify(ieSettings());
        const res = await ieWithToken(() => { const formData = new FormData(); formData.append(fld.token, ieToken); formData.append(fld.settings, settings); return apiFetch(EP().imageEditor, { method: 'POST', body: formData, signal: ieAbortController.signal }, 'Image editing failed.'); }), blob = await res.blob();
        if (!blob.size) throw new Error('The refined image is empty.');
        await renderBlob(ieHost.output, ieHost.download, blob, outputFileName(ieResponseLabel(res), responseExt(res, blob, true)), 'img', false, () => { if (!ieProcessing) resetOutput(ieHost); });
        rendered = true;
        show(metaSpans(ieHost.form));
    } catch (err) {
        stopTimer(ieTime);
        if (err.name === 'AbortError') preGenError(ieHost, { kind: 'cancelled', message: 'You cancelled refining the image.' });
        else if (rendered) setPostNote(ieHost, 'error', `Failed after refining: ${err.message}. Your refined image is still on screen.`, 'error');
        else preGenError(ieHost, err);
    } finally {
        stopTimer(ieTime);
        ieProcessing = false;
        syncLocks(ieH);
        ie_cancel.style.display = 'none';
        ieAbortController = null;
    }
};
ie_file.onchange = async e => {
    const picked = [...e.target.files], file = picked[0];
    e.target.value = '';
    e.target.blur();
    if (!file) return;
    if (ieH.loadingUrl) return setInputNote(ieHost, 'A link is still loading. Please wait for it or cancel it first.');
    await loadEditorFile(file, msg => setInputNote(ieHost, msg));
};
ie_cancel.onclick = () => { if (ieProcessing) ieAbortController?.abort(); };
ie_rotate_left.onclick = () => ieTurn(-1);
ie_rotate_right.onclick = () => ieTurn(1);
ie_flip_h.onclick = () => ieFlip(true);
ie_flip_v.onclick = () => ieFlip(false);
ie_aspect.onchange = () => { flag(ieView.stage, 'lock', ieRatio() !== null); ieFitAspect(); };
ie_crop_reset.onclick = () => ieResetCrop();
ie_auto.onclick = () => ieAutoEnhance();
ie_adjust_reset.onclick = () => ieResetAdjust();
ie_orient_reset.onclick = () => ieResetOrientation();
ieCropInputs.forEach(inp => { inp.onfocus = () => flag(ieView.stage, 'editing', true); inp.onblur = () => flag(ieView.stage, 'editing', false); });
ie_format.onchange = () => ieSyncExport();
ie_export_reset.onclick = () => ieResetExport();
ie_gray.onchange = ie_sepia.onchange = () => ieSyncAdjust();
ieView.stage.onpointerdown = e => {
    const part = e.target.closest?.('[data-h]');
    if (!part || e.button || ieProcessing || !ieSource) return;
    e.preventDefault();
    if (ieCropControls.includes(document.activeElement)) document.activeElement.blur();
    ieCropLock(true);
    ieView.stage.setPointerCapture(e.pointerId);
    ieDrag = { mode: part.dataset.h, x: e.clientX, y: e.clientY, rect: ieView.canvas.getBoundingClientRect(), crop: { ...ieCrop } };
    flag(ieView.stage, 'zoom', ieDrag.mode !== 'move');
    ieLoupe();
};
ieView.stage.onpointermove = e => { ieDragTo(e); ieLoupe(); };
ieView.stage.onpointerup = ieView.stage.onpointercancel = () => { ieDrag = null; flag(ieView.stage, 'zoom', false); ieCropLock(false); };
history_download.onclick = async e => {
    const btn = e.currentTarget;
    if (!acct.user) return toast('Please sign in to download your history.');
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Preparing...';
    try {
        const items = [];
        let before = null, legacy = null;
        do {
            const data = await (await accountFetch(`${EP().history}?limit=50${before ? `&before=${before}` : ''}`)).json();
            items.push(...(data.items || []));
            if (!before) legacy = data.legacy || null;
            before = data.nextBefore || null;
        } while (before);
        const json = JSON.stringify([...(items || []), ...['texts', 'images', 'videos'].flatMap(group => Object.values(legacy?.[group] || {}))].filter(e => e && HISTORY_TYPES[e.type]).sort((a, b) => (Number(a.createdAtMs) || 0) - (Number(b.createdAtMs) || 0)).map((e, i) => {
            const textIn = e.type.startsWith('Text') || e.type === 'Document', link = e.input_image_link || e.input_video_link || null;
            const row = { s_no: i + 1, type: e.type, time_taken: String(e.time ?? '0'), timestamp: Number(e.createdAtMs) || 0, created_at: e.createdAt || '', input: textIn ? String(e.prompt ?? '') : link };
            if (!textIn && e.prompt) row.support_prompt = String(e.prompt);
            row.output = HISTORY_TYPES[e.type] === 'text' ? String(e.output_text ?? '') : e.link;
            if (e.hosting_retried === true || Object.values(e.host_retries || {}).some(n => Number(n) > 0)) row.hosting_retried = true;
            if (e.input_link_external === true && link) row.input_link_external = true;
            ['output_files', 'input_files', 'output_ext', 'input_file_name'].forEach(k => { if (e[k]) row[k] = e[k]; });
            return row;
        }), null, 2);
        const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        saveUrl(url, outputFileName('Generation History', 'json'));
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast('Download started');
    } catch (err) { toast(`Could not download history: ${err.message}`); }
    finally { btn.disabled = false; btn.textContent = label; }
};
history_clear.onclick = async () => {
    if (!acct.user) return toast('Please sign in to clear your history.');
    if (historyLocked()) return toast(HISTORY_LOCK_TIP);
    const uid = acct.user.uid;
    if (!await uiConfirm('This permanently deletes every history entry from your account, including any not loaded on screen yet, and deletes their hosted files. A file that another history entry or user still uses stays online. Links that were not hosted by this site (for example links you pasted) cannot be deleted, but they will no longer be in your history.\n\nThis cannot be undone. Tip: use Download History first.', { title: 'Clear your ENTIRE generation history?', tone: 'danger', okText: 'Continue' })) return;
    const phrase = `All_In_One_AI_Hub ${acct.user.email || uid} History Clear`;
    const typed = await uiPrompt('To permanently clear your entire history, type the following exactly (case sensitive).', { title: 'Type to confirm', tone: 'danger', expected: phrase, okText: 'Clear history' });
    if (!await uiPhraseOk(typed, phrase, 'your history was not cleared')) return;
    if (historyLocked()) return toast(HISTORY_LOCK_TIP);
    const label = history_clear.textContent;
    historyOp = true;
    history_clear.textContent = 'Clearing...';
    history_download.disabled = true;
    syncHistoryLock();
    let failure = null;
    try { await accountFetch(EP().clearHistory, { method: 'POST' }); }
    catch (err) { failure = err; }
    historyOp = false;
    history_clear.textContent = label;
    history_download.disabled = false;
    syncHistoryLock();
    if (acct.user?.uid !== uid) return;
    if (failure) {
        toast(`Could not clear your history: ${failure.message}`, 4000);
        acct.items = []; acct.next = null; acct.legacy = null;
        return loadHistory(uid);
    }
    acct.items = []; acct.next = null; acct.legacy = null;
    renderHistory();
    toast('History cleared');
};
history_import.onclick = () => { if (!acct.user) return uiAlert('Please sign in to import history.', { title: 'Sign in required', tone: 'info' }); if (historyLocked()) return toast(HISTORY_LOCK_TIP); history_import_file.value = ''; history_import_file.click(); };
history_import_file.onchange = async e => {
    const input = e.currentTarget, file = input.files?.[0], btn = history_import, label = btn.textContent;
    input.value = '';
    if (!file) return;
    if (!acct.user) return uiAlert('Please sign in to import history.', { title: 'Sign in required', tone: 'info' });
    const uid = acct.user.uid;
    let payload;
    try {
        if (!/\.json$/i.test(file.name) || (file.type && !/json/i.test(file.type))) throw new Error('Only .json files are allowed.');
        if (!file.size) throw new Error('The file is empty.');
        let data;
        try { data = JSON.parse(await file.text()); } catch { throw new Error('The file is not valid JSON.'); }
        const bad = msg => { throw new Error(msg); };
        if (!Array.isArray(data)) bad('The file is not a history export (expected one JSON list [ ] of generation entries).');
        const isHttp = u => typeof u === 'string' && !(cfg?.limits?.files?.promptChars && u.length > cfg.limits.files.promptChars) && /^https:\/\/[^\s]+$/i.test(u);
        const seen = new Set();
        payload = {
            generations: data.map((g, i) => {
                if (!g || typeof g !== 'object' || Array.isArray(g)) bad(`Entry #${i + 1} is not an object.`);
                const extra = Object.keys(g).find(k => !new Set(['s_no', 'type', 'time_taken', 'timestamp', 'created_at', 'input', 'support_prompt', 'output', 'hosting_retried', 'input_link_external', 'output_files', 'input_files', 'output_ext', 'input_file_name']).has(k));
                if (extra) bad(`Entry #${i + 1} has an unknown field "${extra}".`);
                if (!Number.isInteger(g.s_no) || g.s_no < 1) bad(`Entry #${i + 1} needs "s_no" to be a whole number of 1 or more.`);
                if (seen.has(g.s_no)) bad(`Entry #${i + 1} repeats "s_no" ${g.s_no}.`);
                seen.add(g.s_no);
                if (!HISTORY_TYPES[g.type]) bad(`Entry #${i + 1} has an invalid "type".`);
                const inWord = g.type.split(' -> ')[0], textIn = inWord === 'Text' || inWord === 'Document';
                if (!((typeof g.time_taken === 'string' || typeof g.time_taken === 'number') && String(g.time_taken).trim() !== '' && String(g.time_taken).length <= 20 && Number.isFinite(Number(g.time_taken)) && Number(g.time_taken) >= 0)) bad(`Entry #${i + 1} has an invalid "time_taken" (expected seconds as a number).`);
                if (!Number.isFinite(g.timestamp) || g.timestamp <= 0) bad(`Entry #${i + 1} has an invalid "timestamp" (expected milliseconds since 1970).`);
                if (typeof g.created_at !== 'string' || !g.created_at.trim() || g.created_at.length > 100) bad(`Entry #${i + 1} has an invalid "created_at".`);
                if (textIn) {
                    if (typeof g.input !== 'string' || !g.input.trim()) bad(`Entry #${i + 1} is a text-input generation without "input" text.`);
                    if ('support_prompt' in g) bad(`Entry #${i + 1} has a "support_prompt", which is only allowed when the input is an image or video.`);
                } else {
                    if (g.input !== null && !isHttp(g.input)) bad(`Entry #${i + 1} needs "input" to be an https link (or null if the input was never saved).`);
                    if ('support_prompt' in g && (typeof g.support_prompt !== 'string' || !g.support_prompt.trim())) bad(`Entry #${i + 1} has an invalid "support_prompt".`);
                }
                if (HISTORY_TYPES[g.type] === 'text') { if (typeof g.output !== 'string' || !g.output.trim()) bad(`Entry #${i + 1} is a text generation without "output" text.`); }
                else if (!isHttp(g.output)) bad(`Entry #${i + 1} needs "output" to be an https link.`);
                ['hosting_retried', 'input_link_external'].forEach(k => { if (k in g && typeof g[k] !== 'boolean') bad(`Entry #${i + 1} has an invalid "${k}" (must be true or false).`); });
                const row = { kind: HISTORY_TYPES[g.type], type: g.type, historyKey: `Prompt #${g.s_no}`, createdAtMs: Math.floor(g.timestamp), createdAt: g.created_at, time: String(g.time_taken), prompt: textIn ? g.input : g.support_prompt };
                if (!textIn && g.input) row[inWord === 'Video' ? 'input_video_link' : 'input_image_link'] = g.input;
                if (HISTORY_TYPES[g.type] === 'text') row.output_text = g.output; else row.link = g.output;
                ['output_files', 'input_files', 'output_ext', 'input_file_name'].forEach(k => { if (g[k]) row[k] = g[k]; });
                if (g.hosting_retried === true) row.hosting_retried = true;
                if (g.input_link_external === true && g.input) row.input_link_external = true;
                return row;
            }), legacy: null
        };
    } catch (err) { return uiAlert(`Your existing history was not changed.\n\n${err.message}`, { title: 'Import failed', tone: 'danger' }); }
    const count = payload.generations.length;
    if (!count && !(Object.values(payload.legacy || {}).reduce((n, grp) => n + (grp && typeof grp === 'object' ? Object.keys(grp).length : 0), 0))) return uiAlert(`Your existing history was not changed.\n\nThis file has no generations history to import.`, { title: 'Import failed', tone: 'danger' });
    if ((((acct.items?.length || 0) + Object.values(acct.legacy || {}).reduce((n, grp) => n + (grp && typeof grp === 'object' ? Object.keys(grp).length : 0), 0)) || !(!acct.loading && !acct.error)) && !(await uiConfirm('This will REPLACE all your existing history. This cannot be undone.', { title: `Import ${count} generation${count === 1 ? '' : 's'} from "${file.name}"?`, tone: 'danger', okText: 'Import and replace' }))) return;
    btn.disabled = true; history_download.disabled = true; btn.textContent = 'Importing...';
    historyOp = true;
    syncHistoryLock();
    try {
        const ep = EP().importHistory;
        if (!ep) throw new Error('The server does not support importing history yet.');
        const F = FLD().importHistory || {};
        await accountFetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [F.generations || 'generations']: payload.generations, [F.legacy || 'legacy']: payload.legacy }) });
    } catch (err) {
        btn.disabled = false; history_download.disabled = false; btn.textContent = label;
        historyOp = false;
        syncHistoryLock();
        return uiAlert(`Your existing history was not changed.\n\n${err.message}`, { title: 'Import failed', tone: 'danger' });
    }
    btn.disabled = false; history_download.disabled = false; btn.textContent = label;
    historyOp = false;
    syncHistoryLock();
    if (acct.user?.uid !== uid) return;
    acct.items = []; acct.next = null; acct.legacy = null;
    await loadHistory(uid);
    toast(`Imported ${count} generation${count === 1 ? '' : 's'}`);
};
scroll_top_btn.onclick = () => pageScroll(null, { top: 0, behavior: 'instant' });
window.onpagehide = () => {
    if (!acct.user || !acct.token || !cfg) return;
    fetch(`${API_ORIGIN}/${cfg.contract.endpoints.accountExit}`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${acct.token}` }, body: JSON.stringify({ timeZone: TIME_ZONE }) }).catch(() => { });
};
window.onresize = () => historyFit();
document.addEventListener('click', e => {
    const trigger = e.target.closest?.('[data-scroll]');
    if (trigger) pageScroll(document.getElementById(trigger.dataset.scroll), { behavior: 'instant', block: 'start' });
});
document.addEventListener('error', e => { if (e.target.tagName === 'VIDEO') fixVideo(e.target); }, true);

window.onload = async () => {
    draftStart();
    { const d = document.querySelector('main > details'), ro = new ResizeObserver(() => historyFit());[d?.querySelector('summary'), d?.querySelector('#generation_history'), document.querySelector('footer')].forEach(el => el && ro.observe(el)); if (d) d.ontoggle = () => historyFit(); historyFit(); }
    const routeFile = p => new File([p.blob], p.name, { type: p.mime });
    const wireUrlFetch = h => {
        h.loadingUrl = false; h.urlAbort = null; h.lastFailedUrl = null;
        h.sync = () => syncLocks(h);
        h.urlCancel = makeEl('button', 'url_cancel', { type: 'button', textContent: 'Cancel Fetching' });
        h.urlInput.after(h.urlCancel);
        const urlWrap = makeEl('div', 'url_wrap');
        h.urlInput.replaceWith(urlWrap);
        h.urlClear = makeEl('button', 'url_clear', { type: 'button', textContent: '✖', title: 'Clear link', tabIndex: -1 });
        urlWrap.append(h.urlInput, h.urlClear);
        const urlCopy = makeEl('button', 'url_copy', { type: 'button', textContent: '⧉ Copy', title: 'Copy link text', tabIndex: -1 });
        urlWrap.append(urlCopy);
        urlCopy.onmousedown = e => e.preventDefault();
        urlCopy.onclick = async () => { if (h.urlInput.value) toast(await copyText(h.urlInput.value) ? 'Link copied' : 'Copy failed', 2000); };
        h.urlClear.onmousedown = e => e.preventDefault();
        h.urlClear.onclick = () => {
            if (h.loadingUrl) return;
            h.urlInput.value = '';
            h.lastFailedUrl = null;
            clearInputNote(h.host);
        };
        h.urlCancel.onclick = () => h.urlAbort?.abort();
        h.urlInput.onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); };
        const fetchUrlInto = async (h, force = false) => {
            const el = h.urlInput, note = msg => setInputNote(h.host, msg);
            if (h.loadingUrl) return;
            if (!force && !document.hasFocus()) return;
            const typed = el.value.trim(), raw = !typed || /^[a-z][a-z0-9+.-]*:/i.test(typed) ? typed : `https://${typed}`;
            if (!force && raw === h.lastFailedUrl && h.host.inputNote) return;
            clearInputNote(h.host);
            if (!raw) return;
            if (h.busy()) return note(`${h.name} is busy right now. Please wait.`);
            if (routing) return note('Another transfer is still in progress. Please wait a moment.');
            const fullNow = h.fullMsg?.();
            if (fullNow) { h.lastFailedUrl = raw; return note(fullNow); }
            const release = () => { };
            h.loadingUrl = true;
            h.sync();
            el.setAttribute('data-loading', '');
            const ctrl = h.urlAbort = new AbortController();
            const began = performance.now();
            const tick = () => { h.urlCancel.textContent = `Cancel Fetching (${Math.floor((performance.now() - began) / 1000)}s)`; };
            tick();
            h.urlCancel.style.display = 'inline-flex';
            const ticker = setInterval(tick, 1000);
            try {
                const send = check => apiFetch(EP().fetchUrl, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [FLD().fetchUrl.url]: raw, [FLD().fetchUrl.kind]: h.kinds.length > 1 ? 'any' : h.kinds[0], ...(h.nonAi ? { [FLD().fetchUrl.nonAi]: true } : {}), ...(check ? { [FLD().fetchUrl.check]: true } : {}) }) }, 'Could not fetch that link.');
                const res = await send(false);
                const blob = await res.blob();
                const type = blob.type || res.headers.get('Content-Type') || '';
                let name = '';
                try { name = decodeURIComponent(res.headers.get('X-File-Name') || ''); } catch { }
                if (ctrl.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
                let failure = '';
                const ok = await h.add(new File([blob], name || outputFileName(`${h.name} Input`, getExtension(type, type.split('/')[0] === 'image')), { type }), { sourceUrl: raw, token: res.headers.get('X-Link-Token'), clipToken: res.headers.get('X-Clip-Token'), signal: ctrl.signal, slot: release, onError: m => { failure = m; } });
                if (ctrl.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
                if (ok === null) { el.value = ''; return; }
                if (!ok) throw new Error(failure || 'That file could not be added.');
                el.value = '';
                clearInputNote(h.host);
                h.lastFailedUrl = null;
            } catch (err) {
                if (err?.name === 'AbortError') {
                    h.lastFailedUrl = null;
                    note(`Link fetching was cancelled. Your existing ${h.multi ? 'inputs' : 'input'} and the link you typed were left unchanged.`);
                    if (h.host.inputNote) pageScroll(h.host.inputNote, { behavior: 'instant', block: 'center' });
                } else {
                    h.lastFailedUrl = raw;
                    setInputNote(h.host, `Could not use that link: ${err.message}`);
                    const note = h.host.inputNote;
                    if (note) {
                        const retry = makeEl('button', 'url_retry', { type: 'button', textContent: 'Retry', onclick: () => { clearInputNote(h.host); fetchUrlInto(h, true); } });
                        const anchor = note.querySelector('.copy_err');
                        if (anchor) anchor.before(retry); else note.append(retry);
                    }
                }
            } finally {
                clearInterval(ticker);
                release();
                h.urlAbort = null;
                h.urlCancel.style.display = 'none';
                h.loadingUrl = false;
                el.removeAttribute('data-loading');
                h.sync();
            }
        };
        h.urlInput.onblur = () => fetchUrlInto(h);
    };
    const opBusy = () => Object.values(aiSpaces).some(g => g.processing || g.loadingUrl) || vcProcessing || mergerProcessing || ieProcessing || vcH.loadingUrl || mvH.loadingUrl || ieH.loadingUrl;
    window.onbeforeunload = e => {
        if (!(Object.values(aiSpaces).some(g => g.processing) || vcProcessing || mergerProcessing || ieProcessing)) return;
        e.preventDefault();
        e.returnValue = '';
    };
    const syncDeleteLock = () => {
        const busy = opBusy() || historyOp || planOp;
        delAcctBtn.disabled = !acct.user || busy;
        delAcctBtn.title = !acct.user ? 'Sign in to delete your account.' : busy ? 'Please wait until the running operation finishes before deleting your account.' : 'Permanently delete your account and all its data';
    };
    const syncAuthLock = () => {
        const busy = opBusy() || planOp;
        authBtn.disabled = authUnavailable || busy || historyOp;
        authBtn.title = busy ? 'Please wait until the running operation finishes before signing in or out.' : '';
        syncDeleteLock();
        syncHistoryLock();
        syncPlanLock();
    };
    const afterClick = fn => {
        if (!ptrDown) return fn();
        addEventListener('pointerup', () => setTimeout(fn, 0), { once: true, capture: true });
    };
    const setAuthNote = message => {
        authNote.hidden = !message;
        if (!message) return;
        const close = makeEl('span', '', { id: 'auth_note_close', textContent: '✖' });
        close.onclick = () => setAuthNote('');
        const flowed = message.replace(/\s*\n\s*/g, ' ').trim();
        authNote.replaceChildren(colorSizes(makeEl('span', 'auth_note_msg', { textContent: flowed }), true), copyErrorBtn(() => flowed), close);
    };
    const showAccount = text => [user_name, user_email, accountcreationtime].forEach(el => { el.textContent = text; });
    const applyUser = async user => {
        acct.user = user || null;
        draftUser(acct.user);
        syncDeleteLock();
        acct.texts = {}; acct.images = {}; acct.videos = {};
        acct.items = []; acct.next = null; acct.legacy = null;
        acct.error = null;
        acct.loading = Boolean(user);
        if (auth) setAuthNote('');
        if (user) {
            authBtn.textContent = 'Sign Out';
            authBtn.onclick = async () => {
                if (!await uiConfirm('You will need to sign in with Google again to use the AI spaces.', { title: 'Sign out?', tone: 'question', okText: 'Sign out' })) return;
                Object.values(aiSpaces).forEach(g => { if (g.pending) resetOutput(g); });
                try { await accountFetch(EP().accountExit, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ timeZone: TIME_ZONE }) }); } catch { }
                await draftClear();
                auth.signOut();
            };
            user_photo.src = user.photoURL || 'https://www.gravatar.com/avatar/?d=mp';
            user_name.textContent = user.displayName || 'Anonymous';
            user_email.textContent = user.email || 'No email';
            accountcreationtime.replaceChildren();
            const d = user.metadata?.creationTime ? new Date(user.metadata?.creationTime) : null;
            if (d && !isNaN(d)) {
                const h = d.getHours();
                accountcreationtime.append(...stampSpans({ date: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`, time: `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`, ampm: h < 12 ? 'am' : 'pm' }));
            }
            user_info.hidden = false;
            user_box.style.display = 'flex';
            renderHistory();
            try { await accountFetch(EP().accountVisit, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ website: location.href, timeZone: TIME_ZONE }) }); }
            catch { }
            await loadHistory(user.uid);
        } else {
            if (auth) {
                authBtn.textContent = 'Sign In';
                authBtn.onclick = () => { setAuthNote(''); auth.signInWithPopup(new window.firebase.auth.GoogleAuthProvider()).catch(err => { setAuthNote(`Error signing in: ${err?.message || err}`); }); };
            }
            user_photo.src = 'https://www.gravatar.com/avatar/?d=mp';
            showAccount('Not signed in');
            user_box.style.display = 'flex';
            renderHistory();
        }
    };
    let ptrDown = false;
    const routeTargets = {};
    const authNote = makeEl('div', '', { id: 'auth_note' });
    let routing = false;
    const authBtn = auth_toggle_btn;
    let authUnavailable = false;
    let relockQueued = false;
    const ACCEPT = {};
    [[mv_global_video_speed, 'speed'], [mv_global_image_duration, 'duration']].forEach(([vsidi, vsidk]) => {
        let before = '';
        vsidi.onfocus = () => { before = vsidi.value; };
        vsidi.onblur = () => {
            const pkind = vsidk;
            const pforce = vsidi.value !== before;
            const iobi = pkind === 'speed' ? mv_global_video_speed : mv_global_image_duration;
            const iobiv = mergerValid(pkind, iobi.value);
            iobi.value = String(iobiv);
            mvGlobalApplied[pkind] ??= mergerLimit(pkind).default;
            if (pforce || iobiv !== mvGlobalApplied[pkind]) {
                mvGlobalApplied[pkind] = iobiv;
                mergerItems.forEach(mitem => {
                    if (mitem.kind !== (pkind === 'speed' ? 'video' : 'image')) return;
                    mitem[pkind === 'speed' ? 'speed' : 'imageDuration'] = iobiv;
                    const mitemf = mergerElement(mitem)?.querySelector(pkind === 'speed' ? '.merger_speed_input' : '.merger_duration_input');
                    if (mitemf) mitemf.value = String(iobiv);
                });
            }
            updateClearAllButton();
        };
    });
    addEventListener('pointerdown', () => { ptrDown = true; }, true); addEventListener('pointerup', () => { ptrDown = false; }, true); addEventListener('pointercancel', () => { ptrDown = false; }, true);
    ['dragover', 'drop'].forEach(type => addEventListener(type, e => { if (e.target?.type !== 'file' && [...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); }));
    routeTargets.vc = { name: vcHost.name, form: vcHost.form, takes: ['video'], accept: (p, say) => vcH.loadingUrl ? (say('Video Clipper is still loading a link. Please wait a moment.'), false) : loadClipperFile(routeFile(p), say, null, { onShort: say.toClipper }) };
    routeTargets.mv = { name: mvHost.name, form: mvHost.form, takes: ['image', 'video'], accept: (p, say) => mvH.loadingUrl ? (say('Video Merger is still loading a link. Please wait a moment.'), false) : addMergerFile(routeFile(p), say) };
    routeTargets.ie = { name: ieHost.name, form: ieHost.form, takes: ['image'], accept: (p, say) => ieH.loadingUrl ? (say('Image Editor is still loading a link. Please wait a moment.'), false) : loadEditorFile(routeFile(p), say) };
    vcActualInput.ph = vcActualInput.textContent;
    ieActualInput.ph = ieActualInput.textContent;
    mvActualInput.ph = mvActualInput.textContent;
    authNote.hidden = true;
    document.querySelector('header').append(authNote);
    [...document.querySelectorAll('form textarea')].forEach(ta => {
        const autoGrow = () => {
            const extra = ta.offsetHeight - ta.clientHeight, keepScroll = ta.scrollTop;
            ta.style.overflowY = 'hidden';
            ta.style.height = 'auto';
            ta.style.height = `${ta.scrollHeight + extra}px`;
            for (let i = 0; i < 5 && ta.scrollHeight > ta.clientHeight && ta.offsetHeight < ta.scrollHeight + extra; i++) ta.style.height = `${ta.scrollHeight + extra}px`;
            ta.style.overflowY = ta.scrollHeight > ta.clientHeight + 1 ? 'auto' : 'hidden';
            ta.scrollTop = keepScroll;
        };
        ta.oninput = autoGrow;
        const promptWidths = new WeakMap();
        new ResizeObserver(entries => entries.forEach(({ target }) => {
            const w = Math.round(target.getBoundingClientRect().width);
            if (promptWidths.get(target) !== w) { promptWidths.set(target, w); autoGrow(); }
        })).observe(ta);
        autoGrow();
    });
    syncAuthHook = () => syncAuthLock();
    syncDeleteHook = syncDeleteLock;
    delAcctBtn.onclick = async () => {
        if (!acct.user) return toast('Please sign in first.');
        if (opBusy() || historyOp) return toast(HISTORY_LOCK_TIP);
        const email = acct.user.email;
        if (!email) return toast('Your account has no email address, so it cannot be deleted from here.');
        if (!await uiConfirm(`This permanently deletes your account, your whole generation history and your hosted files. A file that another user still has in their history stays online. Links that were not hosted by this site (for example links you pasted) cannot be deleted, but they will no longer be tied to you.\n\nThis cannot be undone. Tip: use Download History first.\n\nAfter deletion, the same email (${email}) will be free to use again: you can sign in with it later to create a brand-new account on our service, which will start empty.`, { title: `Delete your ENTIRE account (${email})?`, tone: 'danger', okText: 'Continue' })) return;
        const phrase = `All_In_One_AI_Hub ${email} Account Delete`;
        const typed = await uiPrompt('To permanently delete your account, type the following exactly (case sensitive).', { title: 'Type to confirm', tone: 'danger', expected: phrase, okText: 'Delete my account' });
        if (!await uiPhraseOk(typed, phrase, 'your account was not deleted')) return;
        if (opBusy() || historyOp) return toast(HISTORY_LOCK_TIP);
        const label = delAcctBtn.textContent;
        historyOp = true;
        delAcctBtn.textContent = 'Deleting...';
        history_download.disabled = true;
        syncAuthLock();
        const restore = () => { historyOp = false; delAcctBtn.textContent = label; history_download.disabled = false; syncAuthLock(); };
        try {
            Object.values(aiSpaces).forEach(g => { if (g.pending) resetOutput(g); });
            await accountFetch(EP().deleteAccount, { method: 'POST' });
        } catch (err) {
            restore();
            return toast(`Could not delete your account: ${err.message}`, 5000);
        }
        restore();
        try { sessionStorage.setItem('aihub_deleted', '1'); } catch { }
        await draftClear();
        auth.signOut();
    };
    [{ id: 'tt', name: 'Text -> Text', in: null, out: 'text', busy: 'Generating text response...', fail: 'Failed to generate text.' }, { id: 'it', name: 'Image -> Text', in: 'image', out: 'text', busy: 'Analyzing image...', fail: 'Failed to analyze image.' }, { id: 'vt', name: 'Video -> Text', in: 'video', out: 'text', busy: 'Analyzing video...', fail: 'Failed to analyze video.' }, { id: 'ti', name: 'Text -> Image', in: null, out: 'image', busy: 'Generating image...', fail: 'Failed to generate image.' }, { id: 'ii', name: 'Image -> Image', in: 'image', out: 'image', busy: 'Transforming image...', fail: 'Failed to transform image.' }, { id: 'vi', name: 'Video -> Image', in: 'video', out: 'image', busy: 'Processing video to image...', fail: 'Failed to extract/generate image.' }, { id: 'tv', name: 'Text -> Video', in: null, out: 'video', busy: 'Generating video...', fail: 'Failed to generate video.' }, { id: 'iv', name: 'Image -> Video', in: 'image', out: 'video', busy: 'Animating image...', fail: 'Failed to generate video.' }, { id: 'vv', name: 'Video -> Video', in: 'video', out: 'video', busy: 'Transforming video...', fail: 'Failed to transform video.' }, { id: 'fc', name: 'Document', in: null, doc: true, out: 'text', busy: 'Generating file...', fail: 'Failed to generate the file.' }].forEach(space => {
        const E = ({ tt: { form: tt, output: tt_output, input: tt_input, time: tt_time, download: tt_download, file: tt_file, actual_input: tt_actual_input, url: tt_url, cancel: tt_cancel }, it: { form: i_t, output: it_output, input: it_input, time: it_time, download: it_download, file: it_file, actual_input: it_actual_input, url: it_url, cancel: it_cancel }, vt: { form: vt, output: vt_output, input: vt_input, time: vt_time, download: vt_download, file: vt_file, actual_input: vt_actual_input, url: vt_url, cancel: vt_cancel }, ti: { form: ti, output: ti_output, input: ti_input, time: ti_time, download: ti_download, file: ti_file, actual_input: ti_actual_input, url: ti_url, cancel: ti_cancel }, ii: { form: ii, output: ii_output, input: ii_input, time: ii_time, download: ii_download, file: ii_file, actual_input: ii_actual_input, url: ii_url, cancel: ii_cancel }, vi: { form: vi, output: vi_output, input: vi_input, time: vi_time, download: vi_download, file: vi_file, actual_input: vi_actual_input, url: vi_url, cancel: vi_cancel }, tv: { form: tv, output: tv_output, input: tv_input, time: tv_time, download: tv_download, file: tv_file, actual_input: tv_actual_input, url: tv_url, cancel: tv_cancel }, iv: { form: iv, output: iv_output, input: iv_input, time: iv_time, download: iv_download, file: iv_file, actual_input: iv_actual_input, url: iv_url, cancel: iv_cancel }, vv: { form: vv, output: vv_output, input: vv_input, time: vv_time, download: vv_download, file: vv_file, actual_input: vv_actual_input, url: vv_url, cancel: vv_cancel }, fc: { form: document.getElementById('fc'), output: document.getElementById('fc_output'), input: document.getElementById('fc_input'), time: document.getElementById('fc_time'), download: document.getElementById('fc_download'), file: document.getElementById('fc_file'), actual_input: document.getElementById('fc_actual_input'), url: document.getElementById('fc_url'), cancel: document.getElementById('fc_cancel') } })[space.id], form = E.form, output = E.output;
        const g = aiSpaces[space.id] = { ...space, form, output, input: E.input, time: E.time, download: E.download, fileInput: E.file, actual: E.actual_input, urlInput: E.url, sourceUrl: null, loadingUrl: false, submit: form.querySelector('button:not([type])'), cancel: E.cancel, abort: null, placeholder: output.textContent, inputPlaceholder: E.actual_input?.textContent || '', token: null, rendered: false, file: null, processing: false, pending: null, inputNote: null, notes: null, noteEls: null };
        withTextBar(g.input, () => g.input.value, () => `${g.name} Prompt`, true);
        const setGenInput = async (file, sourceUrl = null, onError = msg => setInputNote(g, msg), abortSignal = null, sourceToken = null, confirmed = false) => {
            if (!g?.in) return onError('This modal does not accept an input file.'), false;
            if (g.processing || g.preparing) return onError(`${g.name} is busy right now. Please wait.`), false;
            if (!(file instanceof File) || abortSignal?.aborted) return false;
            const isImg = g.in === 'image';
            const genBad = await inputProblem(file, [g.in]);
            if (genBad) return onError(`"${file.name}" is not a supported ${g.in} file, so it was not added. ${genBad} ${g.name} takes ${isImg ? 'images' : 'videos'} only, and your existing input was left unchanged.`), false;
            let mediaUrl = null, prep = null;
            if (isImg) {
                const had = !!g.file, prev = [...g.actual.childNodes], check = loaderEl('Checking the new image', 'ld_cover');
                const drop = () => { URL.revokeObjectURL(prep.raw); if (prep.converted) URL.revokeObjectURL(prep.url); check.remove(); g.actual.replaceChildren(...prev); };
                g.preparing = true;
                syncLocks(g);
                if (had) g.actual.append(check);
                else g.actual.replaceChildren(loaderEl('Preparing your image'));
                try { prep = await readyImage(file); }
                finally { g.preparing = false; syncLocks(g); }
                if (abortSignal?.aborted) return drop(), false;
                if (!prep.ok) return drop(), onError(`"${file.name}" could not be shown by your browser, so it was not added. Your existing input was left unchanged.`), false;
                check.remove();
                if (had && !confirmed && !(await confirmReplace(g.name, `an input ${g.in}`))) return drop(), null;
                if (had) { g.actual.replaceChildren(loaderEl('Preparing your image')); await loaderBeat(); }
                g.actual.replaceChildren(...prev);
            }
            else if (g.file && !confirmed && !(await confirmReplace(g.name, `an input ${g.in}`))) return null;
            try {
                const media = document.createElement(isImg ? 'img' : 'video');
                mediaUrl = prep ? prep.raw : URL.createObjectURL(file);
                media.src = prep ? prep.url : mediaUrl;
                if (prep?.converted) media.dataset.fullSrc = mediaUrl;
                const closeLabel = makeEl('span', 'close_btn', { textContent: '✖' });
                const closeWrap = makeEl('div', 'close_wrap');
                closeWrap.append(!isImg ? makePlayer(media, { name: mediaName(`${g.name} Input`, file, false), link: () => g.inputPublic ? g.sourceUrl : null, spaces: true, download: true }) : makeImageFrame(media, { name: mediaName(`${g.name} Input`, file, true), link: () => g.inputPublic ? g.sourceUrl : null, spaces: true, download: true }), closeLabel);
                const textWrap = makeEl('div', 'text_wrap');
                const inHead = makeEl('div', 'in_head');
                inHead.append(makeEl('span', 'wrap_text', { textContent: 'Your Input : ' }), makeEl('input', 'in_name', { type: 'text', value: file.name, title: file.name, readOnly: true }));
                textWrap.append(inHead, closeWrap);
                g.actual.querySelectorAll('img,video').forEach(el => { if (el.src?.startsWith('blob:')) URL.revokeObjectURL(el.src); if (el.dataset.fullSrc?.startsWith('blob:')) URL.revokeObjectURL(el.dataset.fullSrc); });
                g.actual.replaceChildren(textWrap);
                g.file = file;
                g.sourceUrl = g.origSourceUrl = sourceUrl;
                g.inputPublic = !!sourceUrl;
                g.sourceToken = sourceToken;
                closeLabel.onclick = () => {
                    if (g.processing || g.loadingUrl) return;
                    g.actual.querySelectorAll('img,video').forEach(el => { if (el.src?.startsWith('blob:')) URL.revokeObjectURL(el.src); if (el.dataset.fullSrc?.startsWith('blob:')) URL.revokeObjectURL(el.dataset.fullSrc); });
                    g.file = null;
                    g.sourceUrl = g.origSourceUrl = null;
                    g.inputPublic = false;
                    g.sourceToken = null;
                    if (g.fileInput) g.fileInput.value = '';
                    g.actual.textContent = g.inputPlaceholder;
                    clearInputNote(g);
                };
            } catch (err) {
                if (mediaUrl) URL.revokeObjectURL(mediaUrl);
                return onError(`That ${g.in} could not be prepared: ${err.message}`), false;
            }
            if (g.fileInput) g.fileInput.value = '';
            clearInputNote(g);
            scrollToInput(g.actual.firstElementChild);
            return true;
        };
        const fcFullMsg = () => { const max = cfg?.limits?.fileDoc?.maxInputs; return max && g.file && g.files.length >= max ? `${g.name} accepts at most ${max} files.` : ''; };
        const FC_NO_READ = /^(gif|bmp|ico|tiff?|avif|jfif|zip|rar|7z|tar|gz|tgz|bz2|xz|doc|ppt|xls|rtf|odt|ods|odp|pages|key|numbers|mkv|m4v|wma|mid|midi)$/;
        const fcUnreadable = f => { const e = f.name.includes('.') ? f.name.split('.').pop().toLowerCase() : '', types = cfg?.limits?.fileDoc?.geminiTypes || []; return !types.includes(e) && ((/^(image|video|audio)\//.test(f.type) && !/\.(ts|mts)$/i.test(f.name)) || FC_NO_READ.test(e)); };
        const fcRefreshNote = () => {
            const bad = g.files.filter(fcUnreadable), types = (cfg?.limits?.fileDoc?.geminiTypes || []).map(x => `.${x}`).join(' ');
            if (!bad.length) return clearInputNote(g);
            setInputNote(g, `Gemini cannot read ${bad.map(f => `"${f.name}"`).join(', ')} directly, so it will probably refuse ${bad.length === 1 ? 'this file' : 'these files'}. ${bad.length === 1 ? 'It was' : 'They were'} still added.\nGemini reads these file types directly: ${types || 'PDF, images, video and audio'}, plus text and code. Word, PowerPoint and Excel (.docx, .pptx, .xlsx) are converted to text first.\nRemove ${bad.length === 1 ? 'it' : 'them'} if Gemini returns an error.`);
        };
        const setFcFile = g.doc ? async (file, onError = msg => setInputNote(g, msg), confirmed = false) => {
            if (g.processing) return onError(`${g.name} is busy right now. Please wait.`), false;
            if (!(file instanceof File)) return false;
            const bad = reason => (onError(`"${file.name}" ${reason} Your existing input was left unchanged.`), false);
            if (!file.size) return bad('is empty, so it was not added.');
            if (fcFullMsg()) return bad(`was not added. ${fcFullMsg()}`);
            const maxBytes = cfg?.limits?.fileDoc?.maxFileBytes;
            if (maxBytes && file.size > maxBytes) return bad(`is larger than the ${Math.round(maxBytes / 1048576)} MB per-file limit, so it was not added.`);
            const sameBytes = async other => {
                if (other.size !== file.size) return false;
                const [a, b] = await Promise.all([other, file].map(async f => new Uint8Array(await f.arrayBuffer())));
                return a.every((v, i) => v === b[i]);
            };
            for (const other of (g.file ? g.files : [])) if (await sameBytes(other)) return bad(`is already attached as "${other.name}", so it was not added again.`);
            if (fcFullMsg()) return bad(`was not added. ${fcFullMsg()}`);
            const row = makeEl('div', 'in_head fc_row'), viewBtn = makeEl('span', 'fp_view_btn', { textContent: '👁 View', title: 'View this file', tabIndex: 0 }), closeLabel = makeEl('span', 'close_btn', { textContent: '✖', title: 'Remove this file' });
            viewBtn.onclick = () => openFilePreview(file);
            viewBtn.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFilePreview(file); } };
            closeLabel.onclick = () => {
                if (g.processing) return;
                g.files.splice(g.files.indexOf(file), 1);
                g.file = g.files[0] || null;
                holder.remove();
                if (!g.file) g.actual.textContent = g.inputPlaceholder;
                fcRefreshNote();
            };
            if (!g.file) g.actual.textContent = '';
            row.append(makeEl('input', 'in_name', { type: 'text', value: file.name, title: file.name, readOnly: true }), viewBtn, closeLabel);
            const holder = inlineToggle(row, async () => file);
            g.actual.append(holder);
            g.files = [...(g.file ? g.files : []), file];
            g.file = g.files[0];
            fcRefreshNote();
            return true;
        } : null;
        if (g.doc) g.fileInput.removeAttribute('accept');
        if (g.doc) {
            const clearInputs = makeEl('button', 'out_clear_all', { type: 'button', id: 'fc_clear_all', textContent: '✖ Clear All Inputs' });
            clearInputs.onclick = async () => {
                if (!g.files?.length || !await uiConfirm('This removes every input currently added to Document.', { title: 'Clear all Document inputs?', tone: 'warn', okText: 'Clear all' })) return;
                g.files = [];
                g.file = null;
                g.lastFailedUrl = null;
                g.actual.textContent = g.inputPlaceholder;
                clearInputNote(g);
            };
            g.actual.after(clearInputs);
            new MutationObserver(() => clearInputs.disabled = g.fileInput.disabled).observe(g.fileInput, { attributes: true, attributeFilter: ['disabled'] });
        }
        g.cancel.onclick = () => {
            if (!g.processing || g.phase !== 'generating') return;
            discardJobOnServer(g.genToken);
            g.abort?.abort();
        };
        if (g.fileInput) g.fileInput.onchange = async e => {
            const picked = [...e.target.files], file = picked[0];
            e.target.value = '';
            e.target.blur();
            if (!file) return;
            if (g.loadingUrl) return setInputNote(g, 'A link is still loading. Please wait for it or cancel it first.');
            if (g.doc) for (const item of picked) await setFcFile(item);
            else await setGenInput(file);
        };
        Object.assign(g, {
            host: g, kinds: g.doc ? ['doc'] : [g.in], multi: !!g.doc, fullMsg: g.doc ? fcFullMsg : undefined, busy: () => g.processing || g.preparing,
            hasInput: () => !!g.file,
            add: (file, ctx) => g.doc ? setFcFile(file, ctx.onError, ctx.confirmed) : setGenInput(file, ctx.sourceUrl, ctx.onError, ctx.signal, ctx.token, ctx.confirmed),
            lock: (run, any) => {
                setDisabled(g.output.querySelector('.close_btn, .out_x'), run);
                setDisabled(g.submit, any);
                setDisabled(g.input, run);
                Object.values(g.optEls || {}).forEach(el => setDisabled(el, run));
                setDisabled(g.download, run);
                setDisabled(g.actual?.querySelector('.close_btn'), any);
                g.actual?.querySelectorAll('.fc_row .close_btn').forEach(x => setDisabled(x, any));
                document.querySelectorAll(`span[id^="${g.id}_to_"]`).forEach(btn => setDisabled(btn, run));
            }
        });
        if (g.urlInput) wireUrlFetch(g);
        form.onsubmit = async e => {
            e.preventDefault();
            if (g.processing) return;
            clearInputNote(g);
            if (g.loadingUrl) return preGenError(g, { kind: 'input', message: 'Your link is still being loaded. Please wait a moment.' }, { hideTime: true });
            const prompt = g.input.value.trim();
            const file = g.in ? g.file : null;
            if (g.in && !file) return preGenError(g, { kind: 'input', message: `Please add ${g.in === 'image' ? 'an image' : 'a video'} first, by file or link.` }, { hideTime: true });
            if (!prompt && !(g.id === 'vi' && g.optEls?.mode && g.optEls.mode.value !== 'nil')) return preGenError(g, { kind: 'input', message: 'Please write a prompt first.' }, { hideTime: true });
            const maxChars = cfg?.limits?.files?.promptChars;
            if (maxChars && prompt.length > maxChars) return preGenError(g, { kind: 'input', status: 413, message: `Your prompt is ${prompt.length.toLocaleString()} characters, but the maximum is ${maxChars.toLocaleString()}.` }, { hideTime: true });
            resetOutput(g);
            g.abort = new AbortController();
            g.token = null;
            g.genToken = null;
            g.phase = 'generating';
            const setGenControlsDisabled = (disabled, label = 'Cancel Generation') => {
                g.processing = disabled;
                syncLocks(g);
                syncAuthLock();
                g.cancel.textContent = label;
                g.cancel.style.display = disabled ? 'inline-flex' : 'none';
            };
            setGenControlsDisabled(true);
            const liveTimer = (span, init = {}) => {
                const st = { phase: 'generating', since: performance.now(), gen: 0, host: 0, showHost: false, id: 0, ...init };
                const read = () => { const d = (performance.now() - st.since) / 1000; return { gen: st.gen + (st.phase === 'generating' ? d : 0), host: st.host + (st.phase === 'hosting' ? d : 0) }; };
                const paint = () => { const { gen, host } = read(); paintTime(span, [['gen', 'Generation', gen], ...(st.showHost ? [['host', 'Hosting', host]] : [])]); };
                st.set = (phase, fixed = {}) => { const d = read(); Object.assign(st, { gen: d.gen, host: d.host, phase, since: performance.now() }, fixed); if (phase === 'hosting') st.showHost = true; paint(); };
                st.stop = () => clearInterval(st.id);
                st.id = setInterval(paint, 50);
                paint();
                return st;
            };
            const live = liveTimer(g.time);
            clearPostNotes(g);
            showBusy(g, { title: ({ tt: 'Generating your response', it: 'Analyzing your image', vt: 'Analyzing your video', ti: 'Generating your image', ii: 'Transforming your image', vi: 'Creating your image from the video', tv: 'Generating your video', iv: 'Animating your image', vv: 'Transforming your video', fc: 'Generating your response' })[g.id], kind: g.out, ...(g.doc && { hint: 'Text replies are usually quick. Creating files often takes 1 to 3 minutes. Please keep this tab open.' }), steps: [] });
            const readEvents = async (res, onEvent) => {
                const reader = res.body.getReader(), dec = new TextDecoder();
                let buf = '', result = null;
                const handle = line => {
                    if (!line.trim()) return;
                    let ev;
                    try { ev = JSON.parse(line); } catch { return; }
                    if (ev.type === 'error') throw Object.assign(new Error(ev.message || 'Something went wrong.'), { status: ev.status });
                    if (ev.type === 'result') result = ev; else onEvent(ev);
                };
                for (; ;) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    buf += dec.decode(value, { stream: true });
                    let i;
                    while ((i = buf.indexOf('\n')) >= 0) { handle(buf.slice(0, i)); buf = buf.slice(i + 1); }
                }
                handle(buf);
                return result;
            };
            const present = async (ev, live) => {
                live?.stop();
                const showFinalTimes = ev => paintTime(g.time, [['gen', 'Generation', ev.generationSeconds], ...(ev.hostingUsed ? [['host', 'Hosting', ev.hostingSeconds]] : [])]);
                showFinalTimes(ev);
                const closeOutput = () => {
                    if (g.processing) return;
                    g.token = null;
                    resetOutput(g);
                };
                const clearAllOutput = async () => {
                    if (g.processing) return;
                    if (await uiConfirm(`This removes everything shown in the ${g.name} output, including any files. This cannot be undone, so download what you need first.`, { title: 'Clear all output?', tone: 'warn', okText: 'Clear all output' })) closeOutput();
                };
                if (g.doc && ev.kind === 'text' && !ev.files && ev.outputExt) {
                    const name = `file.${String(ev.outputExt).replace(/[^a-z0-9+#_-]/gi, '') || 'txt'}`;
                    ev = { ...ev, files: [{ name, data: btoa(Array.from(new TextEncoder().encode(ev.text), c => String.fromCharCode(c)).join('')) }], text: name };
                }
                if (ev.kind === 'text' && ev.files) {
                    const list = makeEl('div', 'hc_files');
                    const outs = ev.files.map((f, i) => {
                        const bytes = Uint8Array.from(atob(f.data), c => c.charCodeAt(0)), ext = f.name.split('.').pop();
                        return { bytes, ext, name: outputFileName(`${g.name}${ev.files.length > 1 ? ` ${i + 1}` : ''}`, ext), text: bytes.includes(0) ? null : new TextDecoder().decode(bytes) };
                    });
                    outs.forEach(o => {
                        const row = fileRow(o.name, URL.createObjectURL(new Blob([o.bytes])));
                        row.insertBefore(fileRoutes(o), row.children[1]);
                        list.append(row);
                    });
                    const reply = ev.text !== ev.files.map(f => f.name).join('\n');
                    const mix = makeEl('div', 'fc_mix');
                    const clearAll = makeEl('button', 'out_clear_all', { type: 'button', textContent: '✖ Clear All Output' });
                    clearAll.onclick = clearAllOutput;
                    const heading = t => makeEl('h4', 'out_heading', { textContent: t });
                    const section = (title, body) => { const box = makeEl('section', 'out_section'); box.append(heading(title), body); return box; };
                    mix.append(clearAll, ...(reply ? [section('Textual Response', withTextBar(makeEl('div', 'tr_md', { innerHTML: markdownHtml(ev.text) }), () => ev.text, () => g.name), textRoutes(ev.text))] : []), section('Output Files', withDownloadAll(list)));
                    g.output.replaceChildren(mix);
                    g.rendered = true;
                    g.download.style.display = 'none';
                }
                else if (ev.kind === 'text') {
                    const isCode = g.id === 'fc' && Boolean(ev.outputExt), ext = String(ev.outputExt || 'txt').replace(/[^a-z0-9+#_-]/gi, '') || 'txt', lines = ev.text.split('\n').length - (ev.text.endsWith('\n') ? 1 : 0);
                    const words = (ev.text.trim().match(/\S+/g) || []).length;
                    const card = makeEl('section', 'text_result'), title = makeEl('div', 'tr_title'), actions = makeEl('div', 'tr_actions'), bar = makeEl('div', 'tr_bar'), stats = makeEl('div', 'tr_stats');
                    const copyBtn = makeEl('button', 'tr_raw', { type: 'button', textContent: 'Copy' });
                    title.append(makeEl('span', 'tr_dot'), makeEl('span', '', { textContent: isCode ? `Generated File (.${ext})` : 'AI Response' }));
                    const xBtn = makeEl('button', 'out_x', { type: 'button', textContent: '✖', title: 'Remove this output' });
                    actions.append(copyBtn, ...(g.doc ? [] : [xBtn]));
                    bar.append(title, actions, stats);
                    (isCode ? [`${lines.toLocaleString()} line${lines === 1 ? '' : 's'}`, `${ev.text.length.toLocaleString()} characters`, `.${ext} file`] : [`${words.toLocaleString()} word${words === 1 ? '' : 's'}`, `${ev.text.length.toLocaleString()} characters`, `~${Math.max(1, Math.round(words / 200))} min read`]).forEach(t => stats.append(makeEl('span', '', { textContent: t })));
                    const body = makeEl('div', 'tr_body'), md = isCode ? makeEl('pre', 'code_result', { textContent: ev.text }) : makeEl('div', 'tr_md', { innerHTML: markdownHtml(ev.text) });
                    body.append(md);
                    card.append(bar, body);
                    card.onclick = async e => {
                        const b = e.target.closest('button');
                        if (!b || !card.contains(b) || b.closest('.tx_bar')) return;
                        if (b === copyBtn) flashLabel(b, (await copyText(ev.text)) ? 'Copied ✓' : 'Copy failed');
                        else if (b === xBtn) { if (!g.processing) closeOutput(); }
                        else flashLabel(b, (await copyText(b.closest('.md_code')?.querySelector('code')?.textContent ?? '')) ? 'Copied ✓' : 'Failed');
                    };
                    output.replaceChildren(card);
                    if (g.doc) {
                        const clearAll = makeEl('button', 'out_clear_all', { type: 'button', textContent: '✖ Clear All Output' });
                        clearAll.onclick = clearAllOutput;
                        const box = makeEl('section', 'out_section');
                        box.append(makeEl('h4', 'out_heading', { textContent: isCode ? 'Output Files' : 'Textual Response' }), card, isCode ? fileRoutes({ bytes: new TextEncoder().encode(ev.text), ext, name: outputFileName(g.name, ext) }) : textRoutes(ev.text));
                        output.replaceChildren(clearAll, box);
                    }
                    output.result = { kind: 'text', text: ev.text, ...(isCode ? { ext, name: outputFileName(g.name, ext) } : {}) };
                    g.rendered = true;
                    g.download.style.display = g.doc ? 'none' : 'inline-flex';
                    g.download.onclick = () => {
                        const url = URL.createObjectURL(new Blob([ev.text], { type: 'text/plain' }));
                        saveUrl(url, outputFileName(g.name, isCode ? ext : 'txt'));
                        URL.revokeObjectURL(url);
                    };
                }
                else {
                    const blob = await (await accountFetch(`${EP().result}?${FLD().result.token}=${encodeURIComponent(ev.token)}`)).blob();
                    if (!blob.size) throw new Error('The server returned an empty file.');
                    await renderBlob(g.output, g.download, blob, outputFileName(g.name, getExtension(blob.type || ev.mime, g.out === 'image')), g.out === 'image' ? 'img' : 'video', true, closeOutput);
                    g.rendered = true;
                    if (ev.notice) setPostNote(g, 'notice', ev.notice, 'info');
                    if (ev.hostedLink && g.output.result) g.output.result.hostedLink = ev.hostedLink;
                    if (ev.token && g.output.result) g.output.result.token = ev.token;
                }
                const watchSave = async first => {
                    g.pending = first;
                    g.cancel.style.display = 'none';
                    const mine = () => g.pending?.token === first.token;
                    const pollMs = (cfg?.limits?.saving?.pollSeconds || 3) * 1000;
                    const shown = g.out === 'text' ? 'output' : g.out;
                    let unreachable = 0;
                    const apply = st => {
                        if (st.inputLink && g.in && g.file && g.file === file) g.sourceUrl = st.inputLink;
                        if (st.hostedLink && g.output.result) g.output.result.hostedLink = st.hostedLink;
                        if (st.saved) {
                            setPostNote(g, 'save', 'Saved to your account ✓', 'ok');
                            if (st.historyKey && g.noteEls?.save) g.noteEls.save.dataset.historyKey = st.historyKey;
                            g.pending = null;
                            if (acct.user) loadHistory(acct.user.uid, { quiet: true });
                            return true;
                        }
                        if (st.saveState === 'failed') {
                            setPostNote(g, 'save', `${g.name} - this result could not be saved to your history: ${st.saveError || 'unknown error'}. It will not be saved, so please download it. Your generated ${shown} is still on screen.`, 'error');
                            if (g.origSourceUrl !== undefined) g.sourceUrl = g.origSourceUrl;
                            g.pending = null;
                            return true;
                        }
                        const left = (st.hostFiles || []).filter(f => f.state !== 'hosted').map(f => f.name);
                        setPostNote(g, 'save', st.saveState === 'waiting'
                            ? `${g.name} - saving to your history is delayed (${st.lastError || 'the file host is not answering'}). It keeps trying again on its own, so you can keep working or even close this page.${left.length && left.length < (st.hostFiles || []).length ? ` Still to upload: ${left.join(', ')}.` : ''}`
                            : `${g.name} - saving to your history in the background...`, 'info');
                        return false;
                    };
                    if (apply(first)) return;
                    while (mine()) {
                        await new Promise(r => setTimeout(r, pollMs));
                        if (!mine()) return;
                        let st;
                        try { st = await (await accountFetch(`${EP().result}?${FLD().result.token}=${encodeURIComponent(first.token)}&${FLD().result.status}=1`)).json(); unreachable = 0; }
                        catch (err) {
                            if (err?.status === 404) { setPostNote(g, 'save', `${g.name} - the server no longer has this result, so whether it was saved is unknown. Check your history, and download your ${shown} if it is missing.`, 'error'); g.pending = null; return; }
                            if (++unreachable === 5) setPostNote(g, 'save', `${g.name} - cannot reach the server to check whether this was saved. It keeps saving in the background, and your history will show it.`, 'info');
                            continue;
                        }
                        if (!mine()) return;
                        if (apply(st)) return;
                    }
                };
                watchSave(ev);
                show(metaSpans(form));
            };
            try {
                const fld = FLD().generate;
                const makeOptions = byToken => {
                    const chosen = Object.entries(g.optEls || {}).map(([k, el]) => [fld[k], el.value]);
                    if (!g.in && !g.doc) return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [fld.prompt]: prompt, ...Object.fromEntries(chosen) }), signal: g.abort.signal };
                    const formData = new FormData();
                    if (g.doc) { if (g.file) g.files.forEach(f => formData.append(fld.file, f)); }
                    else if (byToken) formData.append(fld.sourceToken, g.sourceToken); else if (file) formData.append(fld.file, file);
                    formData.append(fld.prompt, prompt);
                    chosen.forEach(([k, v]) => formData.append(k, v));
                    return { method: 'POST', body: formData, signal: g.abort.signal };
                };
                let res;
                try { res = await apiFetch(EP().generate[g.id], makeOptions(!!(g.in && g.sourceToken)), g.fail); }
                catch (err) {
                    if (!(g.in && g.sourceToken && err?.status === 410)) throw err;
                    g.sourceToken = null;
                    res = await apiFetch(EP().generate[g.id], makeOptions(false), g.fail);
                }
                const final = await readEvents(res, ev => {
                    if (ev.type !== 'phase') return;
                    if (ev.phase === 'generating') g.genToken = ev.token;
                    g.phase = ev.phase;
                    live.set(ev.phase, { ...(ev.generationSeconds != null ? { gen: ev.generationSeconds } : {}), ...(ev.hostingSeconds != null ? { host: ev.hostingSeconds } : {}) });
                    if (ev.token) g.token = ev.token;
                });
                if (!final) throw new Error('The connection closed before the result arrived. Please try again.');
                await present(final, live);
            } catch (err) {
                live.stop();
                if (g.token && !g.rendered) {
                    try {
                        await present(await (await accountFetch(`${EP().result}?${FLD().result.token}=${encodeURIComponent(g.token)}&${FLD().result.meta}=1`)).json(), null);
                        return;
                    } catch { }
                    if (!g.rendered) g.token = null;
                }
                if (err?.name === 'AbortError') preGenError(g, { kind: 'cancelled', message: `You cancelled the ${g.name} generation.` });
                else if (g.rendered) setPostNote(g, 'error', `Something failed after generation: ${err.message}. Your generated output is still on screen.`, 'error');
                else preGenError(g, err);
            } finally {
                live.stop();
                g.abort = null;
                setGenControlsDisabled(false);
            }
        };
        routeTargets[g.id] = {
            name: g.name, form, takes: g.in ? [g.in] : g.doc ? ['doc', 'image', 'video'] : ['text'],
            accept: async (p, say) => {
                if (g.processing || g.loadingUrl) return say(`${g.name} is busy right now. Please wait.`), false;
                if (g.doc) return setFcFile(p.file || routeFile(p), say, false);
                if (p.kind !== 'text') return setGenInput(routeFile(p), p.hostedLink || null, say, null, p.token || null);
                const text = p.text;
                if (g.input.value.trim() && !(await confirmReplace(g.name, 'a prompt'))) return false;
                g.input.value = text;
                g.input.dispatchEvent(new Event('input'));
                g.input.focus({ preventScroll: true });
                return true;
            }
        };
    });
    vcTsInputs.forEach(inp => inp.onkeydown = e => { if (['.', '-', 'e', 'E', '+', 'Enter'].includes(e.key)) e.preventDefault(); });
    vcTs.start.forEach(inp => inp.onblur = () => afterClick(() => syncTimestamps('start')));
    vcTs.end.forEach(inp => inp.onblur = () => afterClick(() => syncTimestamps('end')));
    ieCropInputs.forEach(inp => { inp.onchange = () => ieReadCrop(); inp.onkeydown = e => { if (['.', '-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); if (e.key === 'Enter') { e.preventDefault(); ieReadCrop(); } }; });
    ieSliders.forEach(sl => { sl.oninput = () => ieSyncAdjust(); });
    [mv_global_video_speed, mv_global_image_duration].forEach(inp => inp.onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); });
    const bindRoute = span => {
        span.tabIndex = 0;
        span.setAttribute('role', 'button');
        span.onclick = async () => {
            if (span.hasAttribute('data-disabled')) return;
            const [sourceId, targetId] = span.id.split('_to_');
            if (routing) return toast('Another transfer is still in progress. Please wait a moment.');
            const host = (aiSpaces[sourceId] || ({ mv: mvHost, ie: ieHost })[sourceId] || vcHost), target = routeTargets[targetId], say = msg => setPostNote(host, 'route', msg, 'error');
            say.toClipper = msg => { setPostNote(host, 'route', ''); setInputNote(vcHost, msg); pageScroll(vcHost.form, { behavior: 'instant', block: 'view' }); };
            if (!target) return say('That destination is not available.');
            if (aiSpaces[sourceId]?.processing || ({ mv: mergerProcessing, vc: vcProcessing, ie: ieProcessing })[sourceId]) return;
            const payload = span.payload || ({ vc_start: vc_start_frame_preview, vc_end: vc_end_frame_preview, vc: vc_output, mv: mv_output, ie: ie_output, tt: tt_output, it: it_output, vt: vt_output, ti: ti_output, ii: ii_output, vi: vi_output, tv: tv_output, iv: iv_output, vv: vv_output, fc: document.getElementById('fc_output') })[sourceId]?.result;
            if (!payload) return say('Nothing to send yet. Generate or load something here first.');
            if (!target.takes.includes(payload.kind)) return say(`${target.name} cannot take ${{ text: 'text', image: 'an image', video: 'a video', doc: 'a document file' }[payload.kind]}.`);
            routing = true;
            try {
                if (!(await target.accept(payload, say))) return;
                if (payload.kind === 'text' || payload.kind === 'doc') pageScroll(target.form, { behavior: 'instant', block: 'view' });
                setPostNote(host, 'route', '');
                toast(`Sent to ${target.name}`);
            } catch (err) { say(`Failed to send: ${err.message}`); }
            finally { routing = false; }
        };
        span.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); span.click(); } };
    };
    const routeButton = (target, cls, parts, payload) => {
        const span = makeEl('span', cls, { id: `fc_to_${target}` });
        parts.forEach(([kind, label], i) => span.append(...(i ? [' \u2192 '] : []), makeEl('b', kind, { textContent: label })));
        span.payload = payload;
        bindRoute(span);
        return span;
    };
    const textRoutes = text => {
        const box = makeEl('div', 'routes');
        [['tt', 'text', 'Text'], ['ti', 'image', 'Image'], ['tv', 'video', 'Video']].forEach(([id, kind, label]) => box.append(routeButton(id, `route_${kind}`, [['text', 'Text'], [kind, label]], { kind: 'text', text })));
        return box;
    };
    const fileRoutes = o => {
        const box = makeEl('div', 'routes'), ext = String(o.ext).toLowerCase();
        const image = ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', bmp: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff', ico: 'image/x-icon', heic: 'image/heic', heif: 'image/heif', avif: 'image/avif' })[ext];
        const video = ({ mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', avi: 'video/x-msvideo', mkv: 'video/x-matroska', mpeg: 'video/mpeg', mpg: 'video/mpeg' })[ext];
        const kind = image ? 'image' : video ? 'video' : 'doc', mime = image || video || '';
        const file = new File([o.bytes], o.name, { type: mime }), payload = { kind, file, blob: file, name: o.name, mime };
        if (!/^(zip|7z|rar|gz|tar|bin|dat|exe|sqlite|db|gif|bmp|tiff?|ico|avif)$/.test(ext)) box.append(routeButton('fc', 'route_code', [['code', 'Document']], payload));
        if (kind === 'doc') return box;
        const name = image ? 'Image' : 'Video';
        [['t', 'text', 'Text'], ['i', 'image', 'Image'], ['v', 'video', 'Video']].forEach(([c, out, label]) => box.append(routeButton(`${kind[0]}${c}`, `route_${out}`, [[kind, name], [out, label]], payload)));
        (image ? [['ie', 'Image Editor'], ['mv', 'Video Merger']] : [['vc', 'Video Clipper'], ['mv', 'Video Merger']]).forEach(([id, label]) => box.append(routeButton(id, 'route_tool', [['tool', label]], payload)));
        return box;
    };
    document.querySelectorAll('[class^=route_]').forEach(bindRoute);
    updateClearAllButton();
    new MutationObserver(() => { if (relockQueued) return; relockQueued = true; requestAnimationFrame(() => { relockQueued = false; document.querySelectorAll('span[id$="_to_fc"]:not([id^="fc_"])').forEach(b => { const hide = /\.(gif|bmp|tiff?|ico|avif)$/i.test((b.id === 'ie_to_fc' && ie_output.result?.name) || ''); if (b.hidden !== hide) b.hidden = hide; });[vcH, mvH, ieH, ...Object.values(aiSpaces)].forEach(h => { if (typeof h.busy === 'function') syncLocks(h); }); }); }).observe(document.body, { childList: true, subtree: true });
    [[vcH, 'video'], [mvH, 'image or video'], [ieH, 'image']].forEach(([h, what]) => {
        Object.assign(h.urlInput, { placeholder: `…or paste an https:// ${what} link, then click away to fetch it`, inputMode: 'url', autocomplete: 'off', spellcheck: false });
        wireUrlFetch(h);
    });
    [[nav_text, sec_text], [nav_image, sec_image], [nav_video, sec_video], [document.getElementById('nav_code'), document.getElementById('sec_code')], [nav_tool, sec_others], [nav_history, null], [nav_footer, document.querySelector('footer')]].forEach(([btn, sec]) => btn.onclick = () => pageScroll(sec || document.querySelector('details'), { behavior: 'instant', block: 'start' }));
    [vcHost, mvHost, ieHost, ...Object.values(aiSpaces)].forEach(h => [h.output, h.actual].forEach(watchDisplay));
    Object.values(aiSpaces).forEach(g => {
        g.input.placeholder = ({
            tt: 'e.g. Write a friendly product description for a handmade ceramic mug…',
            it: 'e.g. Describe this image in detail, including objects, mood, and setting…',
            vt: 'e.g. Summarize this video scene by scene with key moments and timestamps…',
            ti: 'e.g. A lighthouse on a cliff at sunrise, soft watercolor style…',
            ii: 'e.g. Turn this photo into a neon-lit cyberpunk street scene, keep the composition…',
            vi: 'e.g. Create a clean poster-style still of the main subject in this video…',
            tv: 'e.g. A slow drone shot over a misty pine forest at dawn, cinematic…',
            iv: 'e.g. Animate this image: the camera slowly pushes in as clouds drift by…',
            vv: 'e.g. Restyle this video as a snowy evening, keep the original motion…',
            fc: 'e.g. Convert this Python script to Java, keep the same logic and comments. Or with no file: Write a SWI-Prolog program for family-tree ancestor queries…',
        })[g.id];
        if (g.doc) Object.assign(g.urlInput, { placeholder: '…or paste an https:// file link, then click away to fetch it', inputMode: 'url', autocomplete: 'off', spellcheck: false });
        if (!g.in) return;
        Object.assign(g.urlInput, { placeholder: `…or paste an https:// ${g.in} link, then click away to fetch it`, inputMode: 'url', autocomplete: 'off', spellcheck: false });
    });
    ['start', 'end'].forEach(side => [['hour', 'HH'], ['minute', 'MM', 59], ['second', 'SS', 59], ['ms', 'MS', 999]].forEach(([unit, placeholder, max]) => Object.assign(vcTs[side][['hour', 'minute', 'second', 'ms'].indexOf(unit)], { placeholder, min: '0', value: '0', ...(max && { max: String(max) }) })));
    document.querySelectorAll('label').forEach(l => {
        const n = l.nextElementSibling;
        if (n?.matches('input,textarea') ? n : n?.classList.contains('tx') ? n.querySelector('textarea') : null) l.htmlFor = (n?.matches('input,textarea') ? n : n?.classList.contains('tx') ? n.querySelector('textarea') : null).id;
    });
    await serverWake();
    try {
        cfg = await (await apiFetch('AI_Hub_Config', {}, 'Could not load the server settings.')).json();
        if (!cfg?.limits?.imageEditor?.maxSide) throw new Error('The running server is older than this page, so it does not send the Image Editor output limits. Stop the server and start it again so it loads the latest AI_Hub_Server.js, then reload this page.');
        ['image', 'video'].forEach(kind => { ACCEPT[kind] = (cfg?.formats || []).filter(f => f.kind === kind).flatMap(f => [f.mime, ...f.extensions.map(e => `.${e}`)]).join(','); });
        Object.values(aiSpaces).forEach(g => { if (g.in) g.fileInput.accept = ACCEPT[g.in]; });
        if (!cfg?.limits?.files?.preview) throw new Error('The running server is older than this page, so it does not send the file preview settings. Stop the server and start it again so it loads the latest AI_Hub_Server.js, then reload this page.');
        Object.values(aiSpaces).forEach(g => { if (g.doc) g.fileInput.removeAttribute('accept'); });
        vc_file.accept = ACCEPT.video;
        ie_file.accept = ACCEPT.image;
        mv_files.accept = `${ACCEPT.image},${ACCEPT.video}`;
        [vcHost.form, mvHost.form, ieHost.form].forEach(f => { f.noValidate = true; });
        if (!cfg?.limits?.clipper?.volume || !cfg?.limits?.clipper?.resolutions || !cfg?.limits?.imageEditor?.shapes) throw new Error('The running server is older than this page, so it does not send the Video Clipper volume or Image Editor shape settings. Stop the server and start it again so it loads the latest AI_Hub_Server.js, then reload this page.');
        { const lim = need().limits.clipper.volume; Object.assign(vc_volume, { min: String(lim.min), max: String(lim.max), step: '1' }); vcResetVolume(); }
        ieFillShapes();
        ieSliders.forEach(sl => { const lim = need().limits.imageEditor.adjust; Object.assign(sl, { min: String(lim.min), max: String(lim.max), step: '1', value: String(lim.default) }); });
        ieSyncAdjust();
        ieResetExport();
        [[mv_global_video_speed, 'speed'], [mv_global_image_duration, 'duration']].forEach(([input, kind]) => {
            const lim = mergerLimit(kind);
            Object.assign(input, { min: String(lim.min), max: lim.max === null ? '' : String(lim.max), step: mergerStep(kind), value: String(lim.default), placeholder: `${lim.min} - ${lim.max === null ? '\u221e' : lim.max}` });
            if (lim.max === null) input.removeAttribute('max');
        });
        Object.values(aiSpaces).forEach(g => {
            const opt = (cfg?.contract?.options || {})[g.id] || {};
            g.optEls = {};
            const prov = g.form.querySelector('h3 input');
            if (prov) {
                prov.value = opt.provider || '';
                prov.style.width = `calc(${prov.value.length}ch + 28px)`;
                prov.hidden = !prov.value;
            }
            const px = v => { const n = Number(v); return !Number.isInteger(n) ? v : n === 2160 ? '4K' : n === 4320 ? '8K' : `${n}p`; };
            [['mode', 'mode', v => (opt.modeLabels || {})[v] || v], ['model', 'models', v => v], ['resolution', 'resolution', px], ['quality', 'quality', px], ['duration', 'duration', v => Number.isInteger(Number(v)) ? `${v}s` : v], ['audio', 'audio', v => v]].forEach(([key, src, text]) => {
                const sel = g.form.querySelector(`.opt_ctl_${key}`), field = sel?.closest('label'), values = opt[src];
                if (!sel) return;
                const list = (values || []).filter(v => !['auto', 'nil'].includes(String(v)) || (['mode', 'audio', 'resolution'].includes(key) && String(v) === 'nil'));
                if (key === 'audio') list.sort((x, y) => ['true', 'false', 'nil'].indexOf(String(x)) - ['true', 'false', 'nil'].indexOf(String(y)));
                else if (key !== 'model' && list.every(v => Number.isFinite(Number(v)))) list.sort((x, y) => Number(x) - Number(y));
                sel.replaceChildren(...list.map(v => makeEl('option', '', { value: String(v), textContent: String(text(v)), title: String(key === 'mode' ? (opt.modeHints || {})[v] || v : v) })));
                field.hidden = !list.length;
                if (!list.length) return;
                g.optEls[key] = sel;
            });
            if (opt.modeModels && g.optEls.mode && g.optEls.model) {
                const modelSel = g.optEls.model, all = [...modelSel.options].map(o => ({ value: o.value, text: o.textContent, title: o.title }));
                g.optEls.mode.addEventListener('change', () => {
                    const only = opt.modeModels[g.optEls.mode.value], keep = modelSel.value, list = only ? all.filter(o => only.includes(o.value)) : all;
                    modelSel.replaceChildren(...list.map(o => makeEl('option', '', { value: o.value, textContent: o.text, title: o.title })));
                    modelSel.value = list.some(o => o.value === keep) ? keep : list[0]?.value || '';
                });
            }
            g.form.querySelector('.opts').hidden = !Object.values(g.optEls).some(el => !el.closest('label').hidden);
        });
        updateClearAllButton();
    } catch (err) {
        cfg = null;
        setAuthNote(`Could not load the server settings: ${err?.message || String(err)} Uploads, generation, clipping, merging and image editing stay unavailable until the backend is running and this page is reloaded.`);
    }
    try {
        const fb = window.firebase;
        fb.initializeApp(await (await apiFetch(EP().authenticationConfig, {}, 'Could not load the sign-in configuration.')).json());
        try { fb.analytics(); } catch { }
        auth = fb.auth();
    } catch (err) {
        authBtn.textContent = 'Sign-in unavailable'; authUnavailable = true; syncAuthLock();[user_name, user_email, accountcreationtime].forEach(el => { el.textContent = 'Unavailable'; });
        setAuthNote(`Sign-in is unavailable: ${err?.message || String(err) || 'Sign-in could not start.'}`);
    }
    if (auth) {
        auth.onIdTokenChanged(async user => { acct.token = user ? await user.getIdToken() : null; });
        let seenUid;
        auth.onAuthStateChanged(user => {
            const uid = user ? user.uid : null;
            if (seenUid !== undefined && seenUid !== uid) { history.scrollRestoration = 'manual'; location.reload(); return; }
            if (seenUid === undefined) try { if (sessionStorage.getItem('aihub_deleted')) { sessionStorage.removeItem('aihub_deleted'); toast('Your account and all its data were deleted', 5000); } } catch { }
            seenUid = uid;
            applyUser(user);
            bindPlan();
            refreshPlan();
        });
        window.addEventListener('focus', refreshPlan);
    }
    else applyUser(null);
};