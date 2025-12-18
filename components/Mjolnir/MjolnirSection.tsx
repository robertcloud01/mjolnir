"use client";

import { useLayoutEffect, useRef, useEffect } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { MjolnirSVG } from "./mjolnir.svg";
import {
    initMjolnirScroll,
    initMjolnirIdleEnergy,
    initMjolnirIntro,
} from "./mjolnirAnimations";
import { useSound } from "./hooks/useSound";

export default function MjolnirSection() {
    const sectionRef = useRef<HTMLDivElement>(null);

    // 3-Stage Sound System
    const aura = useSound("/sounds/ambient-hum.mp3", 0.3);
    const fall = useSound("/sounds/whoosh.mp3", 0.7);
    const impact = useSound("/components/Mjolnir/hooks/queda.MP3", 1);

    // Unlock audio on first interaction (browser policy)
    useEffect(() => {
        const unlockAudio = () => {
            aura.play();
            aura.stop();
        };
        window.addEventListener("click", unlockAudio, { once: true });
        window.addEventListener("scroll", unlockAudio, { once: true });

        return () => {
            window.removeEventListener("click", unlockAudio);
            window.removeEventListener("scroll", unlockAudio);
        };
    }, [aura]);

    useLayoutEffect(() => {
        if (!sectionRef.current) return;

        const ctx = gsap.context(() => {
            // Intro with 3-stage sound
            initMjolnirIntro({
                onPowerCharge: () => aura.play(),
                onFall: () => fall.play(),
                onImpact: () => impact.play(),
            });

            initMjolnirScroll(sectionRef.current!);
            initMjolnirIdleEnergy();
        }, sectionRef);

        return () => ctx.revert();
    }, [aura, fall, impact]);

    return (
        <section
            ref={sectionRef}
            className="relative h-screen w-full overflow-hidden bg-black flex items-center justify-center"
        >
            {/* Flash Effect */}
            <div
                id="flash"
                className="absolute inset-0 bg-white pointer-events-none"
                style={{ opacity: 0 }}
            />

            <div className="relative h-[80vh] w-[80vh] flex items-center justify-center">
                <MjolnirSVG />
            </div>

            {/* Texto opcional */}
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-white text-xl tracking-[0.2em] font-extralight uppercase opacity-50 hover:opacity-100 transition-opacity duration-1000">
                Forjado para quem domina o código
            </div>
        </section>
    );
}
