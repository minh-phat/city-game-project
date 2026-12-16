import * as THREE from "three";
import { ROAD_LANE_WIDTH_METERS, type RoadSettings } from "./roadTypes";

const ROAD_SURFACE_HEIGHT = 6;
const CENTER_LINE_HEIGHT = ROAD_SURFACE_HEIGHT + 0.5;
const CENTER_LINE_WIDTH = 0.14;
const CENTER_LINE_DASH_LENGTH = 5;
const CENTER_LINE_GAP_LENGTH = 4;

/** Creates the road surface and its center marking for a segment. */
export function createRoadMeshes(start: THREE.Vector3, end: THREE.Vector3, settings: RoadSettings) {
  const delta = new THREE.Vector2(end.x - start.x, end.z - start.z);
  const length = delta.length();
  if (length === 0) return [];

  const direction = delta.normalize();
  const side = new THREE.Vector2(-direction.y, direction.x);
  const lanesPerDirection = settings.laneCount;
  const directionCount = settings.direction === "two-way" ? 2 : 1;
  const roadWidth = lanesPerDirection * directionCount * ROAD_LANE_WIDTH_METERS;
  const corners = [
    new THREE.Vector3(
      start.x + (side.x * roadWidth) / 2,
      ROAD_SURFACE_HEIGHT,
      start.z + (side.y * roadWidth) / 2,
    ),
    new THREE.Vector3(
      start.x - (side.x * roadWidth) / 2,
      ROAD_SURFACE_HEIGHT,
      start.z - (side.y * roadWidth) / 2,
    ),
    new THREE.Vector3(
      end.x - (side.x * roadWidth) / 2,
      ROAD_SURFACE_HEIGHT,
      end.z - (side.y * roadWidth) / 2,
    ),
    new THREE.Vector3(
      end.x + (side.x * roadWidth) / 2,
      ROAD_SURFACE_HEIGHT,
      end.z + (side.y * roadWidth) / 2,
    ),
  ];

  const road = new THREE.Mesh(
    createQuadGeometry([corners[0], corners[1], corners[2], corners[0], corners[2], corners[3]]),
    new THREE.MeshStandardMaterial({ color: "#343936", roughness: 0.96, side: THREE.DoubleSide }),
  );
  road.receiveShadow = true;

  if (settings.direction !== "two-way") return [road];
  return [road, createCenterLine(start, direction, side, length)];
}

function createCenterLine(
  start: THREE.Vector3,
  direction: THREE.Vector2,
  side: THREE.Vector2,
  roadLength: number,
) {
  const positions: number[] = [];
  const halfWidth = CENTER_LINE_WIDTH / 2;

  for (
    let offset = 0;
    offset < roadLength;
    offset += CENTER_LINE_DASH_LENGTH + CENTER_LINE_GAP_LENGTH
  ) {
    const dashEnd = Math.min(offset + CENTER_LINE_DASH_LENGTH, roadLength);
    const startX = start.x + direction.x * offset;
    const startZ = start.z + direction.y * offset;
    const endX = start.x + direction.x * dashEnd;
    const endZ = start.z + direction.y * dashEnd;
    const a = new THREE.Vector3(
      startX + side.x * halfWidth,
      CENTER_LINE_HEIGHT,
      startZ + side.y * halfWidth,
    );
    const b = new THREE.Vector3(
      startX - side.x * halfWidth,
      CENTER_LINE_HEIGHT,
      startZ - side.y * halfWidth,
    );
    const c = new THREE.Vector3(
      endX - side.x * halfWidth,
      CENTER_LINE_HEIGHT,
      endZ - side.y * halfWidth,
    );
    const d = new THREE.Vector3(
      endX + side.x * halfWidth,
      CENTER_LINE_HEIGHT,
      endZ + side.y * halfWidth,
    );
    positions.push(
      ...a.toArray(),
      ...b.toArray(),
      ...c.toArray(),
      ...a.toArray(),
      ...c.toArray(),
      ...d.toArray(),
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ color: "#f5cb35", side: THREE.DoubleSide }),
  );
}

function createQuadGeometry(points: THREE.Vector3[]) {
  const geometry = new THREE.BufferGeometry();
  geometry.setFromPoints(points);
  geometry.computeVertexNormals();
  return geometry;
}
