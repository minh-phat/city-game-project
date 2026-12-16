"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoadBuilder } from "../city-builder/roads/RoadBuilder";
import type { RoadSettings } from "../city-builder/roads/roadTypes";

const LAND_SIZE = 10_000;

export default function TerrainView({
  roadToolActive,
  roadSettings,
}: {
  roadToolActive: boolean;
  roadSettings: RoadSettings;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const roadBuilderRef = useRef<RoadBuilder | null>(null);
  const [roadStartPending, setRoadStartPending] = useState(false);

  useEffect(() => {
    roadBuilderRef.current?.setActive(roadToolActive);
  }, [roadToolActive]);

  useEffect(() => {
    roadBuilderRef.current?.setSettings(roadSettings);
  }, [roadSettings]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#dce9eb");

    const camera = new THREE.PerspectiveCamera(38, 1, 10, 50000);
    camera.position.set(10300, 11800, 14300);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight("#f4fbff", "#71816d", 2));
    const sun = new THREE.DirectionalLight("#fff1d9", 3.2);
    sun.position.set(-7000, 11000, -4500);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -8000;
    sun.shadow.camera.right = 8000;
    sun.shadow.camera.top = 8000;
    sun.shadow.camera.bottom = -8000;
    scene.add(sun);

    const land = new THREE.Mesh(
      new THREE.PlaneGeometry(LAND_SIZE, LAND_SIZE),
      new THREE.MeshStandardMaterial({ color: "#8ea77d", roughness: 1 }),
    );
    land.rotation.x = -Math.PI / 2;
    land.receiveShadow = true;
    scene.add(land);

    const roadBuilder = new RoadBuilder({
      canvas: renderer.domElement,
      camera,
      scene,
      landSize: LAND_SIZE,
      settings: roadSettings,
      active: roadToolActive,
      onPendingChange: setRoadStartPending,
    });
    roadBuilderRef.current = roadBuilder;

    const grid = new THREE.GridHelper(LAND_SIZE, 10, "#e8f0d6", "#bdcba9");
    grid.position.y = 5;
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMaterials.forEach((material) => {
      material.transparent = true;
      material.opacity = 0.38;
      material.depthWrite = false;
    });
    scene.add(grid);

    const border = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(LAND_SIZE, 1, LAND_SIZE)),
      new THREE.LineBasicMaterial({ color: "#f1f4df", transparent: true, opacity: 0.92 }),
    );
    border.position.y = 8;
    scene.add(border);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 50;
    controls.maxDistance = 25000;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    const zoom = (factor: number) => {
      camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
      controls.update();
    };
    const zoomIn = () => zoom(0.82);
    const zoomOut = () => zoom(1.22);
    window.addEventListener("terra-zoom-in", zoomIn);
    window.addEventListener("terra-zoom-out", zoomOut);

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("terra-zoom-in", zoomIn);
      window.removeEventListener("terra-zoom-out", zoomOut);
      roadBuilder.dispose();
      roadBuilderRef.current = null;
      controls.dispose();
      land.geometry.dispose();
      (land.material as THREE.Material).dispose();
      grid.geometry.dispose();
      gridMaterials.forEach((material) => material.dispose());
      border.geometry.dispose();
      (border.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      className={`terrain-canvas${roadToolActive ? " road-tool-active" : ""}`}
      ref={hostRef}
      aria-label="Mô phỏng mảnh đất 3D rộng 10 km mỗi cạnh"
    >
      {roadToolActive && (
        <div className="road-build-hint">
          {roadStartPending
            ? "Di chuột để xem trước · click để xây đường"
            : "Click điểm đầu để bắt đầu xem trước"}{" "}
          · 3,5 m / làn
        </div>
      )}
    </div>
  );
}
