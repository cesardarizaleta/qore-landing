import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Disable on touch / mobile devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setIsVisible(true);

      // Pinpoint dot follows immediately without lag
      gsap.set(dot, { x: mouseX, y: mouseY });
    };

    const onMouseDown = () => {
      gsap.to([dot, ring], { scale: 0.75, duration: 0.15, ease: "power2.out" });
    };

    const onMouseUp = () => {
      gsap.to([dot, ring], { scale: isHovered ? 1.4 : 1, duration: 0.25, ease: "back.out(2)" });
    };

    const onMouseLeave = () => {
      setIsVisible(false);
    };

    const onMouseEnter = () => {
      setIsVisible(true);
    };

    // Smooth physics loop for the outer reticle ring
    let animationId;
    const tick = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      gsap.set(ring, { x: ringX, y: ringY });
      animationId = requestAnimationFrame(tick);
    };
    animationId = requestAnimationFrame(tick);

    // Detect hover over interactive elements
    const handleMouseOver = (e) => {
      const target = e.target;
      if (
        target.closest("button") ||
        target.closest("a") ||
        target.closest("code") ||
        target.closest(".bento") ||
        target.closest(".speed-card") ||
        target.closest(".integration-card") ||
        target.closest(".orbital-pill-btn")
      ) {
        setIsHovered(true);
        gsap.to(ring, {
          scale: 1.45,
          borderColor: "#00f0ff",
          boxShadow: "0 0 22px rgba(0, 240, 255, 0.7)",
          duration: 0.3,
          ease: "power2.out",
        });
        gsap.to(dot, { scale: 1.5, duration: 0.2 });
      } else {
        setIsHovered(false);
        gsap.to(ring, {
          scale: 1,
          borderColor: "rgba(0, 240, 255, 0.4)",
          boxShadow: "0 0 10px rgba(0, 240, 255, 0.25)",
          duration: 0.3,
          ease: "power2.out",
        });
        gsap.to(dot, { scale: 1, duration: 0.2 });
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    document.addEventListener("mouseover", handleMouseOver, { passive: true });

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      document.removeEventListener("mouseover", handleMouseOver);
    };
  }, [isHovered]);

  return (
    <div className={`tech-cursor-container ${isVisible ? "visible" : ""}`} aria-hidden="true">
      <div ref={dotRef} className="tech-cursor-dot" />
      <div ref={ringRef} className="tech-cursor-reticle">
        <span className="reticle-corner tl" />
        <span className="reticle-corner tr" />
        <span className="reticle-corner bl" />
        <span className="reticle-corner br" />
      </div>
    </div>
  );
}
