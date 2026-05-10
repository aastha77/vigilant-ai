"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";

type RotatingCoreProps = {
  alert: boolean;
};

function RotatingCore({ alert }: RotatingCoreProps) {
  const meshRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += delta * 0.2;
    meshRef.current.rotation.y += delta * 0.35;
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.4, 1]} />
      <meshStandardMaterial
        color={alert ? "#FF3B3B" : "#00D1FF"}
        wireframe
        emissive={alert ? "#7F1D1D" : "#0084A1"}
      />
    </mesh>
  );
}

type ForensicSceneProps = {
  alert?: boolean;
  scanning?: boolean;
  className?: string;
};

export function ForensicScene({
  alert = false,
  scanning = false,
  className,
}: ForensicSceneProps) {
  return (
    <div
      className={`relative h-80 w-full overflow-hidden rounded-2xl border border-cyan-300/20 bg-black/20 ${className ?? ""}`}
    >
      <Canvas camera={{ position: [0, 0, 4.5], fov: 55 }}>
        <ambientLight intensity={0.7} />
        <pointLight
          position={[2, 3, 4]}
          color={alert ? "#FF3B3B" : "#00D1FF"}
          intensity={20}
        />
        <RotatingCore alert={alert} />
      </Canvas>
      {scanning && <div className="scanline-overlay" />}
    </div>
  );
}
