import { createHallSegment, SEGMENT_LENGTH, BASE_WIDTH } from './hallway.js';

export class HallwayManager {
  constructor(scene) {
    this.scene = scene;
    this.segments = new Map();
    this.segmentLength = SEGMENT_LENGTH;
    this.aheadCount = 4;
    this.behindCount = 1;
    this.defaultHalfWidth = BASE_WIDTH / 2;
  }

  _segmentIndex(z) {
    return Math.floor(z / this.segmentLength);
  }

  _ensureSegment(index) {
    if (this.segments.has(index)) return;

    const group = createHallSegment(index * this.segmentLength, index);
    this.scene.add(group);
    this.segments.set(index, group);
  }

  _removeSegment(index) {
    const group = this.segments.get(index);
    if (!group) return;
    this.scene.remove(group);
    group.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
    });
    this.segments.delete(index);
  }

  getHalfWidthAt(z) {
    const index = this._segmentIndex(z);
    const group = this.segments.get(index);
    return group?.userData.halfWidth ?? this.defaultHalfWidth;
  }

  update(playerZ) {
    const center = this._segmentIndex(playerZ);

    for (let i = center - this.behindCount; i <= center + this.aheadCount; i++) {
      this._ensureSegment(i);
    }

    for (const index of [...this.segments.keys()]) {
      if (index < center - this.behindCount || index > center + this.aheadCount) {
        this._removeSegment(index);
      }
    }
  }
}