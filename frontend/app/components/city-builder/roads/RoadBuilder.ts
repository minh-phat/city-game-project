import * as THREE from "three";
import { createRoadMeshes } from "./roadGeometry";
import type { RoadSettings } from "./roadTypes";

type RoadBuilderOptions = {
  canvas: HTMLCanvasElement;
  camera: THREE.Camera;
  scene: THREE.Scene;
  landSize: number;
  settings: RoadSettings;
  active: boolean;
  onPendingChange: (pending: boolean) => void;
};

const MIN_ROAD_LENGTH_METERS = 4;

/** Handles placing road segments and owns the meshes it adds to the scene. */
export class RoadBuilder {
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly pointerDown = new THREE.Vector2();
  private readonly ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly roadMeshes: THREE.Mesh[] = [];
  private readonly previewMeshes: THREE.Mesh[] = [];
  private startPoint: THREE.Vector3 | null = null;
  private previewEndPoint: THREE.Vector3 | null = null;
  private active: boolean;
  private settings: RoadSettings;

  constructor(private readonly options: RoadBuilderOptions) {
    this.active = options.active;
    this.settings = options.settings;
    options.canvas.addEventListener("pointerdown", this.handlePointerDown);
    options.canvas.addEventListener("pointerup", this.handlePointerUp);
    options.canvas.addEventListener("pointermove", this.handlePointerMove);
  }

  setActive(active: boolean) {
    this.active = active;
    if (!active) {
      this.clearPreview();
      this.resetPendingPoint();
    }
  }

  setSettings(settings: RoadSettings) {
    this.settings = settings;
    if (this.startPoint && this.previewEndPoint) {
      this.updatePreview(this.previewEndPoint);
    }
  }

  dispose() {
    this.options.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.options.canvas.removeEventListener("pointerup", this.handlePointerUp);
    this.options.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.clearPreview();
    this.roadMeshes.forEach((mesh) => {
      this.options.scene.remove(mesh);
      mesh.geometry.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => material.dispose());
    });
    this.roadMeshes.length = 0;
    this.startPoint = null;
  }

  private readonly handlePointerDown = (event: PointerEvent) => {
    this.pointerDown.set(event.clientX, event.clientY);
  };

  private readonly handlePointerMove = (event: PointerEvent) => {
    if (!this.active || !this.startPoint) return;
    const point = this.getGroundPoint(event);
    if (!point) {
      this.clearPreview();
      return;
    }
    this.updatePreview(point);
  };

  private readonly handlePointerUp = (event: PointerEvent) => {
    if (
      !this.active ||
      this.pointerDown.distanceTo(new THREE.Vector2(event.clientX, event.clientY)) > 5
    )
      return;

    const point = this.getGroundPoint(event);
    if (!point) return;

    if (!this.startPoint) {
      this.startPoint = point;
      this.options.onPendingChange(true);
      return;
    }

    this.clearPreview();
    this.addRoadSegment(this.startPoint, point);
    this.resetPendingPoint();
  };

  private getGroundPoint(event: PointerEvent) {
    const bounds = this.options.canvas.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointer, this.options.camera);

    const point = this.raycaster.ray.intersectPlane(this.ground, new THREE.Vector3());
    if (
      !point ||
      Math.abs(point.x) > this.options.landSize / 2 ||
      Math.abs(point.z) > this.options.landSize / 2
    )
      return null;
    return point;
  }

  private updatePreview(end: THREE.Vector3) {
    if (!this.startPoint) return;
    this.clearPreview();
    this.previewEndPoint = end.clone();

    const meshes = createRoadMeshes(this.startPoint, end, this.settings);
    meshes.forEach((mesh) => {
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        material.transparent = true;
        material.opacity = material instanceof THREE.MeshBasicMaterial ? 0.9 : 0.48;
        material.depthWrite = false;
      });
      this.options.scene.add(mesh);
      this.previewMeshes.push(mesh);
    });
  }

  private clearPreview() {
    this.previewMeshes.forEach((mesh) => {
      this.options.scene.remove(mesh);
      mesh.geometry.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => material.dispose());
    });
    this.previewMeshes.length = 0;
    this.previewEndPoint = null;
  }

  private addRoadSegment(start: THREE.Vector3, end: THREE.Vector3) {
    const length = new THREE.Vector2(end.x - start.x, end.z - start.z).length();
    if (length < MIN_ROAD_LENGTH_METERS) return;
    createRoadMeshes(start, end, this.settings).forEach((mesh) => this.addMesh(mesh));
  }

  private addMesh(mesh: THREE.Mesh) {
    this.options.scene.add(mesh);
    this.roadMeshes.push(mesh);
  }

  private resetPendingPoint() {
    if (!this.startPoint) return;
    this.startPoint = null;
    this.options.onPendingChange(false);
  }
}
