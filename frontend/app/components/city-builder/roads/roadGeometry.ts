import * as THREE from "three";
import {
  ROAD_LANE_WIDTH_METERS,
  SIDEWALK_WIDTH_METERS,
  type RoadSettings,
} from "./roadTypes";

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
  const road = new THREE.Mesh(
    createCapsuleGeometry(start, end, roadWidth / 2),
    new THREE.MeshStandardMaterial({ color: "#343936", roughness: 0.96, side: THREE.DoubleSide }),
  );
  road.receiveShadow = true;

  const sidewalk = new THREE.Mesh(
    createSidewalkGeometry(start, end, roadWidth / 2),
    new THREE.MeshStandardMaterial({ color: "#b8b8ad", roughness: 1, side: THREE.DoubleSide }),
  );
  sidewalk.receiveShadow = true;

  if (settings.direction !== "two-way") return [sidewalk, road];
  return [sidewalk, road, createCenterLine(start, direction, side, length)];
}

/** Builds a rounded-end surface, using semicircles at both segment endpoints. */
function createCapsuleGeometry(start: THREE.Vector3, end: THREE.Vector3, radius: number) {
  const shape = createCapsuleShape(start, end, radius);
  const geometry = new THREE.ShapeGeometry(shape, 12);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, ROAD_SURFACE_HEIGHT, 0);
  return geometry;
}

/** Builds a 1.5 m sidewalk border with the same rounded end profile as the road. */
function createSidewalkGeometry(start: THREE.Vector3, end: THREE.Vector3, roadRadius: number) {
  const shape = createCapsuleShape(start, end, roadRadius + SIDEWALK_WIDTH_METERS);
  const inner = createCapsuleShape(start, end, roadRadius);
  const hole = new THREE.Path();
  const innerPoints = inner.getPoints(48).reverse();
  hole.moveTo(innerPoints[0].x, innerPoints[0].y);
  innerPoints.slice(1).forEach((point) => hole.lineTo(point.x, point.y));
  hole.closePath();
  shape.holes.push(hole);

  const geometry = new THREE.ShapeGeometry(shape, 12);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, ROAD_SURFACE_HEIGHT + 0.15, 0);
  return geometry;
}

function createCapsuleShape(start: THREE.Vector3, end: THREE.Vector3, radius: number) {
  const direction = new THREE.Vector2(end.x - start.x, end.z - start.z).normalize();
  const angle = Math.atan2(direction.y, direction.x);
  const shape = new THREE.Shape();
  const steps = 24;
  for (let index = 0; index <= steps; index += 1) {
    const theta = angle - Math.PI / 2 + (index / steps) * Math.PI;
    const point = new THREE.Vector2(
      end.x + Math.cos(theta) * radius,
      end.z + Math.sin(theta) * radius,
    );
    if (index === 0) shape.moveTo(point.x, point.y);
    else shape.lineTo(point.x, point.y);
  }
  for (let index = 0; index <= steps; index += 1) {
    const theta = angle + Math.PI / 2 + (index / steps) * Math.PI;
    shape.lineTo(
      start.x + Math.cos(theta) * radius,
      start.z + Math.sin(theta) * radius,
    );
  }
  shape.closePath();
  return shape;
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

