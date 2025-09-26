
export interface AnimationKeyframe {
  id: string;
  time: number;
  properties: {
    x?: number;
    y?: number;
    scaleX?: number;
    scaleY?: number;
    rotation?: number;
    alpha?: number;
  };
}

export interface Animation {
  id: string;
  name: string;
  duration: number;
  keyframes: AnimationKeyframe[];
  loop: boolean;
  objectId: string;
}

export interface AnimationState {
  isPlaying: boolean;
  currentTime: number;
  currentAnimation: Animation | null;
}

class AnimationService {
  private animations: Map<string, Animation> = new Map();
  private animationState: AnimationState = {
    isPlaying: false,
    currentTime: 0,
    currentAnimation: null,
  };
  private animationFrameId: number | null = null;
  private startTime: number = 0;
  private onUpdateCallback?: (objectId: string, properties: any) => void;

  setUpdateCallback(callback: (objectId: string, properties: any) => void) {
    this.onUpdateCallback = callback;
  }

  addAnimation(animation: Animation) {
    this.animations.set(animation.id, animation);
  }

  removeAnimation(animationId: string) {
    this.animations.delete(animationId);
  }

  getAnimation(animationId: string): Animation | undefined {
    return this.animations.get(animationId);
  }

  getAnimationsForObject(objectId: string): Animation[] {
    return Array.from(this.animations.values()).filter(
      (anim) => anim.objectId === objectId
    );
  }

  playAnimation(animationId: string) {
    const animation = this.animations.get(animationId);
    if (!animation) return;

    this.animationState.currentAnimation = animation;
    this.animationState.isPlaying = true;
    this.animationState.currentTime = 0;
    this.startTime = performance.now();

    this.startAnimationLoop();
  }

  pauseAnimation() {
    this.animationState.isPlaying = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  stopAnimation() {
    this.animationState.isPlaying = false;
    this.animationState.currentTime = 0;
    this.animationState.currentAnimation = null;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private startAnimationLoop() {
    const animate = (currentTime: number) => {
      if (!this.animationState.isPlaying || !this.animationState.currentAnimation) {
        return;
      }

      const elapsed = currentTime - this.startTime;
      this.animationState.currentTime = elapsed;

      const animation = this.animationState.currentAnimation;
      const progress = Math.min(elapsed / animation.duration, 1);

      const interpolatedProperties = this.interpolateKeyframes(
        animation.keyframes,
        progress
      );

      if (this.onUpdateCallback) {
        this.onUpdateCallback(animation.objectId, interpolatedProperties);
      }

      if (progress >= 1) {
        if (animation.loop) {
          this.startTime = currentTime;
          this.animationState.currentTime = 0;
        } else {
          this.stopAnimation();
          return;
        }
      }

      this.animationFrameId = requestAnimationFrame(animate);
    };

    this.animationFrameId = requestAnimationFrame(animate);
  }

  private interpolateKeyframes(
    keyframes: AnimationKeyframe[],
    progress: number
  ): any {
    if (keyframes.length === 0) return {};
    if (keyframes.length === 1) return keyframes[0].properties;

    const sortedKeyframes = [...keyframes].sort((a, b) => a.time - b.time);
    const totalDuration = sortedKeyframes[sortedKeyframes.length - 1].time;
    const currentTime = progress * totalDuration;

    let beforeKeyframe: AnimationKeyframe | null = null;
    let afterKeyframe: AnimationKeyframe | null = null;

    for (let i = 0; i < sortedKeyframes.length; i++) {
      if (sortedKeyframes[i].time <= currentTime) {
        beforeKeyframe = sortedKeyframes[i];
      }
      if (sortedKeyframes[i].time >= currentTime) {
        afterKeyframe = sortedKeyframes[i];
        break;
      }
    }

    if (!beforeKeyframe) return sortedKeyframes[0].properties;
    if (!afterKeyframe) return sortedKeyframes[sortedKeyframes.length - 1].properties;
    if (beforeKeyframe === afterKeyframe) return beforeKeyframe.properties;

    const timeDiff = afterKeyframe.time - beforeKeyframe.time;
    const localProgress = timeDiff > 0 ? (currentTime - beforeKeyframe.time) / timeDiff : 0;

    const interpolated: any = {};
    const beforeProps = beforeKeyframe.properties;
    const afterProps = afterKeyframe.properties;

    const allKeys = new Set([...Object.keys(beforeProps), ...Object.keys(afterProps)]);
    
    allKeys.forEach((key) => {
      const beforeValue = beforeProps[key as keyof typeof beforeProps] || 0;
      const afterValue = afterProps[key as keyof typeof afterProps] || 0;
      interpolated[key] = beforeValue + (afterValue - beforeValue) * localProgress;
    });

    return interpolated;
  }

  getAnimationState(): AnimationState {
    return { ...this.animationState };
  }

  setCurrentTime(time: number) {
    if (this.animationState.currentAnimation) {
      this.animationState.currentTime = time;
      const progress = Math.min(time / this.animationState.currentAnimation.duration, 1);
      const interpolatedProperties = this.interpolateKeyframes(
        this.animationState.currentAnimation.keyframes,
        progress
      );

      if (this.onUpdateCallback) {
        this.onUpdateCallback(
          this.animationState.currentAnimation.objectId,
          interpolatedProperties
        );
      }
    }
  }
}

export const animationService = new AnimationService();
