import {
  Component,
  OnInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  AfterViewInit,
  ChangeDetectorRef,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DatePipe, CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { SocketService } from '../../services/socket.service';
import { Scene, SceneData, Comment, SceneVersion } from '../../models';
import { Application, Container, Graphics, Text, FederatedEvent } from 'pixi.js';

@Component({
  selector: 'app-scene-viewer',
  templateUrl: './scene-viewer.component.html',
  styleUrls: ['./scene-viewer.component.scss'],
  imports: [CommonModule, DatePipe],
  standalone: true,
})
export class SceneViewerComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('pixiCanvas', { static: true }) pixiCanvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('canvasContainer', { static: true }) canvasContainerRef!: ElementRef<HTMLDivElement>;
  @ViewChild('sidebar', { static: false }) sidebarRef?: ElementRef<HTMLDivElement>;

  scene: Scene | null = null;
  sceneData: SceneData | null = null;
  comments: Comment[] = [];
  versions: SceneVersion[] = [];
  loading = true;
  error: string | null = null;
  selectedVersion: number | null = null;
  isPlaying = false;
  currentTime = 0;
  animationDuration = 0;
  isFullscreen = false;
  activeTab: 'details' | 'versions' | 'comments' = 'details';

  private subscriptions: Subscription[] = [];
  private animationFrame: number | null = null;
  private pixiApp: Application | null = null;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private socketService: SocketService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const sceneId = this.route.snapshot.paramMap.get('id');
    if (sceneId) {
      this.loadScene(sceneId);
      this.loadVersions(sceneId);
    }
  }

  ngAfterViewInit(): void {
    this.initializePixi();
    this.setupResizeObserver();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.pixiApp) {
      this.pixiApp.destroy(true);
    }
    this.socketService.leaveScene();
  }

  private loadScene(sceneId: string): void {
    this.loading = true;
    this.error = null;

    this.subscriptions.push(
      this.apiService.getScene(sceneId).subscribe({
        next: (response) => {
          this.scene = response.scene;
          this.sceneData = response.scene.scene_data;
          this.comments = response.comments;
          this.loading = false;
          this.renderScene();
          this.socketService.joinScene(sceneId);
        },
        error: (error) => {
          this.error = error.error?.error || 'Failed to load scene';
          this.loading = false;
        },
      })
    );
  }

  private loadVersions(sceneId: string): void {
    this.subscriptions.push(
      this.apiService.getSceneVersions(sceneId).subscribe({
        next: (response) => {
          this.versions = response.versions;
        },
        error: (error) => {
          console.error('Failed to load versions:', error);
        },
      })
    );
  }

  private async initializePixi(): Promise<void> {
    if (!this.pixiCanvasRef || this.pixiApp) return;

    const canvas = this.pixiCanvasRef.nativeElement;
    const container = this.canvasContainerRef.nativeElement;

    this.pixiApp = new Application();
    await this.pixiApp.init({
      canvas: canvas,
      width: container.clientWidth,
      height: container.clientHeight,
      background: 0xffffff,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    this.pixiApp.stage.interactive = true;
  }

  private setupResizeObserver(): void {
    if (!this.canvasContainerRef || !this.pixiApp) return;

    this.resizeObserver = new ResizeObserver(() => {
      this.resizeCanvas();
    });

    this.resizeObserver.observe(this.canvasContainerRef.nativeElement);
  }

  private resizeCanvas(): void {
    if (!this.pixiApp || !this.canvasContainerRef) return;

    const container = this.canvasContainerRef.nativeElement;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    this.pixiApp.renderer.resize(containerWidth, containerHeight);
  }

  private renderScene(): void {
    if (!this.pixiApp || !this.sceneData) return;

    this.pixiApp.stage.removeChildren();

    const backgroundColor = this.hexToNumber(this.sceneData.metadata.backgroundColor);
    this.pixiApp.renderer.background.color = backgroundColor;

    this.sceneData.objects.forEach((obj) => {
      if (!obj.visible) return;

      const pixiObject = this.createPixiObject(obj);
      if (pixiObject) {
        this.pixiApp!.stage.addChild(pixiObject);
      }
    });
  }

  private createPixiObject(obj: any): Container | null {
    let pixiObject: Container;

    switch (obj.type) {
      case 'text':
        pixiObject = new Text({
          text: obj.properties.text || 'Text',
          style: {
            fontFamily: obj.properties.fontFamily || 'Arial',
            fontSize: obj.properties.fontSize || 16,
            fill: this.hexToNumber(obj.properties.color || '#000000'),
          },
        });
        break;
      case 'shape':
        pixiObject = this.createShapeObject(obj);
        break;
      case 'sprite':
        pixiObject = this.createSpriteObject(obj);
        break;
      default:
        return null;
    }

    pixiObject.x = obj.x;
    pixiObject.y = obj.y;
    pixiObject.rotation = (obj.rotation * Math.PI) / 180;
    pixiObject.scale.set(obj.scaleX, obj.scaleY);
    pixiObject.alpha = obj.alpha;

    return pixiObject;
  }

  private createShapeObject(obj: any): Graphics {
    const graphics = new Graphics();
    const width = obj.width || 100;
    const height = obj.height || 100;
    const shapeType = obj.properties.shapeType || 'rectangle';

    const fillColor = this.hexToNumber(obj.properties.fillColor || '#0000ff');
    const strokeColor = this.hexToNumber(obj.properties.strokeColor || '#000000');

    graphics.rect(0, 0, width, height);
    graphics.fill(fillColor);
    graphics.stroke({ color: strokeColor, width: 1 });

    switch (shapeType) {
      case 'rectangle':
        graphics.rect(0, 0, width, height);
        break;
      case 'circle':
        const radius = Math.min(width, height) / 2;
        graphics.circle(radius, radius, radius);
        break;
    }
    return graphics;
  }

  private createSpriteObject(obj: any): Graphics {
    const graphics = new Graphics();
    const width = obj.width || 100;
    const height = obj.height || 100;

    graphics.rect(0, 0, width, height);
    graphics.fill(0xcccccc);
    graphics.stroke({ color: 0x999999, width: 1 });

    const text = new Text({
      text: 'Sprite',
      style: {
        fontFamily: 'Arial',
        fontSize: 12,
        fill: 0x666666,
      },
    });
    text.anchor.set(0.5);
    text.x = width / 2;
    text.y = height / 2;

    graphics.addChild(text);
    return graphics;
  }

  private hexToNumber(hex: string): number {
    return parseInt(hex.replace('#', ''), 16);
  }

  loadVersion(versionNumber: number): void {
    if (!this.scene) return;

    this.selectedVersion = versionNumber;
    this.subscriptions.push(
      this.apiService.getSceneVersion(this.scene.id, versionNumber).subscribe({
        next: (response) => {
          this.sceneData = response.version.scene_data;
          this.renderScene();
        },
        error: (error) => {
          this.error = error.error?.error || 'Failed to load version';
        },
      })
    );
  }

  togglePlayPause(): void {
    if (!this.sceneData?.animations?.length) return;

    if (this.isPlaying) {
      this.pauseAnimation();
    } else {
      this.playAnimation();
    }
  }

  playAnimation(): void {
    if (!this.sceneData || this.isPlaying) return;

    this.isPlaying = true;
    this.currentTime = 0;
    this.animationDuration = Math.max(...this.sceneData.animations.map((a) => a.duration));

    const animate = () => {
      if (!this.isPlaying) return;

      this.currentTime += 16;
      this.updateAnimationFrame();
      this.renderScene();

      if (this.currentTime < this.animationDuration) {
        this.animationFrame = requestAnimationFrame(animate);
      } else {
        this.isPlaying = false;
        this.currentTime = 0;
      }
    };

    this.animationFrame = requestAnimationFrame(animate);
  }

  pauseAnimation(): void {
    this.isPlaying = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  }

  seekTo(event: any): void {
    const time = parseFloat(event.target.value);
    this.currentTime = time;
    this.updateAnimationFrame();
    this.renderScene();
  }

  formatTime(time: number): string {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  toggleFullscreen(): void {
    this.isFullscreen = !this.isFullscreen;
    console.log('Fullscreen toggled:', this.isFullscreen);

    this.cdr.detectChanges();

    setTimeout(() => {
      this.cdr.detectChanges();
      this.ensureSidebarVisibility();

      setTimeout(() => {
        this.ensureSidebarVisibility();
      }, 100);
    }, 10);
  }

  private ensureSidebarVisibility(): void {
    if (!this.isFullscreen) {
      console.log('Ensuring sidebar visibility, isFullscreen:', this.isFullscreen);

      if (this.sidebarRef) {
        console.log('Using ViewChild sidebar reference');
        this.sidebarRef.nativeElement.style.display = 'flex';
        this.sidebarRef.nativeElement.style.visibility = 'visible';
        this.sidebarRef.nativeElement.style.opacity = '1';
      } else {
        const sidebar = document.querySelector('.sidebar');
        console.log('Using DOM query, sidebar found:', !!sidebar);
        if (sidebar) {
          (sidebar as HTMLElement).style.display = 'flex';
          (sidebar as HTMLElement).style.visibility = 'visible';
          (sidebar as HTMLElement).style.opacity = '1';
        }
      }
    }
  }

  retryLoad(): void {
    const sceneId = this.route.snapshot.paramMap.get('id');
    if (sceneId) {
      this.loadScene(sceneId);
    }
  }

  refreshComments(): void {
    const sceneId = this.route.snapshot.paramMap.get('id');
    if (sceneId) {
      this.loadScene(sceneId);
    }
  }

  private updateAnimationFrame(): void {
    if (!this.sceneData) return;

    this.sceneData.animations.forEach((animation) => {
      const object = this.sceneData!.objects.find((obj) => obj.id === animation.objectId);
      if (!object) return;

      const progress = this.currentTime / animation.duration;
      const keyframes = animation.keyframes;

      if (keyframes.length < 2) return;

      let currentKeyframe = 0;
      for (let i = 0; i < keyframes.length - 1; i++) {
        if (progress >= keyframes[i].time && progress <= keyframes[i + 1].time) {
          currentKeyframe = i;
          break;
        }
      }

      const keyframe1 = keyframes[currentKeyframe];
      const keyframe2 = keyframes[currentKeyframe + 1];
      const localProgress = (progress - keyframe1.time) / (keyframe2.time - keyframe1.time);
      const value = keyframe1.value + (keyframe2.value - keyframe1.value) * localProgress;

      switch (animation.type) {
        case 'position':
          if (animation.objectId.includes('x')) {
            object.x = value;
          } else {
            object.y = value;
          }
          break;
        case 'scale':
          object.scaleX = value;
          object.scaleY = value;
          break;
        case 'rotation':
          object.rotation = value;
          break;
        case 'alpha':
          object.alpha = value;
          break;
      }
    });
  }

  markAsResolved(commentId: string): void {
    this.subscriptions.push(
      this.apiService.markCommentAsResolved(commentId).subscribe({
        next: () => {
          this.refreshComments();
        },
        error: (error) => {
          console.error('Failed to mark comment as resolved:', error);
        },
      })
    );
  }

  goBack(): void {
    this.router.navigate(['/scenes']);
  }

  setActiveTab(tab: 'details' | 'versions' | 'comments'): void {
    this.activeTab = tab;
  }
}
