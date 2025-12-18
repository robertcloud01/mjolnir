/* particleSystem.ts */

interface ParticleState {
    scrollIntensity: number;
}

export interface ParticleSystemControls {
    cleanup: () => void;
    explode: (x: number, y: number) => void;
}

class Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
    size: number;
    private canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement, x?: number, y?: number, type: 'ambient' | 'explosion' = 'ambient') {
        this.canvas = canvas;
        if (type === 'explosion' && x !== undefined && y !== undefined) {
            this.x = x;
            this.y = y;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.life = 1.0;
            this.color = `rgba(100, 200, 255, ${Math.random()})`;
            this.size = Math.random() * 3 + 1;
        } else {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.life = Math.random() * 0.5 + 0.5;
            this.color = `rgba(100, 200, 255, ${Math.random() * 0.3})`;
            this.size = Math.random() * 2;
        }
    }

    update(scrollIntensity: number) {
        this.x += this.vx * (1 + scrollIntensity * 5);
        this.y += this.vy * (1 + scrollIntensity * 5);
        this.life -= 0.01;

        // Wrap around screen for ambient particles
        if (this.x < 0) this.x = this.canvas.width;
        if (this.x > this.canvas.width) this.x = 0;
        if (this.y < 0) this.y = this.canvas.height;
        if (this.y > this.canvas.height) this.y = 0;

        // Jitter based on scroll
        if (scrollIntensity > 0.1) {
            this.x += (Math.random() - 0.5) * scrollIntensity * 2;
            this.y += (Math.random() - 0.5) * scrollIntensity * 2;
        }
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}

export const initParticles = (
    canvas: HTMLCanvasElement,
    getState: () => ParticleState
): ParticleSystemControls => {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return { cleanup: () => { }, explode: () => { } };
    }

    let particles: Particle[] = [];
    let animationFrameId: number;
    let isActive = true;

    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };

    // Initial resize
    resize();
    window.addEventListener('resize', resize);

    // Initialize ambient particles
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle(canvas));
    }

    const animate = () => {
        if (!isActive) return;

        const { scrollIntensity } = getState();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update and draw existing particles
        particles.forEach((p, index) => {
            p.update(scrollIntensity);
            p.draw(ctx);
            // Respawn dead ambient particles
            if (p.life <= 0) {
                particles[index] = new Particle(canvas);
            }
        });

        // Add more particles based on scroll intensity
        if (scrollIntensity > 0.5 && Math.random() > 0.8) {
            particles.push(new Particle(canvas));
            if (particles.length > 100) particles.shift(); // Limit count
        }

        animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const explode = (x: number, y: number) => {
        for (let i = 0; i < 20; i++) {
            particles.push(new Particle(canvas, x, y, 'explosion'));
        }
    };

    const cleanup = () => {
        isActive = false;
        window.removeEventListener('resize', resize);
        cancelAnimationFrame(animationFrameId);
    };

    return { cleanup, explode };
};
