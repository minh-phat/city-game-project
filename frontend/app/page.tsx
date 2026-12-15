import CityBuildDock from "./components/city-builder/CityBuildDock";
import {
  SimulationFooter,
  SimulationHeader,
  ToolRail,
} from "./components/simulation/SimulationChrome";
import TerrainView from "./components/viewport/TerrainView";
import ViewportControls from "./components/viewport/ViewportControls";

export default function Home() {
  return (
    <main className="simulation-shell">
      <SimulationHeader />
      <section className="workspace">
        <ToolRail />
        <div className="viewport-wrap">
          <TerrainView />
          <ViewportControls />
          <CityBuildDock />
        </div>
      </section>
      <SimulationFooter />
    </main>
  );
}
