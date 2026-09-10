import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars, useTexture, Html } from '@react-three/drei';
import * as THREE from 'three';

// --- GEOGRAPHIC COORDINATES FOR RKMVCC (Rahara / Khardaha, West Bengal) ---
const KHARDAHA_LAT = 22.72;
const KHARDAHA_LON = 88.38;

// Calibrated offset to align precisely with standard equirectangular texture maps
const TEXTURE_OFFSET = 93;

const latLonToVector3 = (lat, lon, radius = 1.01) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + TEXTURE_OFFSET) * (Math.PI / 180);

  const spherical = new THREE.Spherical(radius, phi, theta);
  return new THREE.Vector3().setFromSpherical(spherical);
};

const markerPos = latLonToVector3(KHARDAHA_LAT, KHARDAHA_LON, 1.012);

// Target Y-rotation to bring Khardaha facing directly toward the camera
const targetEarthYRotation = -((KHARDAHA_LON + TEXTURE_OFFSET) * (Math.PI / 180));

const SceneController = ({ activeSection, onZoomComplete }) => {
  const { camera } = useThree();
  const isIntroRef = useRef(true);
  const introTimeRef = useRef(0);
  const introDuration = 2.2;

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);

    // Initial page-load zoom out sequence
    if (isIntroRef.current) {
      introTimeRef.current += safeDelta;
      if (introTimeRef.current < introDuration) {
        const t = introTimeRef.current / introDuration;
        const easeOut = 1 - Math.pow(1 - t, 4);

        const currentX = 0.8 * easeOut;
        camera.position.set(currentX, 0, 1.4 + (3.2 - 1.4) * easeOut);
        camera.lookAt(currentX, 0, 0);
      } else {
        isIntroRef.current = false;
        camera.position.set(0.8, 0, 3.2); // Restored normal globe scale on HOME
        camera.lookAt(0.8, 0, 0);
        if (onZoomComplete) onZoomComplete();
      }
      return;
    }

    // Google Earth Style Camera Zooming
    const targetPos = activeSection === 'about'
      ? new THREE.Vector3(0.5, 0.1, 2.0) // Relaxed zoom to frame India
      : new THREE.Vector3(0.8, 0, 3.2);  // Normal home view

    // Smooth camera interpolation
    camera.position.lerp(targetPos, 2.2 * safeDelta);
    camera.lookAt(camera.position.x, camera.position.y, 0);
  });

  return null;
};

const Earth = ({ activeSection }) => {
  const [colorMap, normalMap, specularMap, cloudsMap] = useTexture([
    '/earth_atmos_2048.jpg',
    '/earth_normal_2048.jpg',
    '/earth_specular_2048.jpg',
    '/earth_clouds_1024.png'
  ]);

  const earthGroupRef = useRef();
  const cloudsRef = useRef();
  const starsRef = useRef();
  const markerGroupRef = useRef();
  const pulseRingRef = useRef();

  const ambientY = useRef(-Math.PI / 2);
  const currentY = useRef(-Math.PI / 2);

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const time = state.clock.getElapsedTime();

    if (activeSection !== 'about') {
      ambientY.current += 0.04 * safeDelta;
      currentY.current = THREE.MathUtils.lerp(currentY.current, ambientY.current, 2 * safeDelta);
      cloudsRef.current.rotation.y += 0.05 * safeDelta;

      if (markerGroupRef.current) {
        markerGroupRef.current.children.forEach(child => {
          if (child.material) {
            child.material.opacity = THREE.MathUtils.lerp(child.material.opacity, 0, 6 * safeDelta);
          }
        });
      }
    } else if (activeSection === 'about') {
      ambientY.current = currentY.current;

      let diff = targetEarthYRotation - currentY.current;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));

      currentY.current += diff * (2.2 * safeDelta);
      cloudsRef.current.rotation.y += 0.01 * safeDelta;

      if (markerGroupRef.current) {
        markerGroupRef.current.children.forEach((child, index) => {
          if (child.material) {
            // Only apply opacity fade to the 3D meshes, ignore the Html component
            if (child.type === 'Mesh') {
              const targetOpacity = index === 0 ? 0.95 : 0.7;
              child.material.opacity = THREE.MathUtils.lerp(child.material.opacity, targetOpacity, 3 * safeDelta);
            }
          }
        });

        if (pulseRingRef.current) {
          const wave = (time * 2) % 1;
          pulseRingRef.current.scale.setScalar(1 + wave * 1.8);
          pulseRingRef.current.material.opacity = (1 - wave) * 0.8;
        }
      }
    }

    earthGroupRef.current.rotation.y = currentY.current;

    if (starsRef.current) {
      starsRef.current.rotation.y += 0.008 * safeDelta;
    }
  });

  return (
    <group ref={earthGroupRef}>
      <group ref={starsRef}>
        <Stars radius={100} depth={50} count={6000} factor={4} saturation={0} fade speed={1.2} />
      </group>

      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial
          map={colorMap}
          normalMap={normalMap}
          roughnessMap={specularMap}
          roughness={0.65}
          metalness={0.15}
        />
      </mesh>

      <mesh ref={cloudsRef}>
        <sphereGeometry args={[1.012, 64, 64]} />
        <meshStandardMaterial
          map={cloudsMap}
          transparent={true}
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Refined Location Beacon for Khardaha */}
      <group ref={markerGroupRef} position={markerPos}>
        {/* Crisp Center Pin */}
        <mesh>
          <sphereGeometry args={[0.009, 16, 16]} />
          <meshBasicMaterial color="#8ab4f8" transparent opacity={0} />
        </mesh>

        {/* Subtle Static Anchor Ring */}
        <mesh>
          <ringGeometry args={[0.014, 0.018, 32]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>

        {/* Delicate Radar Pulse */}
        <mesh ref={pulseRingRef}>
          <ringGeometry args={[0.018, 0.022, 32]} />
          <meshBasicMaterial color="#8ab4f8" transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>

        {/* ELITE UX: The Satellite Lens Crossfade */}
        {/* ELITE UX: Premium Satellite HUD Lens */}
        {/* ELITE UX: High-Resolution Satellite HUD Viewport */}
        <Html center position={[0, 0, 0]} zIndexRange={[100, 0]} style={{ pointerEvents: 'none' }}>
          <div
            className={`transition-all duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center
              ${activeSection === 'about' ? 'opacity-100 scale-100 delay-[500ms]' : 'opacity-0 scale-50 delay-0'}`}
          >
            {/* Main Holographic Viewport Frame */}
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96 lg:w-[380px] lg:h-[380px] flex items-center justify-center">

              {/* Outer Subtle Orbit Rings */}
              <div className="absolute inset-0 rounded-full border border-dashed border-[#8ab4f8]/30 animate-[spin_30s_linear_infinite]" />
              <div className="absolute inset-3 rounded-full border border-[#8ab4f8]/20 animate-[spin_20s_linear_infinite_reverse]" />

              {/* High-Tech Top Campus Tag */}
              <div className="absolute -top-6 z-20 flex items-center gap-2 bg-[#050505]/90 border border-[#8ab4f8]/40 px-4 py-1.5 rounded-full backdrop-blur-md shadow-[0_0_20px_rgba(138,180,248,0.25)]">
                <span className="w-2 h-2 rounded-full bg-[#8ab4f8] animate-ping" />
                <span className="text-[#e2e8f0] text-[11px] font-mono tracking-wider font-semibold uppercase">
                  📍 RKMVCC Campus • Rahara
                </span>
              </div>

              {/* Main Satellite Viewfinder Lens */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 md:w-88 md:h-88 lg:w-[340px] lg:h-[340px] rounded-full bg-[#050505]/80 backdrop-blur-xl overflow-hidden shadow-[0_0_50px_rgba(138,180,248,0.3)] border-2 border-[#8ab4f8]/40">

                {/* High-Resolution Satellite Map with Smooth Edge Vignette */}
                <div
                  className="absolute inset-0 bg-[url('/khardaha-map.png')] bg-cover bg-center opacity-95 transition-transform duration-1000 ease-out hover:scale-105"
                  style={{
                    maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 98%)',
                    WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 98%)'
                  }}
                />

                {/* Subtle Ambient Radar Sweep */}
                <div
                  className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_75%,rgba(138,180,248,0.25)_100%)] animate-spin pointer-events-none"
                  style={{ animationDuration: '4s' }}
                />

                {/* Precision Crosshairs */}
                <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#8ab4f8]/70 to-transparent pointer-events-none" />
                <div className="absolute top-0 left-1/2 w-[1px] h-full bg-gradient-to-b from-transparent via-[#8ab4f8]/70 to-transparent pointer-events-none" />

                {/* Central Targeting Reticle */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-[#8ab4f8]/80 rounded-full flex items-center justify-center pointer-events-none">
                  <div className="w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_#ffffff]" />
                </div>

                {/* Tech Viewfinder Corner Brackets */}
                <div className="absolute top-7 left-7 w-5 h-5 border-t-2 border-l-2 border-[#8ab4f8]/70 rounded-tl pointer-events-none" />
                <div className="absolute top-7 right-7 w-5 h-5 border-t-2 border-r-2 border-[#8ab4f8]/70 rounded-tr pointer-events-none" />
                <div className="absolute bottom-7 left-7 w-5 h-5 border-b-2 border-l-2 border-[#8ab4f8]/70 rounded-bl pointer-events-none" />
                <div className="absolute bottom-7 right-7 w-5 h-5 border-b-2 border-r-2 border-[#8ab4f8]/70 rounded-br pointer-events-none" />
              </div>

              {/* Bottom Telemetry & Status Badges */}
              <div className="absolute -bottom-8 z-20 w-full flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-2 bg-[#050505]/90 border border-green-500/30 px-3.5 py-1 rounded-full backdrop-blur-md shadow-[0_0_15px_rgba(74,222,128,0.15)]">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_#4ade80]" />
                  <span className="text-green-400 text-[10px] font-mono tracking-widest uppercase font-semibold">
                    Target Acquired • High-Res Feed
                  </span>
                </div>
                <span className="text-[#e2e8f0]/60 text-[9px] font-mono tracking-[0.25em] uppercase">
                  Lat: 22.72° N | Lon: 88.38° E | Elev: 12m
                </span>
              </div>

            </div>
          </div>
        </Html>
      </group>
    </group>
  );
};

const EarthCanvas = ({ onZoomComplete, activeSection }) => {
  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none bg-transparent">
      <Canvas camera={{ position: [0, 0, 1.3], fov: 42 }}>
        <Suspense fallback={
          <Html center>
            <div className="flex flex-col items-center justify-center">
              <img src="/logo.jpg" alt="RKMVCC Loading" className="w-24 md:w-32 animate-pulse rounded-full opacity-70" />
            </div>
          </Html>
        }>
          <ambientLight intensity={0.08} />
          <directionalLight position={[8, 3, 5]} intensity={2.8} color="#fffdfa" />
          <directionalLight position={[0, 6, 2]} intensity={0.7} color="#ffffff" />
          <directionalLight position={[-6, 4, -4]} intensity={1.6} color="#8ab4f8" />

          <Earth activeSection={activeSection} />
          <SceneController activeSection={activeSection} onZoomComplete={onZoomComplete} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default EarthCanvas;