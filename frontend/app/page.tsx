"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const LAND_SIZE = 10_000;

function TerrainView() {
  const hostRef = useRef<HTMLDivElement>(null);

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
    controls.minDistance = 3500;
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
      className="terrain-canvas"
      ref={hostRef}
      aria-label="Mô phỏng mảnh đất 3D rộng 10 km mỗi cạnh"
    />
  );
}

function Compass() {
  return (
    <div className="compass" aria-label="La bàn">
      <span className="compass-north">N</span>
      <span className="compass-east">E</span>
      <span className="compass-south">S</span>
      <span className="compass-west">W</span>
      <span className="compass-needle" />
      <span className="compass-center" />
    </div>
  );
}

export default function Home() {
  const [buildToolsOpen, setBuildToolsOpen] = useState(false);
  const [roadToolSelected, setRoadToolSelected] = useState(false);
  const [roadDirection, setRoadDirection] = useState("two-way");
  const [laneCount, setLaneCount] = useState(1);

  return (
    <main className="simulation-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Terra Studio trang chủ">
          <span className="brand-mark">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">
            terra<span>studio</span>
          </span>
        </a>
        <div className="project-switcher">
          <span className="project-kicker">DỰ ÁN HIỆN TẠI</span>
          <span className="project-name">
            Thành phố mới <span className="chevron">⌄</span>
          </span>
        </div>
        <div className="topbar-actions">
          <span className="save-status">
            <span className="status-dot" /> Đã lưu
          </span>
          <button className="avatar" aria-label="Tài khoản Minh">
            M
          </button>
        </div>
      </header>

      <section className="workspace">
        <aside className="tool-rail" aria-label="Công cụ">
          <button className="rail-button active" aria-label="Chọn" title="Chọn">
            <span className="cursor-icon">↖</span>
          </button>
          <button className="rail-button" aria-label="Địa hình" title="Địa hình">
            <span>⌁</span>
          </button>
          <button className="rail-button" aria-label="Đường sá" title="Đường sá">
            <span>⌇</span>
          </button>
          <button className="rail-button" aria-label="Công trình" title="Công trình">
            <span>▧</span>
          </button>
          <div className="rail-divider" />
          <button className="rail-button" aria-label="Lớp bản đồ" title="Lớp bản đồ">
            <span>◫</span>
          </button>
          <button className="rail-button" aria-label="Cài đặt" title="Cài đặt">
            <span>⚙</span>
          </button>
          <div className="rail-spacer" />
          <button className="rail-button help-button" aria-label="Trợ giúp" title="Trợ giúp">
            ?
          </button>
        </aside>

        <div className="viewport-wrap">
          <TerrainView />
          <div className="view-controls">
            <Compass />
            <div className="zoom-control">
              <button
                aria-label="Thu nhỏ"
                onClick={() => window.dispatchEvent(new Event("terra-zoom-out"))}
              >
                −
              </button>
              <span className="zoom-divider" />
              <button
                aria-label="Phóng to"
                onClick={() => window.dispatchEvent(new Event("terra-zoom-in"))}
              >
                +
              </button>
            </div>
          </div>

          <div className="coordinates">
            <span className="coordinate-dot" /> 0°00′ N&nbsp;&nbsp; 0°00′ E{" "}
            <span className="coordinate-divider" /> ĐỘ CAO 0 M
          </div>

          <div className="city-build-dock">
            {buildToolsOpen && (
              <div className="build-tool-stack">
                {roadToolSelected && (
                  <Paper className="road-options-panel" elevation={0} aria-label="Tùy chọn đường">
                    <div className="road-options-heading">
                      <span className="road-options-icon">
                        <RoadGlyph />
                      </span>
                      <span>
                        <strong>Thiết lập đường</strong>
                        <small>Chọn kiểu đường muốn tạo</small>
                      </span>
                    </div>
                    <ToggleButtonGroup
                      className="road-mode-group"
                      exclusive
                      value={roadDirection}
                      onChange={(_, value: string | null) => {
                        if (!value) return;
                        setRoadDirection(value);
                        setLaneCount(1);
                      }}
                      aria-label="Kiểu lưu thông"
                    >
                      <ToggleButton value="two-way" aria-label="Đường hai chiều">
                        <span className="road-mode-icon">
                          <RoadGlyph />
                        </span>
                        <span>2 chiều</span>
                      </ToggleButton>
                      <ToggleButton value="one-way" aria-label="Đường một chiều">
                        <span className="road-mode-icon one-way">
                          <RoadGlyph />
                        </span>
                        <span>1 chiều</span>
                      </ToggleButton>
                      <ToggleButton value="roundabout" aria-label="Vòng xoay">
                        <span className="road-mode-icon roundabout">
                          <RoundaboutGlyph />
                        </span>
                        <span>Vòng xoay</span>
                      </ToggleButton>
                    </ToggleButtonGroup>
                    {roadDirection !== "roundabout" ? (
                      <div className="lane-picker">
                        <div className="lane-picker-label">
                          <span>SỐ LÀN</span>
                          <strong>
                            {laneCount} {roadDirection === "two-way" ? "làn / chiều" : "làn"}
                          </strong>
                        </div>
                        <ToggleButtonGroup
                          className="lane-count-group"
                          exclusive
                          size="small"
                          value={laneCount}
                          onChange={(_, value: number | null) => value && setLaneCount(value)}
                          aria-label="Số làn đường"
                        >
                          {[1, 2, 3, 4].map((count) => (
                            <ToggleButton value={count} key={count} aria-label={`${count} làn`}>
                              {count}
                            </ToggleButton>
                          ))}
                        </ToggleButtonGroup>
                      </div>
                    ) : (
                      <div className="roundabout-note">
                        <span className="roundabout-note-dot" /> Vòng xoay tiêu chuẩn
                      </div>
                    )}
                  </Paper>
                )}
                <Paper
                  className="build-toolbar"
                  elevation={0}
                  aria-label="Thanh công cụ xây thành phố"
                >
                  <span className="build-toolbar-label">XÂY DỰNG</span>
                  <span className="build-toolbar-divider" />
                  <Tooltip title="Đường" placement="top">
                    <Button
                      className={`build-tool-button${roadToolSelected ? " selected" : ""}`}
                      onClick={() => setRoadToolSelected((selected) => !selected)}
                      aria-pressed={roadToolSelected}
                    >
                      <span className="build-tool-icon">
                        <RoadGlyph />
                      </span>
                      <span className="build-tool-copy">
                        <strong>Đường</strong>
                        <small>Đường phố</small>
                      </span>
                      <span className="tool-shortcut">R</span>
                    </Button>
                  </Tooltip>
                  <span className="build-coming-soon">CÔNG CỤ KHÁC SẮP RA MẮT</span>
                </Paper>
              </div>
            )}
            <Tooltip
              title={buildToolsOpen ? "Đóng công cụ xây dựng" : "Mở công cụ xây dựng"}
              placement="top"
            >
              <IconButton
                className={`build-dock-toggle${buildToolsOpen ? " open" : ""}`}
                onClick={() => setBuildToolsOpen((open) => !open)}
                aria-label={buildToolsOpen ? "Đóng công cụ xây dựng" : "Mở công cụ xây dựng"}
                aria-expanded={buildToolsOpen}
              >
                <span className="dock-toggle-label">XÂY THÀNH PHỐ</span>
                <span className="dock-toggle-divider" />
                <span className="dock-arrow">⌃</span>
              </IconButton>
            </Tooltip>
          </div>
        </div>
      </section>

      <footer className="bottom-bar">
        <span>
          <i className="bottom-status" /> MÔ PHỎNG SẴN SÀNG
        </span>
        <span className="bottom-center">
          Kéo để xoay <b>·</b> Cuộn để thu phóng <b>·</b> Nhấn chuột phải để di chuyển
        </span>
        <span className="bottom-right">
          TỈ LỆ <strong>1 : 25.000</strong>
          <span className="bottom-divider" /> v1.0.0
        </span>
      </footer>
    </main>
  );
}

function RoadGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8.1 3.5 5 20.5M15.9 3.5 19 20.5M12 5v3m0 4v3m0 4v.5" />
      <path d="M8.1 3.5h7.8" />
    </svg>
  );
}

function RoundaboutGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.1 8.1a6.6 6.6 0 0 1 10.8 1.1M17.3 7.1l.8 2.4-2.5.2M16.9 15.9a6.6 6.6 0 0 1-10.8-1.1M6.7 16.9l-.8-2.4 2.5-.2" />
      <circle cx="12" cy="12" r="2.3" />
    </svg>
  );
}
