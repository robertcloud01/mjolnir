document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    const container = document.getElementById('main-group');
    const aura = document.querySelector('.hammer-aura');
    const overlay = document.querySelector('.hammer-overlay');
    const stormCanvas = document.getElementById('storm-canvas');
    const powerDisplay = document.getElementById('power-display');

    const MAX_STEPS = 19;
    const state = {
        charge: 0,
        shakeAmp: 0
    };

    // 1. UNIFIED SCROLL ENGINE
    // Visuals depend ONLY on scroll progress.
    ScrollTrigger.create({
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.1, // Responsive
        onUpdate: (self) => {
            updateSystem(self.progress);
        }
    });

    function updateSystem(progress) {
        state.charge = progress;

        // Update UI Text based on progress
        if (powerDisplay) {
            const currentStep = Math.min(MAX_STEPS, Math.round(progress * MAX_STEPS));
            powerDisplay.innerText = `Step ${currentStep} / ${MAX_STEPS}`;
        }

        // Render Visuals (Reversible!)
        const p = progress;

        // Aura
        const auraAlpha = Math.max(0, (p - 0.1) * 1.2);
        const auraWidth = p * 20;
        gsap.set(aura, { opacity: auraAlpha, strokeWidth: auraWidth });

        // Core Whiteout
        const coreAlpha = Math.max(0, (p * p * p));
        gsap.set(overlay, { opacity: coreAlpha });

        // Shake
        state.shakeAmp = p * 12;
    }


    // 2. CLICK-TO-SCROLL BINDING
    // Each click advances scroll by 1/19th
    document.addEventListener('mousedown', () => {
        // Calculate where we are
        const totalScroll = document.body.scrollHeight - window.innerHeight;
        const currentScroll = window.scrollY;

        const stepSize = totalScroll / MAX_STEPS;

        // Target next step
        const nextTarget = currentScroll + stepSize;

        if (nextTarget <= totalScroll) {
            gsap.to(window, {
                scrollTo: nextTarget,
                duration: 0.4,
                ease: "power2.out"
            });

            // Visual Feedback for click
            gsap.fromTo(container, { scale: 1.02 }, { scale: 1, duration: 0.2 });
        } else {
            // Already at max
            gsap.to(container, { x: 5, duration: 0.05, yoyo: true, repeat: 3 });
        }
    });

    // Vibration Loop
    gsap.ticker.add(() => {
        if (state.shakeAmp > 0.1) {
            const x = (Math.random() - 0.5) * state.shakeAmp;
            const y = (Math.random() - 0.5) * state.shakeAmp;
            container.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        } else {
            if (!gsap.isTweening(container)) container.style.transform = 'none';
        }

        // Lightning
        if (state.charge > 0.2) {
            const chance = (state.charge - 0.2) * 0.5;
            if (Math.random() < chance) {
                const burst = 1 + Math.floor(state.charge * 3);
                for (let i = 0; i < burst; i++) spawnLightning();
            }
        }
    });

    // Fractal Lightning (Standard)
    function generateFractalPath(x1, y1, x2, y2, displace) {
        if (displace < 4) return `L ${x2} ${y2}`;
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const offset = (Math.random() - 0.5) * displace;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const normalX = -dy / Math.hypot(dx, dy);
        const normalY = dx / Math.hypot(dx, dy);
        const newX = midX + normalX * offset;
        const newY = midY + normalY * offset;
        return generateFractalPath(x1, y1, newX, newY, displace / 1.8) +
            generateFractalPath(newX, newY, x2, y2, displace / 1.8);
    }

    function spawnLightning() {
        const cx = 180;
        const cy = 100;
        const angle = Math.random() * 6.28;
        const len = 80 + Math.random() * 120;
        const sx = cx + (Math.random() - 0.5) * 40;
        const sy = cy + (Math.random() - 0.5) * 40;
        const ex = sx + Math.cos(angle) * len;
        const ey = sy + Math.sin(angle) * len;
        let d = `M ${sx} ${sy} ` + generateFractalPath(sx, sy, ex, ey, 50);
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", d);
        path.setAttribute("class", "spark");
        path.setAttribute("stroke-width", 0.5 + Math.random() * (state.charge * 2.5));
        path.style.opacity = 0.4 + Math.random() * 0.6;
        stormCanvas.appendChild(path);
        gsap.to(path, { opacity: 0, duration: 0.15, onComplete: () => path.remove() });
    }
});
