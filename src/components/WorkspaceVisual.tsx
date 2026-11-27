"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import type { Group } from "three";
import type { Locale } from "@/lib/i18n";

export type WorkspaceProps = {
  locale: Locale;
  profileImageUrl: string | null;
};

function OrbitalScene() {
  const group = useRef<Group>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const move = (event: PointerEvent) => {
      setPointer({
        x: (event.clientX / window.innerWidth - 0.5) * 0.65,
        y: (event.clientY / window.innerHeight - 0.5) * 0.45,
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += (pointer.x - group.current.rotation.y) * Math.min(delta * 3, 1);
    group.current.rotation.x += (-pointer.y - group.current.rotation.x) * Math.min(delta * 3, 1);
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.08;
  });

  return (
    <group ref={group}>
      <Float speed={1.3} rotationIntensity={0.35} floatIntensity={0.35}>
        <mesh>
          <icosahedronGeometry args={[1.45, 1]} />
          <meshStandardMaterial color="#6d91b3" roughness={0.32} metalness={0.22} wireframe />
        </mesh>
        <mesh scale={0.72}>
          <icosahedronGeometry args={[1.45, 2]} />
          <meshStandardMaterial color="#dce7ef" roughness={0.7} metalness={0.08} />
        </mesh>
      </Float>

      {[0, 1, 2].map((index) => (
        <Float key={index} speed={1.2 + index * 0.18} floatIntensity={0.45}>
          <mesh position={[
            (index - 1) * 1.55,
            index % 2 === 0 ? 1.25 : -1.15,
            0.35,
          ]}>
            <sphereGeometry args={[0.09, 18, 18]} />
            <meshStandardMaterial color={index === 1 ? "#e4a853" : "#4f738f"} roughness={0.25} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function WorkspaceVisual({ locale, profileImageUrl }: WorkspaceProps) {
  const labels = locale === "ru"
    ? { profile: "Профиль Нуршодбека Хайдарова", name: "Нуршодбек Хайдаров" }
    : locale === "en"
      ? { profile: "Nurshodbek Haydarov profile", name: "Nurshodbek Haydarov" }
      : { profile: "Nurshodbek Haydarov profili", name: "Nurshodbek Haydarov" };

  return (
    <div className="hero-3d" role="img" aria-label={labels.profile}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.4], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.7} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} />
        <pointLight position={[-4, -2, 3]} color="#b5cbe0" intensity={8} />
        <OrbitalScene />
      </Canvas>
      {profileImageUrl && <span className="hero-3d-profile">{labels.name}</span>}
      <noscript><div className="hero-3d-fallback" /></noscript>
    </div>
  );
}
