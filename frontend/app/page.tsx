"use client";

import { useState } from "react";
import CityBuildDock from "./components/city-builder/CityBuildDock";
import type { RoadSettings } from "./components/city-builder/roads/roadTypes";
import {
  SimulationFooter,
  SimulationHeader,
  ToolRail,
} from "./components/simulation/SimulationChrome";
import TerrainView from "./components/viewport/TerrainView";
import ViewportControls from "./components/viewport/ViewportControls";

export default function Home() {
  const [roadToolActive, setRoadToolActive] = useState(false);
  const [roadSettings, setRoadSettings] = useState<RoadSettings>({
    direction: "two-way",
    laneCount: 1,
  });

  return (
    <main className="simulation-shell">
      <SimulationHeader />
      <section className="workspace">
        <ToolRail />
        <div className="viewport-wrap">
          <TerrainView roadToolActive={roadToolActive} roadSettings={roadSettings} />
          <ViewportControls />
          <CityBuildDock
            onRoadToolChange={setRoadToolActive}
            onRoadSettingsChange={setRoadSettings}
          />
        </div>
      </section>
      <SimulationFooter />
    </main>
  );
}
