/* =========================================================
   Portofolio Hadi Nugroho — main.js
   Tema scroll: API (0) → HIJAU (1) → BIRU (2)
   ========================================================= */
(() => {
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
let motionOn = !mq.matches;
let heroVisible = true;
const isDesktop = () => window.innerWidth > 900;

/* ---------- tema ---------- */
const THEMES = [
    { a: [255, 84, 28], b: [255, 184, 48], c: [200, 30, 10], bg: [16, 6, 4] },   // api
    { a: [34, 224, 122], b: [190, 242, 80], c: [0, 140, 84], bg: [4, 14, 9] },   // hijau
    { a: [56, 130, 255], b: [34, 211, 238], c: [99, 60, 255], bg: [4, 7, 18] }   // biru
];
const TH = { t: 0, w: [1, 0, 0], a: THEMES[0].a.slice(), b: THEMES[0].b.slice(), c: THEMES[0].c.slice(), bg: THEMES[0].bg.slice() };
window.TH = TH;
const root = document.documentElement;
let zones = [], bounds = [], target = 0, lastSet = -1;

function measureZones() {
    zones = $$('[data-theme]').map(el => ({ top: el.getBoundingClientRect().top + scrollY, th: +el.dataset.theme }))
        .sort((x, y) => x.top - y.top);
    bounds = [];
    for (let i = 1; i < zones.length; i++) {
        if (zones[i].th !== zones[i - 1].th) bounds.push({ y: zones[i].top, from: zones[i - 1].th, to: zones[i].th });
    }
}
function themeTarget() {
    const mid = scrollY + innerHeight * 0.55, band = innerHeight * 0.45;
    let t = zones.length ? zones[0].th : 0;
    for (const b of bounds) t += (b.to - b.from) * smooth(b.y - band, b.y + band, mid);
    return t;
}
function applyTheme(t) {
    const i = Math.min(1, Math.floor(t)), f = t - i;
    const A = THEMES[i], B = THEMES[i + 1];
    ['a', 'b', 'c', 'bg'].forEach(k => { for (let j = 0; j < 3; j++) TH[k][j] = Math.round(lerp(A[k][j], B[k][j], f)); });
    TH.w = [0, 1, 2].map(n => Math.max(0, 1 - Math.abs(t - n)));
    TH.t = t;
    root.style.setProperty('--a', TH.a.join(' '));
    root.style.setProperty('--b', TH.b.join(' '));
    root.style.setProperty('--c', TH.c.join(' '));
    root.style.setProperty('--bg', TH.bg.join(' '));
    $$('.lights button').forEach((el, n) => el.style.setProperty('--w', TH.w[n].toFixed(3)));
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = `rgb(${TH.bg.join(',')})`;
}
function themeTick() {
    target = themeTarget();
    TH.t += (target - TH.t) * (motionOn ? 0.09 : 1);
    if (Math.abs(TH.t - lastSet) > 0.0008) { applyTheme(TH.t); lastSet = TH.t; }
}

/* ---------- scroll halus (Lenis) ---------- */
let lenis = null;
function initLenis() {
    if (lenis || !motionOn || !window.Lenis) return;
    lenis = new window.Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    root.classList.add('lenis');
}
function killLenis() { if (lenis) { lenis.destroy(); lenis = null; root.classList.remove('lenis'); } }
function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    else el.scrollIntoView({ behavior: motionOn ? 'smooth' : 'auto' });
}

/* ---------- teks per huruf ---------- */
$$('[data-split]').forEach(el => {
    let i = 0;
    const walk = node => {
        [...node.childNodes].forEach(n => {
            if (n.nodeType === 3) {
                const frag = document.createDocumentFragment();
                n.textContent.replace(/\s+/g, ' ').split(/( )/).forEach(word => {
                    if (!word) return;
                    if (word === ' ') { const s = document.createElement('span'); s.className = 'sp'; frag.appendChild(s); return; }
                    const w = document.createElement('span'); w.className = 'w';
                    [...word].forEach(ch => {
                        const o = document.createElement('span'); o.className = 'ch';
                        const inner = document.createElement('span'); inner.textContent = ch; inner.style.setProperty('--i', i++);
                        o.appendChild(inner); w.appendChild(o);
                    });
                    frag.appendChild(w);
                });
                n.replaceWith(frag);
            } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
        });
    };
    walk(el);
    // gradasi teks harus ada di tiap huruf agar tetap terlihat
    if (el.classList.contains('grad') || el.classList.contains('fire')) $$('.ch > span', el).forEach(s => s.classList.add(el.classList.contains('fire') ? 'fire' : 'grad'));
    $$('.grad .ch > span', el).forEach(s => s.classList.add('grad'));
});

/* gradasi horizontal yang menyambung di semua huruf */
function gradLetters() {
    $$('.grad').forEach(g => {
        const letters = $$('.ch > span.grad', g); if (!letters.length) return;
        const r = g.getBoundingClientRect();
        letters.forEach(s => {
            const lr = s.parentNode.getBoundingClientRect();
            s.style.backgroundSize = r.width.toFixed(1) + 'px 100%';
            s.style.backgroundPosition = (-(lr.left - r.left)).toFixed(1) + 'px 0';
        });
    });
}
document.fonts && document.fonts.ready.then(gradLetters);
addEventListener('resize', gradLetters);
addEventListener('load', gradLetters);

/* ---------- animasi masuk ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
function startReveals() { $$('[data-reveal], [data-split], .sk-card').forEach(el => io.observe(el)); }

/* ---------- angka berjalan ---------- */
const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now();
    const run = t => { const p = clamp((t - t0) / 1400, 0, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(run); };
    motionOn ? requestAnimationFrame(run) : (el.textContent = end);
    cio.unobserve(el);
}), { threshold: 0.6 });
$$('[data-count]').forEach(el => cio.observe(el));

/* ---------- teks peran yang diketik ---------- */
(function typed() {
    const el = $('#typed'); if (!el) return;
    const words = ['PHP & MySQL', 'Java Web', 'Laravel', 'Arduino Uno', 'UI yang rapi'];
    let w = 0, c = words[0].length, del = true;
    const tick = () => {
        if (!motionOn) { el.textContent = words[0]; return setTimeout(tick, 1000); }
        const word = words[w];
        c += del ? -1 : 1;
        el.textContent = word.slice(0, c);
        let wait = del ? 45 : 85;
        if (!del && c === word.length) { del = true; wait = 1800; }
        else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
        setTimeout(tick, wait);
    };
    setTimeout(tick, 2600);
})();

/* =========================================================
   LATAR PARTIKEL: bara api → kunang-kunang → bintang
   ========================================================= */
const fx = (function particles() {
    const cv = $('#fx'), ctx = cv.getContext('2d');
    let W, H, dpr, parts = [], shoots = [], mouse = { x: -999, y: -999 };
    const N = () => (innerWidth < 700 ? 70 : 150);
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        W = innerWidth; H = innerHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = N();
        while (parts.length < n) parts.push(mk(true));
        parts.length = n;
    }
    function mk(any) {
        return { x: Math.random() * W, y: any ? Math.random() * H : H + 20, s: Math.random(), s2: Math.random(), r: 0.6 + Math.random() * 1.6, ph: Math.random() * 6.28 };
    }
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    let last = performance.now(), time = 0;
    function frame(now) {
        const dt = Math.min(now - last, 50); last = now;
        const k = motionOn ? dt / 16.67 : 0;
        time += motionOn ? dt : 0;
        const [wf, wg, wb] = TH.w;
        ctx.clearRect(0, 0, W, H);

        // cahaya besar di belakang
        ctx.globalCompositeOperation = 'lighter';
        const blob = (x, y, r, col, al) => {
            if (al < 0.01) return;
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`);
            ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
        };
        const s1 = Math.sin(time * 0.0004), s2 = Math.cos(time * 0.0003);
        blob(W * (0.5 + s1 * 0.08), H * 1.08, Math.max(W, H) * 0.75, '255,70,20', 0.09 * wf);
        blob(W * (0.15 + s2 * 0.05), H * 1.0, W * 0.4, '255,150,40', 0.07 * wf);
        blob(W * (0.2 + s1 * 0.06), H * 0.05, Math.max(W, H) * 0.6, '30,220,120', 0.16 * wg);
        blob(W * (0.85 + s2 * 0.05), H * 0.7, W * 0.45, '170,240,70', 0.08 * wg);
        blob(W * (0.82 + s1 * 0.05), H * 0.22, Math.max(W, H) * 0.6, '60,110,255', 0.2 * wb);
        blob(W * (0.1 + s2 * 0.05), H * 0.85, W * 0.45, '30,200,240', 0.1 * wb);

        const A = TH.a, B = TH.b;
        for (const p of parts) {
            // kecepatan tiap mode
            const fx_ = Math.sin(time * 0.0018 + p.ph) * 0.7, fy = -(0.7 + p.s * 2.0);
            const gx = Math.cos(p.ph + time * 0.0005 * (0.5 + p.s)) * 0.45, gy = Math.sin(p.ph * 1.7 + time * 0.0004) * 0.35;
            const bx = 0.03, by = 0.06 + p.s * 0.08;
            let vx = wf * fx_ + wg * gx + wb * bx, vy = wf * fy + wg * gy + wb * by;
            // tolak kursor
            const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
            if (d2 < 14400) { const f = (1 - Math.sqrt(d2) / 120) * 2.2; vx += dx / 120 * f; vy += dy / 120 * f; }
            p.x += vx * k; p.y += vy * k;
            if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
            if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
            if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;

            const flick = 0.55 + 0.45 * Math.sin(time * 0.012 + p.ph * 7);
            const pulse = Math.pow(0.5 + 0.5 * Math.sin(time * 0.0028 + p.ph * 9), 2);
            const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(time * 0.002 + p.ph * 13));
            const al = wf * Math.pow(clamp(p.y / H, 0, 1), 0.7) * flick + wg * (0.15 + 0.85 * pulse) + wb * tw * 0.85;
            const r = p.r * (wf * (1.3 + flick * 0.6) + wg * 1.5 + wb * 0.75);
            const m = p.s2;
            const col = `${Math.round(lerp(A[0], B[0], m))},${Math.round(lerp(A[1], B[1], m))},${Math.round(lerp(A[2], B[2], m))}`;
            ctx.fillStyle = `rgba(${col},${(al * 0.16).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, r * 4.5, 0, 6.283); ctx.fill();
            ctx.fillStyle = `rgba(${col},${Math.min(1, al).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill();
        }

        // bintang jatuh di mode biru
        if (motionOn && wb > 0.6 && Math.random() < 0.012 * k) shoots.push({ x: Math.random() * W * 0.8 + W * 0.2, y: Math.random() * H * 0.4, l: 0 });
        ctx.lineCap = 'round';
        shoots = shoots.filter(s => {
            s.l += 0.022 * k; s.x -= 9 * k; s.y += 4.5 * k;
            const a = Math.sin(Math.min(1, s.l) * Math.PI) * wb;
            const g = ctx.createLinearGradient(s.x, s.y, s.x + 120, s.y - 60);
            g.addColorStop(0, `rgba(${B.join(',')},${a})`); g.addColorStop(1, `rgba(${B.join(',')},0)`);
            ctx.strokeStyle = g; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + 120, s.y - 60); ctx.stroke();
            return s.l < 1;
        });
        ctx.globalCompositeOperation = 'source-over';
    }
    resize();
    addEventListener('resize', resize);
    return { frame };
})();

/* =========================================================
   ASAP / API (simulasi fluida WebGL2) — diaduk dengan kursor
   ========================================================= */
const smoke = (function fluid() {
    const cv = $('#smoke');
    const gl = cv && cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) { if (cv) cv.remove(); return null; }
    const mobile = Math.min(innerWidth, innerHeight) < 700 || !fine;
    const SIM = mobile ? 96 : 128, DYE = mobile ? 384 : 768, PRESS_IT = mobile ? 14 : 20;
    const VS = `#version 300 es
in vec2 aPos; uniform vec2 texel; out vec2 vUv, vL, vR, vT, vB;
void main(){ vUv=aPos*.5+.5; vL=vUv-vec2(texel.x,0.); vR=vUv+vec2(texel.x,0.); vT=vUv+vec2(0.,texel.y); vB=vUv-vec2(0.,texel.y); gl_Position=vec4(aPos,0.,1.); }`;
    const H = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 vUv, vL, vR, vT, vB; out vec4 o;
`;
    const FS = {
        splat: H + `uniform sampler2D uT; uniform float aspect, radius; uniform vec3 color; uniform vec2 point;
void main(){ vec2 p=vUv-point; p.x*=aspect; o=vec4(texture(uT,vUv).xyz+exp(-dot(p,p)/radius)*color,1.); }`,
        advect: H + `uniform sampler2D uV, uS; uniform vec2 vTexel; uniform float dt, diss;
void main(){ vec2 c=vUv-dt*texture(uV,vUv).xy*vTexel; o=texture(uS,c)/(1.+diss*dt); o.a=1.; }`,
        div: H + `uniform sampler2D uV;
void main(){ float L=texture(uV,vL).x, R=texture(uV,vR).x, T=texture(uV,vT).y, B=texture(uV,vB).y; vec2 C=texture(uV,vUv).xy;
if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y; o=vec4(.5*(R-L+T-B),0.,0.,1.); }`,
        curl: H + `uniform sampler2D uV;
void main(){ float L=texture(uV,vL).y, R=texture(uV,vR).y, T=texture(uV,vT).x, B=texture(uV,vB).x; o=vec4(.5*(R-L-T+B),0.,0.,1.); }`,
        vort: H + `uniform sampler2D uV, uC; uniform float curl, dt;
void main(){ float L=texture(uC,vL).x, R=texture(uC,vR).x, T=texture(uC,vT).x, B=texture(uC,vB).x, C=texture(uC,vUv).x;
vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+.0001; f*=curl*C; f.y*=-1.;
vec2 v=texture(uV,vUv).xy+f*dt; o=vec4(clamp(v,-1000.,1000.),0.,1.); }`,
        press: H + `uniform sampler2D uP, uD;
void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x; o=vec4((L+R+B+T-texture(uD,vUv).x)*.25,0.,0.,1.); }`,
        grad: H + `uniform sampler2D uP, uV;
void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x; o=vec4(texture(uV,vUv).xy-vec2(R-L,T-B),0.,1.); }`,
        clear: H + `uniform sampler2D uT; uniform float value; void main(){ o=value*texture(uT,vUv); }`,
        show: H + `uniform sampler2D uT; uniform float gain; uniform vec3 cA, cB;
void main(){ float d=texture(uT,vUv).r*gain; d=1.-exp(-d*1.1);
vec3 base=mix(cA,cB,smoothstep(.3,.9,d)); float L=dot(base,vec3(.3,.59,.11)); base=mix(vec3(L),base,.62); base/=max(L,.3)*1.7;
o=vec4(pow(base*d,vec3(1.1))*.9,1.); }`
    };
    function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; }
    const vs = sh(gl.VERTEX_SHADER, VS);
    const P = {};
    try {
        for (const k in FS) {
            const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS[k]));
            gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
            if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p);
            const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
            for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
            P[k] = { p, u };
        }
    } catch (err) { console.warn('smoke off:', err); cv.remove(); return null; }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);

    function fbo(w, h) {
        gl.activeTexture(gl.TEXTURE0);
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        return { t, f, w, h, tx: [1 / w, 1 / h] };
    }
    const dbl = (w, h) => { let a = fbo(w, h), b = fbo(w, h); return { get r() { return a; }, get w() { return b; }, swap() { [a, b] = [b, a]; } }; };
    const res = n => { const asp = gl.drawingBufferWidth / gl.drawingBufferHeight; return asp > 1 ? [Math.round(n * asp), n] : [n, Math.round(n / asp)]; };
    let vel, dye, prs, dvg, crl;
    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1);
        cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
        const [sw, shh] = res(SIM), [dw, dh] = res(DYE);
        vel = dbl(sw, shh); dye = dbl(dw, dh); prs = dbl(sw, shh); dvg = fbo(sw, shh); crl = fbo(sw, shh);
    }
    resize();
    let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(resize, 200); });

    let unit = 0;
    const tex = (prog, name, fb) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, fb.t); gl.uniform1i(prog.u[name], unit++); };
    function use(name, texel) { const pr = P[name]; gl.useProgram(pr.p); unit = 0; if (pr.u.texel) gl.uniform2fv(pr.u.texel, texel); return pr; }
    function blit(target) {
        if (target) { gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.f); }
        else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
        gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }
    const aspect = () => cv.width / cv.height;
    function splat(x, y, dx, dy, col, rad) {
        let pr = use('splat', vel.r.tx);
        tex(pr, 'uT', vel.r); gl.uniform1f(pr.u.aspect, aspect()); gl.uniform2f(pr.u.point, x, y);
        gl.uniform3f(pr.u.color, dx, dy, 0); gl.uniform1f(pr.u.radius, rad * (aspect() > 1 ? aspect() : 1) / 100);
        blit(vel.w); vel.swap();
        pr = use('splat', dye.r.tx); tex(pr, 'uT', dye.r); gl.uniform1f(pr.u.aspect, aspect()); gl.uniform2f(pr.u.point, x, y);
        gl.uniform3f(pr.u.color, col[0], col[1], col[2]); gl.uniform1f(pr.u.radius, rad * (aspect() > 1 ? aspect() : 1) / 100);
        blit(dye.w); dye.swap();
    }
    function step(dt) {
        let pr = use('curl', vel.r.tx); tex(pr, 'uV', vel.r); blit(crl);
        pr = use('vort', vel.r.tx); tex(pr, 'uV', vel.r); tex(pr, 'uC', crl); gl.uniform1f(pr.u.curl, 28); gl.uniform1f(pr.u.dt, dt); blit(vel.w); vel.swap();
        pr = use('div', vel.r.tx); tex(pr, 'uV', vel.r); blit(dvg);
        pr = use('clear', prs.r.tx); tex(pr, 'uT', prs.r); gl.uniform1f(pr.u.value, 0.8); blit(prs.w); prs.swap();
        pr = use('press', prs.r.tx); gl.uniform1i(pr.u.uD, 0);
        for (let i = 0; i < PRESS_IT; i++) { unit = 0; tex(pr, 'uD', dvg); tex(pr, 'uP', prs.r); blit(prs.w); prs.swap(); }
        pr = use('grad', vel.r.tx); tex(pr, 'uP', prs.r); tex(pr, 'uV', vel.r); blit(vel.w); vel.swap();
        pr = use('advect', vel.r.tx); tex(pr, 'uV', vel.r); tex(pr, 'uS', vel.r); gl.uniform2fv(pr.u.vTexel, vel.r.tx); gl.uniform1f(pr.u.dt, dt); gl.uniform1f(pr.u.diss, 0.25); blit(vel.w); vel.swap();
        pr = use('advect', dye.r.tx); tex(pr, 'uV', vel.r); tex(pr, 'uS', dye.r); gl.uniform2fv(pr.u.vTexel, vel.r.tx); gl.uniform1f(pr.u.dt, dt); gl.uniform1f(pr.u.diss, 1.25); blit(dye.w); dye.swap();
    }
    function show() { const pr = use('show', dye.r.tx); tex(pr, 'uT', dye.r); gl.uniform1f(pr.u.gain, 1);
        gl.uniform3f(pr.u.cA, TH.a[0] / 255, TH.a[1] / 255, TH.a[2] / 255); gl.uniform3f(pr.u.cB, TH.b[0] / 255, TH.b[1] / 255, TH.b[2] / 255); blit(null); }

    // warna asap dari tema saat ini
    // kepadatan asap (warna diberikan saat ditampilkan, mengikuti tema)
    const col = (r, k) => { const v = k * (.6 + .8 * r); return [v, v, v]; };
    // kursor mengaduk asap
    let px = null, py = null, moved = 0;
    addEventListener('pointermove', e => {
        const x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight;
        if (px !== null && motionOn) {
            const dx = (x - px) * 6000, dy = (y - py) * 6000;
            if (Math.abs(dx) + Math.abs(dy) > 1) queue.push([x, y, dx, dy, col(Math.random(), 0.14), 0.4]);
        }
        px = x; py = y; moved = performance.now();
    }, { passive: true });
    const queue = [];
    let acc = 0;
    function ambient(dt) {
        const [wf, wg, wb] = TH.w;
        acc += dt;
        // asap tipis naik pelan dari bawah layar, di semua bagian
        if (Math.random() < 0.55) {
            const k = 0.034 * wf + 0.015 * (wg + wb);
            queue.push([Math.random(), -0.03, (Math.random() - .5) * 260, 230 + Math.random() * 300, col(Math.random(), k), 0.9 + Math.random() * 0.9]);
        }
        // sesekali kepulan kecil melayang di tengah layar
        if (Math.random() < 0.025) {
            const a = Math.random() * 6.283, sp = 120 + Math.random() * 180;
            queue.push([Math.random(), 0.1 + Math.random() * 0.6, Math.cos(a) * sp, Math.abs(Math.sin(a)) * sp, col(Math.random(), 0.02), 1.3 + Math.random()]);
        }
    }
    let last = performance.now(), running = true;
    document.addEventListener('visibilitychange', () => { running = !document.hidden; last = performance.now(); });
    // tembakan pembuka agar asap langsung terlihat
    for (let i = 0; i < 9; i++) queue.push([Math.random(), Math.random() * 0.35, (Math.random() - .5) * 600, 500 + Math.random() * 700, col(Math.random(), 0.08), 1.4]);
    function frame(now) {
        if (!running) return;
        const dt = Math.min((now - last) / 1000, 0.033); last = now;
        if (!motionOn) { show(); return; }
        ambient(dt);
        while (queue.length) { const q = queue.shift(); splat(...q); }
        step(dt); show();
    }
    return { frame };
})();

/* =========================================================
   ID CARD LANYARD (fisika Verlet)
   ========================================================= */
(function lanyard() {
    const stage = $('#lanyard-stage'); if (!stage) return;
    const cv = $('#lanyard-canvas'), ctx = cv.getContext('2d');
    const badge = $('#badge'), card = $('#badge-card'), hint = $('#lanyard-hint');
    const SEG = 14, GRAVITY = 0.55, DAMP = 0.985, ITER = 22;
    let W, H, dpr, anchor, segLen, D, ropeLen, pts = [], C, drag = null, flipped = false;
    let ry = 0, rx = 0, vry = 0, vrx = 0, hoverRX = 0, hoverRY = 0;
    const TEXT = ' HADI NUGROHO • PORTFOLIO • ';
    const mk = (x, y, inv) => ({ x, y, px: x, py: y, inv });

    function layout() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = stage.clientWidth; H = stage.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const mobile = W <= 900;
        D = badge.offsetHeight / 2;
        const ax = mobile ? W / 2 : Math.min(W - 160, Math.max(W * 0.74, 760));
        anchor = { x: ax, y: -30 };
        const centerY = mobile ? 250 : H * 0.48;
        ropeLen = Math.max(70, centerY - D - anchor.y);
        segLen = ropeLen / SEG;
        const kick = mobile ? 90 : 170;
        pts = [];
        for (let i = 0; i <= SEG; i++) { const f = i / SEG; pts.push(mk(anchor.x + kick * f * f, anchor.y + ropeLen * f, i === 0 ? 0 : 1)); }
        const end = pts[SEG]; C = mk(end.x + kick * 0.3, end.y + D, 0.35);
        badge.classList.add('ready');
    }
    function satisfy(a, b, len) {
        const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.0001, w = a.inv + b.inv; if (!w) return;
        const diff = (dist - len) / dist / w;
        a.x += dx * diff * a.inv; a.y += dy * diff * a.inv; b.x -= dx * diff * b.inv; b.y -= dy * diff * b.inv;
    }
    function integrate(p) {
        if (!p.inv) return;
        let vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP; const sp = Math.hypot(vx, vy);
        if (sp > 45) { vx *= 45 / sp; vy *= 45 / sp; }
        p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + GRAVITY;
    }
    function step(t) {
        pts.forEach(integrate);
        if (drag) { C.px = C.x; C.py = C.y; C.x += (drag.tx - C.x) * 0.6; C.y += (drag.ty - C.y) * 0.6; C.inv = 0; }
        else { C.inv = 0.35; integrate(C); if (motionOn) C.x += Math.sin(t * 0.0011) * 0.06; }
        for (let k = 0; k < ITER; k++) { for (let i = 0; i < SEG; i++) satisfy(pts[i], pts[i + 1], segLen); satisfy(pts[SEG], C, D); }
        if (!drag) { C.x = clamp(C.x, 20, W - 20); C.y = Math.min(H - 20, C.y); }
    }
    function render() {
        ctx.clearRect(0, 0, W, H);
        const P = pts;
        const path = () => {
            ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y);
            for (let i = 1; i < P.length - 1; i++) { const mx = (P[i].x + P[i + 1].x) / 2, my = (P[i].y + P[i + 1].y) / 2; ctx.quadraticCurveTo(P[i].x, P[i].y, mx, my); }
            ctx.lineTo(P[P.length - 1].x, P[P.length - 1].y);
        };
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
        path(); ctx.strokeStyle = '#0a0808'; ctx.lineWidth = 22; ctx.stroke(); ctx.restore();
        const g = ctx.createLinearGradient(0, 0, 0, P[P.length - 1].y);
        g.addColorStop(0, `rgb(${TH.c.join(',')})`); g.addColorStop(1, `rgb(${TH.a.join(',')})`);
        path(); ctx.strokeStyle = g; ctx.lineWidth = 18; ctx.stroke();
        ctx.save();
        ctx.font = '700 8px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let acc = 0, ci = 0;
        for (let i = 0; i < P.length - 1; i++) {
            const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len, ny = dx / len, ang = Math.atan2(dy, dx);
            ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
            [-7, 7].forEach(o => { ctx.beginPath(); ctx.moveTo(a.x + nx * o, a.y + ny * o); ctx.lineTo(b.x + nx * o, b.y + ny * o); ctx.stroke(); });
            ctx.setLineDash([]);
            for (let d = (8 - acc % 8) % 8; d < len; d += 8) {
                const x = a.x + dx * d / len, y = a.y + dy * d / len;
                if (y < 0) { ci++; continue; }
                ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = 'rgba(255,255,255,0.9)';
                ctx.fillText(TEXT[ci % TEXT.length], 0, 0.5); ctx.restore(); ci++;
            }
            acc += len;
        }
        ctx.restore();
        const end = P[P.length - 1], vx = C.x - end.x, vy = C.y - end.y, angle = Math.atan2(-vx, vy);
        badge.style.transform = `translate(${end.x - badge.offsetWidth / 2}px, ${end.y}px) rotate(${angle}rad)`;
        const cvx = C.x - C.px, cvy = C.y - C.py;
        const tRY = (flipped ? 180 : 0) + clamp(cvx * 2.4, -38, 38) + hoverRY, tRX = clamp(-cvy * 1.4, -20, 20) + hoverRX;
        vry = (vry + (tRY - ry) * 0.08) * 0.82; ry += vry; vrx = (vrx + (tRX - rx) * 0.1) * 0.8; rx += vrx;
        card.style.setProperty('--ry', ry.toFixed(2) + 'deg'); card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        card.style.setProperty('--shine', (50 + ((ry % 360) - (flipped ? 180 : 0)) * 1.6).toFixed(1) + '%');
    }
    const toStage = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    badge.addEventListener('pointerdown', e => {
        e.preventDefault(); badge.setPointerCapture(e.pointerId);
        const p = toStage(e); drag = { ox: p.x - C.x, oy: p.y - C.y, tx: C.x, ty: C.y };
        badge.classList.add('dragging'); hint.classList.add('hide');
    });
    badge.addEventListener('pointermove', e => {
        const p = toStage(e);
        if (drag) {
            let tx = p.x - drag.ox, ty = p.y - drag.oy;
            const maxR = ropeLen + D + 70, dx = tx - anchor.x, dy = ty - anchor.y, dd = Math.hypot(dx, dy);
            if (dd > maxR) { tx = anchor.x + dx / dd * maxR; ty = anchor.y + dy / dd * maxR; }
            drag.tx = clamp(tx, 10, W - 10); drag.ty = clamp(ty, 10, H - 10);
        } else if (e.pointerType === 'mouse') {
            const r = badge.getBoundingClientRect();
            hoverRY = ((e.clientX - r.left) / r.width - 0.5) * 18; hoverRX = -((e.clientY - r.top) / r.height - 0.5) * 14;
        }
    });
    const release = () => { drag = null; badge.classList.remove('dragging'); };
    badge.addEventListener('pointerup', release);
    badge.addEventListener('pointercancel', release);
    badge.addEventListener('pointerleave', () => { hoverRX = hoverRY = 0; });
    let lastTap = 0;
    badge.addEventListener('pointerup', () => { const now = performance.now(); if (now - lastTap < 320) { flipped = !flipped; lastTap = 0; } else lastTap = now; });
    let last = performance.now(), accT = 0, started = false;
    function loop(t) {
        accT += Math.min(t - last, 100); last = t;
        if (heroVisible) { while (accT >= 16.67) { step(t); accT -= 16.67; } render(); } else accT = 0;
        requestAnimationFrame(loop);
    }
    let lastW = 0;
    addEventListener('resize', () => {
        if (!started) return;
        if (stage.clientWidth !== lastW) { lastW = stage.clientWidth; layout(); }
        else { H = stage.clientHeight; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    });
    const start = () => { if (started) return; started = true; lastW = stage.clientWidth; layout(); requestAnimationFrame(loop); };
    const img = badge.querySelector('img');
    if (img.complete) start(); else { img.addEventListener('load', start, { once: true }); img.addEventListener('error', start, { once: true }); }
    new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; }).observe($('#home'));
})();

/* =========================================================
   PROJECT: geser horizontal saat scroll (desktop)
   ========================================================= */
const pj = (function projects() {
    const sec = $('#projects'), track = $('#pj-track'), bar = $('#pj-bar'), count = $('#pj-count');
    const cards = $$('.pj-card', track);
    let max = 0;
    function size() {
        if (!isDesktop()) { sec.style.height = ''; track.style.transform = ''; return; }
        max = Math.max(0, track.scrollWidth - innerWidth);
        sec.style.height = (max + innerHeight) + 'px';
    }
    function update() {
        if (!isDesktop()) return;
        const top = sec.getBoundingClientRect().top;
        const p = max ? clamp(-top / max, 0, 1) : 0;
        track.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
        bar.style.setProperty('--p', p.toFixed(4));
        // kartu yang paling dekat ke tengah layar
        let best = 0, bd = 1e9;
        cards.forEach((c, i) => {
            const r = c.getBoundingClientRect(), mid = r.left + r.width / 2, d = Math.abs(mid - innerWidth / 2);
            if (d < bd) { bd = d; best = i; }
            const v = c.querySelector('.browser:not(.second), .device');
            if (v && motionOn) v.style.setProperty('--px', ((mid - innerWidth / 2) * -0.04).toFixed(1) + 'px');
        });
        count.textContent = String(best + 1).padStart(2, '0');
    }
    return { size, update };
})();

/* geser teks besar pemisah tema */
function shiftLines() {
    $$('[data-shift]').forEach(el => {
        const r = el.getBoundingClientRect(), dir = +el.dataset.shift;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        el.style.transform = `translate3d(${(dir * p * 30 - (dir > 0 ? 25 : 10)).toFixed(2)}%,0,0)`;
    });
}

/* garis timeline mengisi saat scroll */
function timelines() {
    $$('[data-tl]').forEach(el => {
        const r = el.getBoundingClientRect();
        const p = clamp((innerHeight * 0.75 - r.top) / r.height, 0, 1);
        el.style.setProperty('--p', p.toFixed(3));
    });
}

/* ---------- navigasi ---------- */
const navLinks = $$('[data-nav]'), ind = $('#nav-ind'), nav = $('#nav');
let curNav = '';
function setNav(id) {
    if (id === curNav) return; curNav = id;
    navLinks.forEach(a => {
        const on = a.dataset.nav === id; a.classList.toggle('active', on);
        if (on && ind) { ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; }
    });
}
function navSpy() {
    const mid = innerHeight * 0.4;
    let id = 'home';
    ['home', 'about', 'projects', 'skills', 'certificates', 'contact'].forEach(s => { const el = document.getElementById(s); if (el && el.getBoundingClientRect().top <= mid) id = s; });
    setNav(id);
}
let lastY = 0;
function navHide() {
    const y = scrollY;
    nav.classList.toggle('hide', y > 300 && y > lastY + 4 && !nav.classList.contains('open'));
    if (y < lastY - 4 || y < 300) nav.classList.remove('hide');
    document.body.classList.toggle('nav-hidden', nav.classList.contains('hide'));
    lastY = y;
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1); const el = document.getElementById(id);
    if (!el) return; e.preventDefault(); nav.classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false');
    scrollToEl(el);
}));
$$('.lights button').forEach(b => b.addEventListener('click', () => scrollToEl(document.getElementById(b.dataset.go))));
$('#menu-btn').addEventListener('click', () => {
    const open = nav.classList.toggle('open'); $('#menu-btn').setAttribute('aria-expanded', String(open));
    $('#menu-btn i').className = open ? 'fas fa-xmark' : 'fas fa-bars';
});

/* ---------- kursor, tombol magnet, sorotan kartu ---------- */
if (fine) {
    const cur = $('#cursor'), dot = $('#cursor-dot');
    let mx = -100, my = -100, cx = -100, cy = -100;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('on'); dot.classList.add('on'); dot.style.transform = `translate(${mx}px,${my}px)`; }, { passive: true });
    document.addEventListener('pointerleave', () => { cur.classList.remove('on'); dot.classList.remove('on'); });
    (function follow() { cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(follow); })();
    $$('a, button, .badge, .sphere, input, textarea, select').forEach(el => {
        el.addEventListener('pointerenter', () => cur.classList.add('big'));
        el.addEventListener('pointerleave', () => cur.classList.remove('big'));
    });
    $$('.magnetic').forEach(el => {
        el.addEventListener('pointermove', e => {
            if (!motionOn) return;
            const r = el.getBoundingClientRect();
            el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
        });
        el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 600); });
    });
    $$('[data-spot]').forEach(el => el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
    $$('[data-tilt]').forEach(el => {
        const host = el.closest('.pj-card');
        host.addEventListener('pointermove', e => {
            if (!motionOn) return;
            const r = el.getBoundingClientRect();
            el.style.setProperty('--ty', (((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2) + 'deg');
            el.style.setProperty('--tx', (-((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(2) + 'deg');
        });
        host.addEventListener('pointerleave', () => { el.style.setProperty('--ty', '0deg'); el.style.setProperty('--tx', '0deg'); });
    });
}
// tinggi gambar untuk gulir otomatis saat hover
$$('.shot.tall').forEach(s => { const set = () => s.style.setProperty('--sh', s.clientHeight + 'px'); set(); addEventListener('resize', set); });

/* ---------- video traffic light ---------- */
(function video() {
    const v = $('#tl-video'), btn = $('#vid-btn'); if (!v) return;
    let userPaused = false;
    const icon = () => { btn.innerHTML = v.paused ? '<i class="fas fa-play"></i>' : '<i class="fas fa-pause"></i>'; btn.setAttribute('aria-label', v.paused ? 'Putar video' : 'Jeda video'); };
    btn.addEventListener('click', () => { if (v.paused) { userPaused = false; v.play().catch(() => {}); } else { userPaused = true; v.pause(); } });
    v.addEventListener('play', icon); v.addEventListener('pause', icon);
    new IntersectionObserver(es => {
        const vis = es[0].isIntersecting;
        if (vis && !userPaused && motionOn) v.play().catch(() => {}); else if (!vis) v.pause();
    }, { threshold: 0.35 }).observe(v);
})();

/* =========================================================
   KEAHLIAN: alat keluar satu per satu dari foto
   ========================================================= */
(function emerge() {
    const stage = $('#sk-stage'); if (!stage) return;
    const items = [['php', 'PHP'], ['mysql', 'MySQL'], ['java', 'Java'], ['laravel', 'Laravel'], ['javascript', 'JavaScript'],
        ['html5', 'HTML'], ['css3', 'CSS'], ['bootstrap', 'Bootstrap'], ['tailwindcss', 'Tailwind'], ['supabase', 'Supabase'],
        ['git', 'Git'], ['github', 'GitHub'], ['vscode', 'VS Code'], ['netbeans', 'NetBeans'], ['xampp', 'XAMPP'],
        ['vercel', 'Vercel'], ['arduino', 'Arduino'], ['infinityfree', 'InfinityFree']];
    const layer = $('.sk-tools', stage);
    const small = innerWidth <= 600;
    const list = small ? items.filter(it => ['PHP', 'MySQL', 'Java', 'Laravel', 'JavaScript', 'HTML', 'CSS', 'Bootstrap', 'GitHub', 'Supabase', 'Arduino', 'VS Code'].includes(it[1]))
        : items;
    const n = list.length, A0 = 200, A1 = -20;
    const tags = list.map((it, i) => {
        const ang = (A0 + (A1 - A0) * (i / (n - 1))) * Math.PI / 180;
        const r = i % 2 ? (small ? .52 : .47) : (small ? .34 : .32);
        const s = document.createElement('span'); s.className = 'tool';
        s.innerHTML = `<b><img src="assets/img/tools/${it[0]}.svg" alt="" width="20" height="20" draggable="false">${it[1]}</b>`;
        s.dataset.fx = Math.cos(ang) * r * (small ? .92 : 1); s.dataset.fy = -Math.sin(ang) * r * (small ? .9 : 1);
        layer.appendChild(s); return s;
    });
    // urutan keluar: dari atas kepala dulu lalu menyebar ke samping
    const order = tags.map((t, i) => i).sort((p, q) => (+tags[p].dataset.fy) - (+tags[q].dataset.fy));
    function place() {
        const w = stage.clientWidth, h = stage.clientHeight;
        const P = tags.map(t => ({ t, x: t.dataset.fx * w, y: t.dataset.fy * h, hw: t.firstChild.offsetWidth / 2 + 5, hh: t.firstChild.offsetHeight / 2 + 4 }));
        // dorong label yang bertabrakan sampai tidak saling menimpa
        for (let it = 0; it < 60; it++) {
            let moved = false;
            for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
                const p = P[i], q = P[j], ox = p.hw + q.hw - Math.abs(p.x - q.x), oy = p.hh + q.hh - Math.abs(p.y - q.y);
                if (ox > 0 && oy > 0) {
                    moved = true;
                    if (oy < ox) { const d = (oy / 2 + .5) * (p.y < q.y ? -1 : 1); p.y += d; q.y -= d; }
                    else { const d = (ox / 2 + .5) * (p.x < q.x ? -1 : 1); p.x += d; q.x -= d; }
                }
            }
            P.forEach(p => { p.x = clamp(p.x, -w / 2 + p.hw, w / 2 - p.hw); p.y = clamp(p.y, -h * .6 + p.hh, h * .38); });
            if (!moved) break;
        }
        P.forEach(p => { p.t.style.setProperty('--x', p.x.toFixed(1) + 'px'); p.t.style.setProperty('--y', p.y.toFixed(1) + 'px'); });
    }
    place(); addEventListener('resize', place); document.fonts && document.fonts.ready.then(place);
    order.forEach((idx, n) => { tags[idx].style.setProperty('--d', (0.35 + n * 0.14).toFixed(2) + 's'); tags[idx].style.setProperty('--f', (n % 5) * 0.4 + 's'); });
    let done = false;
    new IntersectionObserver(es => {
        if (!es[0].isIntersecting || done) return; done = true;
        stage.classList.add('emit');
        setTimeout(() => stage.classList.add('settled'), (0.35 + tags.length * 0.14 + 1) * 1000);
    }, { threshold: 0.35 }).observe(stage);
    // gerak parallax kecil mengikuti kursor
    if (fine) stage.addEventListener('pointermove', e => {
        if (!motionOn) return;
        const r = stage.getBoundingClientRect();
        stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    stage.addEventListener('pointerleave', () => { stage.style.setProperty('--mx', 0); stage.style.setProperty('--my', 0); });
})();

/* ---------- foto Tentang: usap untuk memunculkan versi superhero ---------- */
(function photoWipe() {
    const box = $('#ab-photo'), cv = $('#swap-canvas'); if (!box || !cv) return;
    const ctx = cv.getContext('2d'), mask = document.createElement('canvas'), mctx = mask.getContext('2d');
    const img = new Image(); img.src = 'assets/img/hadi-superhero.webp';
    // posisi kepala (rambut sampai dagu) dalam pecahan tinggi gambar
    const HEAD = { top: 34 / 787, h: 126 / 787 }, SUP = { top: 132 / 1152, h: 198 / 1152, cx: 430 / 863 };
    let W = 0, H = 0, dpr = 1, over = false, last = null, raf = 0, lastT = 0;
    function size() {
        dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
        cv.width = mask.width = Math.round(W * dpr); cv.height = mask.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); addEventListener('resize', size);
    function brush(x, y, r) {
        const g = mctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x, y, r, 0, 6.283); mctx.fill();
    }
    function stroke(x, y) {
        if (!W) size();
        const r = Math.max(44, W * 0.17);
        if (last) {
            const dx = x - last.x, dy = y - last.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (r * .22)));
            for (let i = 1; i <= n; i++) brush(last.x + dx * i / n, last.y + dy * i / n, r);
        } else brush(x, y, r);
        last = { x, y }; lastT = performance.now();
        box.classList.add('wiped');
        if (!raf) raf = requestAnimationFrame(draw);
    }
    function draw() {
        // bekas usapan memudar pelan; lebih lambat selama kursor/jari masih di foto
        mctx.globalCompositeOperation = 'destination-out';
        mctx.fillStyle = `rgba(0,0,0,${over ? 0.01 : 0.03})`; mctx.fillRect(0, 0, W, H);
        mctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, W, H);
        if (img.complete && img.naturalWidth) {
            const nw = img.naturalWidth, nh = img.naturalHeight;
            // latar: gambar penuh yang diburamkan untuk mengisi sisi kosong
            const sc = Math.max(W / nw, H / nh);
            ctx.save(); ctx.filter = 'blur(10px) brightness(.55)';
            ctx.drawImage(img, (W - nw * sc) / 2, (H - nh * sc) * 0.2, nw * sc, nh * sc); ctx.restore();
            // wajah superhero disejajarkan dengan wajah di foto asli
            const s = (HEAD.h * H) / (SUP.h * nh), iw = nw * s, ih = nh * s;
            ctx.drawImage(img, W / 2 - SUP.cx * iw, HEAD.top * H - SUP.top * ih, iw, ih);
        }
        ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mask, 0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
        if (performance.now() - lastT < (over ? 9000 : 3500)) raf = requestAnimationFrame(draw);
        else { raf = 0; ctx.clearRect(0, 0, W, H); mctx.clearRect(0, 0, W, H); }
    }
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    box.addEventListener('pointerenter', () => { over = true; last = null; });
    box.addEventListener('pointerleave', () => { over = false; last = null; });
    box.addEventListener('pointerdown', e => { over = true; last = null; stroke(...pos(e)); });
    box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure) stroke(...pos(e)); });
    box.addEventListener('pointerup', e => { last = null; if (e.pointerType !== 'mouse') over = false; });
    box.addEventListener('pointercancel', () => { last = null; over = false; });
})();

/* sentuhan di HP: kartu kontak menyala sebentar */
$$('.ct-link').forEach(el => {
    let t; el.addEventListener('touchstart', () => { el.classList.remove('touch'); void el.offsetWidth; el.classList.add('touch'); clearTimeout(t); t = setTimeout(() => el.classList.remove('touch'), 1400); }, { passive: true });
});

/* ---------- sertifikat: miring 3D, kilap, dan tampilan penuh ---------- */
(function certificates() {
    $$('.cert-visual').forEach(v => {
        v.addEventListener('pointermove', e => {
            if (!motionOn || e.pointerType !== 'mouse') return;
            const r = v.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            v.style.setProperty('--ry', ((x - .5) * 14).toFixed(2) + 'deg'); v.style.setProperty('--rx', (-(y - .5) * 10).toFixed(2) + 'deg');
            v.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); v.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        });
        v.addEventListener('pointerleave', () => { v.style.setProperty('--ry', '0deg'); v.style.setProperty('--rx', '0deg'); });
    });
    const lb = $('#lightbox'), img = $('#lb-img'); if (!lb) return;
    let back = null;
    const open = src => {
        back = document.activeElement; img.src = src; lb.hidden = false;
        requestAnimationFrame(() => lb.classList.add('open')); if (lenis) lenis.stop(); $('#lb-close').focus();
    };
    const close = () => {
        lb.classList.remove('open'); setTimeout(() => { lb.hidden = true; }, 350); if (lenis) lenis.start(); if (back) back.focus();
    };
    $$('[data-full]').forEach(v => v.addEventListener('click', () => open(v.dataset.full)));
    lb.addEventListener('click', e => { if (e.target !== img) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
})();

/* ---------- formulir → WhatsApp ---------- */
(function form() {
    const f = $('#ct-form'); if (!f) return;
    const name = $('#f-name'), msg = $('#f-msg'), topic = $('#f-topic');
    const check = (inp, ok) => { inp.closest('.field').classList.toggle('bad', !ok); return ok; };
    name.addEventListener('blur', () => name.value && check(name, name.value.trim().length > 1));
    msg.addEventListener('blur', () => msg.value && check(msg, msg.value.trim().length >= 10));
    [name, msg].forEach(i => i.addEventListener('input', () => i.closest('.field').classList.remove('bad')));
    f.addEventListener('submit', e => {
        e.preventDefault();
        const a = check(name, name.value.trim().length > 1), b = check(msg, msg.value.trim().length >= 10);
        if (!a) return name.focus(); if (!b) return msg.focus();
        const text = `Halo Hadi, saya ${name.value.trim()}.\nKeperluan: ${topic.value}\n\n${msg.value.trim()}`;
        window.open('https://wa.me/6285117446624?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
})();

/* ---------- tombol animasi ---------- */
const mt = $('#motion-toggle');
function setMotion(on) {
    motionOn = on;
    document.body.classList.toggle('calm', !on);
    mt.setAttribute('aria-pressed', String(on));
    mt.setAttribute('aria-label', on ? 'Matikan animasi' : 'Nyalakan animasi');
    mt.title = on ? 'Animasi: nyala' : 'Animasi: mati';
    mt.innerHTML = on ? '<i class="fas fa-wand-magic-sparkles"></i>' : '<i class="fas fa-pause"></i>';
    on ? initLenis() : killLenis();
    if (!on) $$('[data-reveal], [data-split], .sk-card').forEach(el => el.classList.add('in'));
    const v = $('#tl-video'); if (v && !on) v.pause();
}
mt.addEventListener('click', () => setMotion(!motionOn));
mq.addEventListener && mq.addEventListener('change', e => setMotion(!e.matches));
$('#year').textContent = new Date().getFullYear();

/* ---------- loop utama ---------- */
function onScrollWork() { pj.update(); shiftLines(); timelines(); navSpy(); }
function raf(t) {
    if (lenis) lenis.raf(t);
    themeTick();
    onScrollWork();
    navHide();
    if (smoke) smoke.frame(t);
    fx.frame(t);
    requestAnimationFrame(raf);
}
function relayout() { pj.size(); measureZones(); pj.update(); }
addEventListener('resize', relayout);
addEventListener('load', relayout);

/* ---------- preloader ---------- */
function boot() {
    relayout();
    TH.t = themeTarget(); applyTheme(TH.t); lastSet = TH.t;
    if (motionOn) initLenis(); else document.body.classList.add('calm');
    requestAnimationFrame(raf);
    const pre = $('#preloader'), cnt = $('#pl-count'), lamps = $$('.pl-lamps i');
    const finish = () => {
        pre.classList.add('done'); document.body.classList.remove('loading');
        setTimeout(startReveals, 250);
        setTimeout(() => pre.remove(), 1100);
    };
    if (!motionOn) { lamps.forEach(l => l.classList.add('on')); return finish(); }
    const t0 = performance.now(), DUR = 1300;
    (function tick(t) {
        const p = clamp((t - t0) / DUR, 0, 1);
        cnt.textContent = String(Math.round(p * 100)).padStart(3, '0');
        lamps.forEach((l, i) => l.classList.toggle('on', p > i * 0.33 + 0.05));
        if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 200);
    })(t0);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
