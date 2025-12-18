import React, { forwardRef } from 'react';
import styles from './mjolnir.module.css';

interface MjolnirSVGProps {
    className?: string;
    hammerBodyRef?: React.Ref<SVGPathElement>;
    lightningRef?: React.Ref<SVGSVGElement>;
}

const MjolnirSVG = forwardRef<SVGSVGElement, MjolnirSVGProps>(({ className, hammerBodyRef, lightningRef }, ref) => {
    return (
        <>
            <svg
                ref={ref}
                id="mjolnir-svg"
                className={`${styles.svg} ${className || ''}`}
                width="100%"
                height="100%"
                viewBox="0 0 361.15625 203.2" // Preserved from original
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMid meet"
                style={{ overflow: 'visible' }}
            >
                <defs>
                    <filter id="electric-glow-filter" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                        <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#4FC3FF" floodOpacity="0.8" />
                    </filter>
                </defs>

                <path
                    ref={hammerBodyRef}
                    id="hammer-body-path"
                    className={styles.hammerBody}
                    d="__PATH_PLACEHOLDER__"
                    filter="url(#electric-glow-filter)"
                />
            </svg>

            {/* Separate SVG for overlay lightning if needed, or keeping structure similar to original */}
            <svg
                ref={lightningRef}
                id="energy-lines"
                className={styles.energyLines}
                style={{ overflow: 'visible', position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            >
                {/* Dynamic lightning paths will be injected here by GSAP/JS */}
            </svg>
        </>
    );
});

MjolnirSVG.displayName = "MjolnirSVG";

export default MjolnirSVG;
