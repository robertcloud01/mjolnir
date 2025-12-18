/* Mjolnir.tsx */
'use client'; // For Next.js

import React, { useRef, useLayoutEffect, useState, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './mjolnir.module.css';
import MjolnirSVG from './MjolnirSVG';
import { initParticles, ParticleSystemControls } from './particleSystem';

// Type definition for lottie path item
interface LightningPath {
    d: string;
}

interface MjolnirProps {
    className?: string;
    lightningPathsUrl?: string; // Allow overriding the path to json
}

const Mjolnir: React.FC<MjolnirProps> = ({
    className,
    lightningPathsUrl = '/lottie_paths.json' // Default assumption
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const coreGlowRef = useRef<HTMLDivElement>(null);
    const hammerPathRef = useRef<SVGPathElement>(null);
    const lightningRef = useRef<SVGSVGElement>(null);
    const particleControls = useRef<ParticleSystemControls | null>(null);

    // State management replacing the global 'state' object
    const stateRef = useRef({
        scrollIntensity: 0,
        isHovering: false,
        isIntroDone: false,
        lightningPaths: [] as string[]
    });

    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        // Register plugin only on client side
        gsap.registerPlugin(ScrollTrigger);
    }, []);

    // Fetch Lightning Data
    useEffect(() => {
        if (!isMounted) return;
        fetch(lightningPathsUrl)
            .then(res => res.json())
            .then((data: LightningPath[]) => {
                stateRef.current.lightningPaths = data.map(item => item.d);
                // Trigger intro if loaded? Or wait for layout?
                // In generic component, we probably just start when ready.
                playIntro();
            })
            .catch(err => {
                console.warn("Failed to load lightning paths:", err);
                // Fallback or just proceed
                playIntro();
            });
    }, [isMounted, lightningPathsUrl]);

    // Initialize Particles
    useEffect(() => {
        if (!isMounted || !canvasRef.current) return;

        particleControls.current = initParticles(
            canvasRef.current,
            () => stateRef.current
        );

        return () => {
            particleControls.current?.cleanup();
        };
    }, [isMounted]);

    // Animations
    const playIntro = () => {
        if (!wrapperRef.current || !hammerPathRef.current || !coreGlowRef.current) return;

        const tl = gsap.timeline({
            onComplete: () => {
                stateRef.current.isIntroDone = true;
                startIdleAnimation();
            }
        });

        // 1. Initial State (Hidden/Above)
        gsap.set(wrapperRef.current, { y: -1000, opacity: 0, scale: 0.5, rotation: -45 });
        gsap.set(coreGlowRef.current, { opacity: 0, scale: 0 });

        // 2. Fall
        tl.to(wrapperRef.current, {
            y: 0,
            opacity: 1,
            duration: 1.5,
            ease: "power2.in",
            rotation: 0
        })
            .to(wrapperRef.current, {
                scale: 1,
                duration: 0.2, // Impact
                ease: "elastic.out(1, 0.3)",
                onStart: () => {
                    // Flash and Shake handled here if we had access to full DOM or overlay
                    // For component, we shake the container
                    gsap.to(containerRef.current, {
                        x: "random(-10, 10)",
                        y: "random(-10, 10)",
                        duration: 0.2,
                        repeat: 5,
                        yoyo: true,
                        clearProps: "x,y"
                    });
                    // Pulse glow
                    gsap.to(coreGlowRef.current, { opacity: 1, scale: 1.5, duration: 0.1, yoyo: true, repeat: 1 });
                }
            });
    };

    const startIdleAnimation = () => {
        if (!wrapperRef.current) return;

        // Float
        gsap.to(wrapperRef.current, {
            y: "15",
            duration: 2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });

        // Gentle rotation
        gsap.to(wrapperRef.current, {
            rotation: 2,
            duration: 4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
    };

    // Scroll Trigger Setup
    useLayoutEffect(() => {
        if (!isMounted || !containerRef.current) return;

        // We bind scroll trigger to the window/body context usually, 
        // effectively making this a "background" effect component.
        const ctx = gsap.context(() => {
            ScrollTrigger.create({
                trigger: document.body, // Global scroll tracking
                start: "top top",
                end: "bottom bottom",
                scrub: 0.5,
                onUpdate: (self) => {
                    stateRef.current.scrollIntensity = self.progress;

                    // Direct manipulation for performance
                    if (coreGlowRef.current) {
                        coreGlowRef.current.style.opacity = `${0.5 + self.progress * 0.5}`;
                        const scale = 1 + self.progress * 0.5;
                        coreGlowRef.current.style.transform = `translate(-50%, -50%) scale(${scale})`;
                    }

                    // Lightning generation logic based on scroll
                    if (Math.random() < self.progress * 0.3) {
                        triggerLightning();
                    }
                }
            });
        }, containerRef); // Scope to container if possible, though trigger is body

        return () => ctx.revert();
    }, [isMounted]);

    const triggerLightning = () => {
        if (!lightningRef.current || stateRef.current.lightningPaths.length === 0) return;

        const pathData = stateRef.current.lightningPaths[
            Math.floor(Math.random() * stateRef.current.lightningPaths.length)
        ];

        const pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
        pathEl.setAttribute("d", pathData);
        pathEl.setAttribute("stroke", "#4FC3FF");
        pathEl.setAttribute("stroke-width", "2");
        pathEl.setAttribute("fill", "none");
        pathEl.style.opacity = "0";
        // Random position adjustment could go here if paths are centered

        lightningRef.current.appendChild(pathEl);

        gsap.to(pathEl, {
            opacity: 1,
            duration: 0.05,
            yoyo: true,
            repeat: 3,
            onComplete: () => {
                pathEl.remove();
            }
        });
    };

    const handleMouseEnter = () => {
        stateRef.current.isHovering = true;
        if (stateRef.current.isIntroDone) {
            gsap.to(wrapperRef.current, { scale: 1.1, duration: 0.3 });
        }
    };

    const handleMouseLeave = () => {
        stateRef.current.isHovering = false;
        if (stateRef.current.isIntroDone) {
            gsap.to(wrapperRef.current, { scale: 1, duration: 0.3 });
        }
    };

    return (
        <div ref={containerRef} className={`${styles.container} ${className || ''}`}>
            <canvas ref={canvasRef} className={styles.canvas} />

            <div
                ref={wrapperRef}
                className={styles.wrapper}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                <div ref={coreGlowRef} className={styles.coreGlow} />
                <MjolnirSVG
                    hammerBodyRef={hammerPathRef}
                    lightningRef={lightningRef}
                />
            </div>
        </div>
    );
};

export default Mjolnir;
