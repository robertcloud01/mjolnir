// GSAP & ScrollTrigger should be loaded in index.html

document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);

    const svg = document.getElementById("mjolnir-svg");
    const coreGlow = document.querySelector(".core-glow");
    const energyLinesGroup = document.getElementById("energy-lines");
    const hammerPath = document.getElementById("hammer-body-path");
    const wrapper = document.getElementById("mjolnir-wrapper");
    const canvas = document.getElementById("particles-canvas");
    const body = document.body;

    if (!svg || !coreGlow || !canvas) {
        console.error("Critical elements not found.");
        return;
    }

    // --------------------------------------------------------
    // 1. Setup & Config
    // --------------------------------------------------------
    gsap.set(svg, { transformOrigin: "center center" });
    gsap.set(coreGlow, { opacity: 0.5, scale: 0.9 });

    // Intro Initial State will be set on click

    const state = {
        scrollIntensity: 0,
        isHovering: false,
        isIntroDone: false, // Flag to block interaction during intro
        lightningPaths: []
    };

    // Load Lottie Paths
    fetch('./lottie_paths.json')
        .then(response => response.json())
        .then(data => {
            state.lightningPaths = data.map(item => item.d);
            console.log("✅ Lightning paths loaded, waiting for user interaction...");

            // Wait for user click to unlock audio
            const startOverlay = document.getElementById('start-overlay');
            if (startOverlay) {
                startOverlay.addEventListener('click', () => {
                    console.log("🎬 User clicked! Starting intro...");
                    startOverlay.style.opacity = '0';
                    startOverlay.style.transition = 'opacity 0.5s';
                    setTimeout(() => startOverlay.remove(), 500);
                    playIntro();
                }, { once: true });
            } else {
                // Fallback if overlay doesn't exist
                playIntro();
            }
        })
        .catch(err => {
            console.warn("Lottie paths failed, using fallback.", err);
            state.lightningPaths = ["M0,0 L100,100"];
            // Still wait for click
            const startOverlay = document.getElementById('start-overlay');
            if (startOverlay) {
                startOverlay.addEventListener('click', () => {
                    startOverlay.style.opacity = '0';
                    startOverlay.style.transition = 'opacity 0.5s';
                    setTimeout(() => startOverlay.remove(), 500);
                    playIntro();
                }, { once: true });
            } else {
                playIntro();
            }
        });

    // --------------------------------------------------------
    // 2. The Hammer Fall (Intro)
    // --------------------------------------------------------
    function playIntro() {
        console.log("🎬 playIntro() called");

        // Set initial hidden state
        gsap.set(wrapper, { y: "-150vh", scale: 2, opacity: 0 });

        const tl = gsap.timeline({
            onComplete: () => {
                state.isIntroDone = true;
                startIdleState(); // Enable scroll & interaction
            }
        });

        // 1. Fall from Sky
        tl.to(wrapper, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: "power3.in", // Gravity acceleration
            onStart: () => {
                // Som de queda/chamado
                console.log("🌪️ Tocando som de queda (chamado)...");
                const fallSound = new Audio("./components/Mjolnir/hooks/chamado.MP3");
                fallSound.volume = 0.8;
                fallSound.play().catch((err) => console.warn("❌ Chamado blocked:", err));
            }
        });

        // 2. IMPACT! (The Explosion)
        tl.add(() => {
            // A. Flash of light
            gsap.fromTo(coreGlow,
                { scale: 3, opacity: 1, background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(79, 195, 255, 0) 70%)" },
                { scale: 0.9, opacity: 0.5, background: "radial-gradient(circle, rgba(79, 195, 255, 0.4) 0%, rgba(79, 195, 255, 0) 70%)", duration: 0.5, ease: "power2.out" }
            );

            // B. Screen flash (Via Hero Section)
            const heroSection = document.getElementById("mjolnir-hero");
            if (heroSection) {
                gsap.fromTo(heroSection,
                    { backgroundColor: "#203a4a" }, // Brighter flash color
                    { backgroundColor: "var(--deep-space)", duration: 0.3, ease: "power2.out" }
                );
            }

            // C. Massive Shake
            shakeScreen(20, 0.5);

            // D. Lightning Burst
            for (let i = 0; i < 5; i++) setTimeout(createLightning, i * 50);

            // E. Particle Burst
            explodeParticles();

            // F. Impact Sound
            console.log("🔊 Tentando tocar som de impacto...");
            const impactSound = new Audio("./components/Mjolnir/hooks/queda.MP3");
            impactSound.volume = 1.0;
            console.log("🔊 Objeto Audio criado:", impactSound);
            impactSound.play()
                .then(() => console.log("✅ Som tocando!"))
                .catch((err) => console.warn("❌ Audio play blocked by browser:", err));
        });

        // 3. Settling
        tl.to(wrapper, {
            y: 10,
            duration: 0.2,
            yoyo: true,
            repeat: 1,
            ease: "power1.inOut" // Little bounce after impact
        });
    }

    function shakeScreen(power, duration) {
        gsap.to(svg, {
            x: `random(-${power}, ${power})`,
            y: `random(-${power}, ${power})`,
            duration: 0.05,
            repeat: Math.floor(duration / 0.05),
            yoyo: true,
            ease: "none",
            onComplete: () => gsap.set(svg, { x: 0, y: 0 })
        });
    }

    // --------------------------------------------------------
    // 3. Particle System (The Cosmos)
    // --------------------------------------------------------
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.init();
        }

        init() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 0.5; // Dust size
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.color = (Math.random() > 0.8) ? "190, 248, 255" : "255, 255, 255"; // Cyan or White
        }

        update() {
            // Move
            this.x += this.speedX;
            this.y += this.speedY;

            // Paradox shift on scroll (optional depth feel)
            this.y -= state.scrollIntensity * 2;

            // Wrap around
            if (this.x > width) this.x = 0;
            if (this.x < 0) this.x = width;
            if (this.y > height) this.y = 0;
            if (this.y < 0) this.y = height;
        }

        explode() {
            // Burst outwards from center
            const centerX = width / 2;
            const centerY = height / 2;
            const angle = Math.atan2(this.y - centerY, this.x - centerX);
            const force = Math.random() * 15 + 5;
            this.speedX = Math.cos(angle) * force;
            this.speedY = Math.sin(angle) * force;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
            ctx.fill();
        }
    }

    // Init Particles
    for (let i = 0; i < 150; i++) {
        particles.push(new Particle());
    }

    function explodeParticles() {
        particles.forEach(p => p.explode());
    }

    // Animation Loop for Particles
    function animateParticles() {
        ctx.clearRect(0, 0, width, height);
        // Drag effect to slow down explosion over time
        particles.forEach(p => {
            p.update();
            // Friction
            if (Math.abs(p.speedX) > 0.5) p.speedX *= 0.95;
            if (Math.abs(p.speedY) > 0.5) p.speedY *= 0.95;
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    }
    animateParticles();


    // --------------------------------------------------------
    // 4. Idle & Scroll State (Activated after Intro)
    // --------------------------------------------------------
    let strokeAnim; // Reference to kill if needed

    function startIdleState() {
        console.log("🔄 Starting idle state with ambient aura...");

        // Aura ambiente (loop contínuo)
        const auraSound = new Audio("./components/Mjolnir/hooks/aura.MP3");
        auraSound.loop = true;
        auraSound.volume = 0.25;
        auraSound.play().catch((err) => console.warn("❌ Aura loop blocked:", err));

        lightningLoop(); // Start random lightning

        // Idle Float
        gsap.to(wrapper, {
            y: -15,
            rotation: 1.5,
            duration: 5,
            yoyo: true,
            repeat: -1,
            ease: "power1.inOut"
        });

        // Runes Flow
        strokeAnim = gsap.to(hammerPath, {
            strokeDashoffset: "-=2000",
            duration: 20,
            repeat: -1,
            ease: "none"
        });

        initScrollTrigger();
        startVibrationTicker();
    }

    // --------------------------------------------------------
    // 5. Lightning Engine
    // --------------------------------------------------------
    function createLightning() {
        if (state.lightningPaths.length === 0) return;

        const ns = "http://www.w3.org/2000/svg";
        const path = document.createElementNS(ns, "path");
        const template = state.lightningPaths[Math.floor(Math.random() * state.lightningPaths.length)];
        path.setAttribute("d", template);

        const colors = ["#bef8ff", "#ffffff", "#4FC3FF"];
        const color = colors[Math.floor(Math.random() * colors.length)];
        path.setAttribute("stroke", color);
        path.setAttribute("fill", "none");

        const baseWidth = Math.random() * 2 + 0.5;
        path.setAttribute("stroke-width", baseWidth * (1 + state.scrollIntensity * 2));

        path.setAttribute("filter", "url(#electric-glow-filter)");
        path.setAttribute("stroke-linecap", "round");
        path.setAttribute("stroke-linejoin", "round");
        path.style.opacity = 0;

        const scale = (Math.random() * 0.4 + 0.3) * (1 + state.scrollIntensity * 0.5);
        const rotation = Math.random() * 360;
        const maxOffset = 150;
        const dx = (Math.random() - 0.5) * 2 * maxOffset;
        const dy = (Math.random() - 0.5) * 2 * maxOffset;

        gsap.set(path, {
            transformOrigin: "50% 50%",
            x: 300 + dx,
            y: 300 + dy,
            scale: scale,
            rotation: rotation,
            xPercent: -50,
            yPercent: -50
        });

        energyLinesGroup.appendChild(path);

        // Som de choque elétrico (toda vez que um raio aparece)
        const choqueSound = new Audio("./components/Mjolnir/hooks/choque.MP3");
        choqueSound.volume = 0.4;
        choqueSound.play().catch(() => { });

        const tl = gsap.timeline({ onComplete: () => path.remove() });
        tl.to(path, { opacity: 1, duration: 0.05, ease: "steps(1)" })
            .to(path, { opacity: Math.random() * 0.5, duration: 0.05, ease: "steps(1)" })
            .to(path, { opacity: 1, duration: 0.05, ease: "steps(1)" })
            .to(path, { opacity: 0, duration: 0.1 + Math.random() * 0.2, ease: "power2.out" });
    }

    function lightningLoop() {
        let chance = 0.3;
        if (state.scrollIntensity > 0.1) chance = 0.8;
        if (state.isHovering) chance = 0.9;

        if (Math.random() < chance) {
            const count = Math.floor(1 + state.scrollIntensity * 3);
            for (let i = 0; i < count; i++) {
                createLightning();
            }
        }

        let delay = 0.1 + Math.random() * 1.5;
        if (state.scrollIntensity > 0.5) delay = 0.05 + Math.random() * 0.2;
        if (state.isHovering) delay = 0.1 + Math.random() * 0.3;

        gsap.delayedCall(delay, lightningLoop);
    }

    // --------------------------------------------------------
    // 6. Scroll Interaction (Background & Glow)
    // --------------------------------------------------------
    function initScrollTrigger() {
        const heroSection = document.getElementById("mjolnir-hero");

        ScrollTrigger.create({
            trigger: "body", // Keep body as scroll trigger for now (assuming hero is main content)
            start: "top top",
            end: "bottom bottom",
            scrub: 0,
            onUpdate: (self) => {
                state.scrollIntensity = self.progress;

                const darkness = state.scrollIntensity; // 0 to 1
                const r = Math.floor(26 * (1 - darkness)); // 1a -> 26
                const g = Math.floor(34 * (1 - darkness)); // 22 -> 34
                const b = Math.floor(51 * (1 - darkness)); // 33 -> 51

                // Apply gradient to the hero container, NOT the body
                if (heroSection) {
                    heroSection.style.background = `radial-gradient(circle at center, rgb(${r}, ${g}, ${b}) 0%, #000000 70%)`;
                }

                // Update Core Glow
                const scale = 0.9 + (state.scrollIntensity * 1.5);
                const opacity = 0.5 + (state.scrollIntensity * 0.5);

                gsap.to(coreGlow, {
                    scale: scale,
                    opacity: opacity,
                    duration: 0.1,
                    overwrite: "auto"
                });

                gsap.to(hammerPath, {
                    strokeWidth: 1.5 + (state.scrollIntensity * 4),
                    duration: 0.1
                });
            }
        });
    }

    function startVibrationTicker() {
        gsap.ticker.add(() => {
            if (state.scrollIntensity <= 0.01 && !state.isHovering) {
                gsap.set(svg, { x: 0, y: 0 });
                return;
            }
            let shake = 0;
            if (state.isHovering) shake = 2;
            shake += state.scrollIntensity * 15;

            const rx = (Math.random() - 0.5) * shake;
            const ry = (Math.random() - 0.5) * shake;
            gsap.set(svg, { x: rx, y: ry });
        });
    }

    // --------------------------------------------------------
    // 7. Mouse Interaction
    // --------------------------------------------------------
    svg.addEventListener("mouseenter", () => {
        if (!state.isIntroDone) return;
        state.isHovering = true;
        gsap.to(hammerPath, { stroke: "#ffffff", duration: 0.3 });
        if (strokeAnim) gsap.to(strokeAnim, { timeScale: 10, duration: 0.5 });
    });

    svg.addEventListener("mouseleave", () => {
        if (!state.isIntroDone) return;
        state.isHovering = false;
        gsap.to(hammerPath, { stroke: "#c2f0ff", duration: 0.5 });
        if (strokeAnim) gsap.to(strokeAnim, { timeScale: 1, duration: 1 });
    });

});
