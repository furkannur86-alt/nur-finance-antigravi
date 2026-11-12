"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface WebGLStudioBackdropProps {
  isSpeaking?: boolean;
  channelId?: string;
  className?: string;
}

const HUBS = [
  { name: "Istanbul", lat: 41.0082, lon: 28.9784 },
  { name: "New York", lat: 40.7128, lon: -74.006 },
  { name: "London", lat: 51.5074, lon: -0.1278 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
  { name: "Frankfurt", lat: 50.1109, lon: 8.6821 },
  { name: "Singapore", lat: 1.3521, lon: 103.8198 },
  { name: "Dubai", lat: 25.2048, lon: 55.2708 },
];

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export default function WebGLStudioBackdrop({
  isSpeaking = false,
  channelId = "nur-turkey",
  className = "",
}: WebGLStudioBackdropProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070e, 0.0018);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 5, 26);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Group for globe & arcs
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Wireframe / Dots Sphere
    const sphereRadius = 9;
    const sphereGeo = new THREE.SphereGeometry(sphereRadius, 36, 18);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00d4aa,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const wireSphere = new THREE.Mesh(sphereGeo, wireMat);
    worldGroup.add(wireSphere);

    // 2. Hub Pins & Great Circle Curve Arcs
    const hubVectors = HUBS.map((h) => latLonToVector3(h.lat, h.lon, sphereRadius));
    const pinGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const pinMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    hubVectors.forEach((pos) => {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);
      worldGroup.add(pin);
    });

    // Connecting Arcs from Istanbul (index 0) to other hubs
    const istPos = hubVectors[0];
    const arcLines: THREE.Line[] = [];
    const arcMat = new THREE.LineBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.5,
    });

    for (let i = 1; i < hubVectors.length; i++) {
      const dest = hubVectors[i];
      const mid = istPos.clone().lerp(dest, 0.5);
      mid.normalize().multiplyScalar(sphereRadius * 1.35); // arc height

      const curve = new THREE.QuadraticBezierCurve3(istPos, mid, dest);
      const points = curve.getPoints(32);
      const curveGeo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(curveGeo, arcMat);
      worldGroup.add(line);
      arcLines.push(line);
    }

    // 3. Ambient Particle Constellation (Financial data packets)
    const particleCount = 200;
    const particleGeo = new THREE.BufferGeometry();
    const particleCoords = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particleCoords[i] = (Math.random() - 0.5) * 60;
      particleCoords[i + 1] = (Math.random() - 0.5) * 40;
      particleCoords[i + 2] = (Math.random() - 0.5) * 40;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particleCoords, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 0.22,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Animation Loop
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Slow majestic institutional rotation
      worldGroup.rotation.y = elapsed * 0.08;
      worldGroup.rotation.x = Math.sin(elapsed * 0.05) * 0.08;

      // Particle floating
      particles.rotation.y = elapsed * 0.015;

      // Audio reactivity simulation if speaking
      if (isSpeaking) {
        const pulse = (Math.sin(elapsed * 12) + 1) * 0.5;
        wireMat.opacity = 0.12 + pulse * 0.12;
        arcMat.opacity = 0.45 + pulse * 0.35;
      } else {
        wireMat.opacity = 0.12;
        arcMat.opacity = 0.45;
      }

      renderer.render(scene, camera);
    };
    animate();

    // Handle Resize
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      sphereGeo.dispose();
      wireMat.dispose();
      pinGeo.dispose();
      pinMat.dispose();
      arcMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, [isSpeaking, channelId]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
      style={{ zIndex: 0 }}
    />
  );
}

