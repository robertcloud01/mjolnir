import { useRef, useEffect } from "react";

export function useSound(src: string, volume = 1) {
    const audio = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        audio.current = new Audio(src);
        audio.current.volume = volume;
        audio.current.preload = "auto";
    }, [src, volume]);

    const play = () => {
        if (!audio.current) return;
        audio.current.currentTime = 0;
        audio.current.play().catch((err: any) => {
            console.warn("Audio play blocked by browser:", err);
        });
    };

    const stop = () => audio.current?.pause();

    return { play, stop };
}
