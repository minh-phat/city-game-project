"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import type { RoadDirection, RoadSettings } from "./roads/roadTypes";

export default function CityBuildDock({
  onRoadToolChange,
  onRoadSettingsChange,
}: {
  onRoadToolChange: (active: boolean) => void;
  onRoadSettingsChange: (settings: RoadSettings) => void;
}) {
  const [buildToolsOpen, setBuildToolsOpen] = useState(false);
  const [roadToolSelected, setRoadToolSelected] = useState(false);
  const [roadDirection, setRoadDirection] = useState<RoadDirection>("two-way");
  const [laneCount, setLaneCount] = useState(1);

  return (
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
                onChange={(_, value: RoadDirection | null) => {
                  if (!value) return;
                  setRoadDirection(value);
                  setLaneCount(1);
                  onRoadSettingsChange({ direction: value, laneCount: 1 });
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
                    onChange={(_, value: number | null) => {
                      if (!value) return;
                      setLaneCount(value);
                      onRoadSettingsChange({ direction: roadDirection, laneCount: value });
                    }}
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
          <Paper className="build-toolbar" elevation={0} aria-label="Thanh công cụ xây thành phố">
            <span className="build-toolbar-label">XÂY DỰNG</span>
            <span className="build-toolbar-divider" />
            <Tooltip title="Đường" placement="top">
              <Button
                className={`build-tool-button${roadToolSelected ? " selected" : ""}`}
                onClick={() => {
                  const active = !roadToolSelected;
                  setRoadToolSelected(active);
                  onRoadToolChange(active);
                }}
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
