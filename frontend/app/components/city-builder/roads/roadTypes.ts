export type RoadDirection = "two-way" | "one-way" | "roundabout";

export type RoadSettings = {
  direction: RoadDirection;
  laneCount: number;
};

export const ROAD_LANE_WIDTH_METERS = 3.5;
export const SIDEWALK_WIDTH_METERS = 1.5;
