import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function initMjolnirScroll(section: HTMLElement) {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=2500",
      scrub: true,
      pin: true,
      anticipatePin: 1,
    },
  });

  tl.fromTo(
    "#runes",
    { opacity: 0.3 },
    { opacity: 1, ease: "none" }
  )
    .fromTo(
      "#energy-lines path",
      { strokeDasharray: 400, strokeDashoffset: 400 },
      { strokeDashoffset: 0, stagger: 0.1, ease: "none" },
      0
    )
    .to(
      "#mjolnir",
      {
        scale: 1.08,
        rotation: 4,
        transformOrigin: "50% 50%",
        ease: "none",
      },
      0
    );

  return tl;
}

export function initMjolnirIdleEnergy() {
  gsap.to("#energy-lines path", {
    strokeDashoffset: () => Math.random() * 400,
    duration: 0.15,
    repeat: -1,
    yoyo: true,
    ease: "none",
  });

  gsap.to("#runes", {
    opacity: 0.6,
    duration: 1.4,
    repeat: -1,
    yoyo: true,
    ease: "power1.inOut",
  });
}

interface MjolnirSounds {
  onPowerCharge: () => void;
  onFall: () => void;
  onImpact: () => void;
}

export function initMjolnirIntro(sounds: MjolnirSounds) {
  const tl = gsap.timeline();

  // Start from sky (hidden)
  gsap.set("#mjolnir", { y: -500, opacity: 0, scale: 2 });

  tl
    // 1️⃣ Power Charge (aura elétrica começa)
    .call(() => sounds.onPowerCharge())
    .to("#mjolnir", { opacity: 0.3, duration: 0.3 })
    .to("#runes", { opacity: 1, duration: 0.4 })

    // 2️⃣ Fall (whoosh + eletricidade crescente)
    .call(() => sounds.onFall(), [], ">-0.2")
    .to("#mjolnir", {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.8,
      ease: "power4.in",
    })

    // 3️⃣ Impact (choque forte + crack)
    .call(() => {
      sounds.onImpact();

      // Shake effect
      gsap.to("#mjolnir", {
        x: "random(-12, 12)",
        y: "random(-12, 12)",
        duration: 0.05,
        repeat: 8,
        yoyo: true,
        ease: "none",
        onComplete: () => gsap.set("#mjolnir", { x: 0, y: 0 }),
      });

      // Flash effect
      const flash = document.querySelector("#flash") as HTMLElement;
      if (flash) {
        gsap.fromTo(
          flash,
          { opacity: 0 },
          { opacity: 1, duration: 0.1, yoyo: true, repeat: 1 }
        );
      }
    });

  return tl;
}
