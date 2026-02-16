document.addEventListener('DOMContentLoaded', () => {
    const card = document.getElementById('card');
    const trigger = document.getElementById('open-trigger');
    const letter = document.querySelector('.letter');
    const goldFu = document.querySelector('.gold-fu');
    const sparkleCanvas = document.getElementById('sparkle-canvas');
    const sparkleCtx = sparkleCanvas ? sparkleCanvas.getContext('2d') : null;
    const canvas = document.getElementById('fireworks-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const sparkles = [];
    const particles = [];
    const rockets = [];
    let animating = false;
    let fireworksActive = false;
    let fireworksTimer = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let sparkleAnimating = false;

    // Open only when clicking the trigger area
    trigger.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent bubbling if needed
        card.classList.add('open');
    });

    // Close when clicking anywhere else (e.g. on the letter or background)
    // Or specifically clicking the letter to close? 
    // Usually clicking outside the letter closes it, or clicking the letter closes it.
    // Let's make the letter clickable to close, or the card container.
    
    const resizeCanvas = () => {
        const dpr = window.devicePixelRatio || 1;
        width = window.innerWidth;
        height = window.innerHeight;
        if (canvas && ctx) {
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, width, height);
        }
        if (sparkleCanvas && sparkleCtx) {
            sparkleCanvas.width = Math.floor(width * dpr);
            sparkleCanvas.height = Math.floor(height * dpr);
            sparkleCanvas.style.width = `${width}px`;
            sparkleCanvas.style.height = `${height}px`;
            sparkleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            sparkleCtx.clearRect(0, 0, width, height);
            sparkles.length = 0;
            const count = Math.max(40, Math.floor((width * height) / 16000));
            for (let i = 0; i < count; i += 1) {
                sparkles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: 0.6 + Math.random() * 1.6,
                    alpha: 0.2 + Math.random() * 0.6,
                    twinkle: (Math.random() - 0.5) * 0.01,
                    vx: (Math.random() - 0.5) * 0.1,
                    vy: 0.15 + Math.random() * 0.35,
                    hue: 40 + Math.random() * 20
                });
            }
        }
    };

    const createBurst = (x, y) => {
        const colors = [
            [255, 215, 0],
            [255, 140, 0],
            [255, 80, 80],
            [255, 255, 255],
            [255, 200, 60]
        ];
        const count = 70;
        for (let i = 0; i < count; i += 1) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 4.5;
            const color = colors[Math.floor(Math.random() * colors.length)];
            particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                decay: 0.012 + Math.random() * 0.02,
                size: 1.5 + Math.random() * 2.5,
                color
            });
        }
    };

    const createRocket = (x, targetY) => {
        const colors = [
            [255, 215, 0],
            [255, 140, 0],
            [255, 120, 80]
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];
        rockets.push({
            x,
            y: height + 20,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -5.5 - Math.random() * 2.5,
            targetY,
            trail: [],
            alpha: 1,
            color
        });
    };

    const animate = () => {
        if (!ctx) return;
        if (!animating) return;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(74, 0, 0, 0.25)';
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'lighter';

        for (let i = rockets.length - 1; i >= 0; i -= 1) {
            const r = rockets[i];
            r.trail.push({ x: r.x, y: r.y });
            if (r.trail.length > 10) {
                r.trail.shift();
            }
            r.vy += 0.02;
            r.x += r.vx;
            r.y += r.vy;
            if (r.y <= r.targetY || r.vy >= 0) {
                createBurst(r.x, r.y);
                rockets.splice(i, 1);
                continue;
            }
            for (let t = 0; t < r.trail.length; t += 1) {
                const p = r.trail[t];
                const alpha = (t + 1) / r.trail.length;
                const [rr, rg, rb] = r.color;
                ctx.strokeStyle = `rgba(${rr}, ${rg}, ${rb}, ${alpha * 0.6})`;
                ctx.lineWidth = 2;
                if (t > 0) {
                    const prev = r.trail[t - 1];
                    ctx.beginPath();
                    ctx.moveTo(prev.x, prev.y);
                    ctx.lineTo(p.x, p.y);
                    ctx.stroke();
                }
            }
            const [rr, rg, rb] = r.color;
            ctx.fillStyle = `rgba(${rr}, ${rg}, ${rb}, 0.9)`;
            ctx.beginPath();
            ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let i = particles.length - 1; i >= 0; i -= 1) {
            const p = particles[i];
            p.vx *= 0.98;
            p.vy = p.vy + 0.03;
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
                particles.splice(i, 1);
                continue;
            }
            const [r, g, b] = p.color;
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }

        if (particles.length === 0 && rockets.length === 0 && !fireworksActive) {
            animating = false;
            ctx.clearRect(0, 0, width, height);
            return;
        }
        requestAnimationFrame(animate);
    };

    const animateSparkles = () => {
        if (!sparkleCtx) return;
        sparkleCtx.clearRect(0, 0, width, height);
        sparkleCtx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < sparkles.length; i += 1) {
            const s = sparkles[i];
            s.x += s.vx;
            s.y += s.vy;
            s.alpha += s.twinkle;
            if (s.alpha > 0.9 || s.alpha < 0.15) {
                s.twinkle *= -1;
            }
            if (s.y > height + 10) {
                s.y = -10;
                s.x = Math.random() * width;
            }
            if (s.x > width + 10) s.x = -10;
            if (s.x < -10) s.x = width + 10;
            sparkleCtx.fillStyle = `hsla(${s.hue}, 90%, 70%, ${s.alpha})`;
            sparkleCtx.beginPath();
            sparkleCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            sparkleCtx.fill();
        }
        requestAnimationFrame(animateSparkles);
    };

    if (canvas && ctx) {
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }

    if (sparkleCanvas && sparkleCtx) {
        if (!sparkleAnimating) {
            sparkleAnimating = true;
            requestAnimationFrame(animateSparkles);
        }
    }

    const startFireworks = () => {
        if (fireworksActive) return;
        fireworksActive = true;
        fireworksTimer = setInterval(() => {
            const bursts = 1 + Math.floor(Math.random() * 2);
            for (let i = 0; i < bursts; i += 1) {
                const x = width * (0.15 + Math.random() * 0.7);
                const y = height * (0.1 + Math.random() * 0.45);
                createRocket(x, y);
            }
        }, 700);
        if (!animating) {
            animating = true;
            requestAnimationFrame(animate);
        }
    };

    if (goldFu && canvas && ctx) {
        goldFu.addEventListener('click', (e) => {
            e.stopPropagation();
            card.classList.add('open');
            const bursts = 3;
            for (let i = 0; i < bursts; i += 1) {
                const x = width * (0.2 + Math.random() * 0.6);
                const y = height * (0.1 + Math.random() * 0.4);
                createRocket(x, y);
            }
            startFireworks();
        });
    }

    card.addEventListener('click', (e) => {
        if (e.target.closest('.gold-fu')) {
            return;
        }
        if (card.classList.contains('open')) {
            card.classList.remove('open');
        }
    });
});
