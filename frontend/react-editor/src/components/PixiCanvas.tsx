import React, { useEffect, useRef, useState, useCallback } from "react";
import { Application, Graphics, Text, Container, Rectangle } from "pixi.js";
import { useDrop } from "react-dnd";
import { SceneObject, CursorPosition } from "../types";
import { useScene } from "../contexts/SceneContext";
import socketService from "../services/socket";
import { animationService } from "../services/animationService";

interface PixiCanvasProps {
  width?: number;
  height?: number;
  onObjectSelect?: (object: SceneObject | null) => void;
  onObjectUpdate?: (object: SceneObject) => void;
  onDropObject?: (
    type: "sprite" | "text" | "shape",
    data: any,
    x: number,
    y: number
  ) => void;
}

const PixiCanvas: React.FC<PixiCanvasProps> = ({
  width = 800,
  height = 600,
  onObjectSelect,
  onObjectUpdate,
  onDropObject,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const cursorContainerRef = useRef<Container | null>(null);
  const objectsContainerRef = useRef<Container | null>(null);
  const [selectedObject, setSelectedObject] = useState<SceneObject | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const selectedObjectRef = useRef<SceneObject | null>(null);
  const isDraggingRef = useRef(false);
  const hasUpdatedSceneDataRef = useRef(false);
  const orphanedObjectsRef = useRef<Set<string>>(new Set());
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const renderTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { sceneData, activeUsers } = useScene();

  useEffect(() => {
    selectedObjectRef.current = selectedObject;
  }, [selectedObject]);

  useEffect(() => {
    isDraggingRef.current = isDragging;
  }, [isDragging]);

  const renderActiveUserCursors = useCallback(() => {
    if (!appRef.current || !cursorContainerRef.current) return;

    cursorContainerRef.current.removeChildren();

    activeUsers.forEach((user) => {
      if (
        user.cursor &&
        user.cursor.x !== undefined &&
        user.cursor.y !== undefined
      ) {
        const cursorGraphics = new Graphics();
        cursorGraphics.circle(0, 0, 5);
        cursorGraphics.fill({ color: 0xff0000, alpha: 0.8 });
        cursorGraphics.x = user.cursor.x;
        cursorGraphics.y = user.cursor.y;

        const cursorText = new Text({
          text: user.username || "User",
          style: {
            fontSize: 12,
            fill: 0xff0000,
          },
        });
        cursorText.x = user.cursor.x + 10;
        cursorText.y = user.cursor.y - 10;

        cursorContainerRef.current!.addChild(cursorGraphics);
        cursorContainerRef.current!.addChild(cursorText);
      }
    });
  }, [activeUsers]);

  const handleResize = useCallback(() => {
    if (!appRef.current || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const newWidth = Math.max(rect.width, 400);
    const newHeight = Math.max(rect.height, 300);

    appRef.current.renderer.resize(newWidth, newHeight);
    appRef.current.stage.hitArea = new Rectangle(0, 0, newWidth, newHeight);
  }, []);

  const handlePointerDown = useCallback(
    (event: any) => {
      if (!appRef.current) return;

      if (event.target === appRef.current.stage) {
        setSelectedObject(null);
        onObjectSelect?.(null);
        setIsDragging(false);
      }
    },
    [onObjectSelect]
  );

  const handlePointerMove = useCallback(
    (event: any) => {
      if (!appRef.current) return;

      const globalPos = event.global;
      const cursorPosition: CursorPosition = {
        x: globalPos.x,
        y: globalPos.y,
        timestamp: Date.now(),
      };

      socketService.sendCursorMove(cursorPosition);

      if (isDraggingRef.current && selectedObjectRef.current) {
        const currentSelectedObject = selectedObjectRef.current;

        const newX = globalPos.x - dragStart.x;
        const newY = globalPos.y - dragStart.y;

        const canvasWidth = appRef.current.renderer.width;
        const canvasHeight = appRef.current.renderer.height;
        const objectWidth = currentSelectedObject.width || 100;
        const objectHeight = currentSelectedObject.height || 100;

        const constrainedX = Math.max(
          0,
          Math.min(newX, canvasWidth - objectWidth)
        );
        const constrainedY = Math.max(
          0,
          Math.min(newY, canvasHeight - objectHeight)
        );

        if (objectsContainerRef.current) {
          const pixiObject = objectsContainerRef.current.getChildByName(
            currentSelectedObject.id
          );
          if (pixiObject) {
            pixiObject.x = constrainedX;
            pixiObject.y = constrainedY;

            setSelectedObject((prev) =>
              prev ? { ...prev, x: constrainedX, y: constrainedY } : null
            );
          } else {
            console.warn(
              "PIXI object not found for:",
              currentSelectedObject.id
            );
          }
        }
      }
    },
    [dragStart]
  );

  const handlePointerUp = useCallback(
    (event: any) => {
      if (
        isDraggingRef.current &&
        selectedObjectRef.current &&
        !hasUpdatedSceneDataRef.current
      ) {
        const currentSelectedObject = selectedObjectRef.current;
        const pixiObject = objectsContainerRef.current?.getChildByName(
          currentSelectedObject.id
        );
        if (pixiObject) {
          const updatedObject = {
            ...currentSelectedObject,
            x: pixiObject.x,
            y: pixiObject.y,
          };

          onObjectUpdate?.(updatedObject);
          hasUpdatedSceneDataRef.current = true;

          socketService.sendSceneEdit("object-move", {
            objectId: currentSelectedObject.id,
            x: pixiObject.x,
            y: pixiObject.y,
          });
        }
      }
      setIsDragging(false);
    },
    [onObjectUpdate]
  );

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: "sprite",
      drop: (item: any, monitor) => {
        const clientOffset = monitor.getClientOffset();
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect && clientOffset && onDropObject) {
          const x = clientOffset.x - rect.left;
          const y = clientOffset.y - rect.top;
          onDropObject(item.type, item.data, x, y);
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
      }),
    }),
    [onDropObject]
  );

  const initializePixi = useCallback(async () => {
    if (!canvasRef.current || appRef.current || isInitializing) {
      return;
    }

    try {
      setIsInitializing(true);
      setInitError(null);

      const rect = canvasRef.current.getBoundingClientRect();
      const canvasWidth = Math.max(rect.width || width, 400);
      const canvasHeight = Math.max(rect.height || height, 300);

      const app = new Application();

      await app.init({
        width: canvasWidth,
        height: canvasHeight,
        background: "#f5f5f5",
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        eventMode: "static",
        autoDensity: true,
      });

      appRef.current = app;

      if (canvasRef.current && app.canvas) {
        canvasRef.current.appendChild(app.canvas);
      }

      app.stage.interactive = true;
      app.stage.hitArea = new Rectangle(0, 0, canvasWidth, canvasHeight);

      const objectsContainer = new Container();
      objectsContainer.name = "objectsContainer";
      app.stage.addChild(objectsContainer);
      objectsContainerRef.current = objectsContainer;

      const cursorContainer = new Container();
      cursorContainer.name = "cursorContainer";
      app.stage.addChild(cursorContainer);
      cursorContainerRef.current = cursorContainer;

      app.stage.on("pointerdown", handlePointerDown);
      app.stage.on("pointermove", handlePointerMove);
      app.stage.on("pointerup", handlePointerUp);
      app.stage.on("pointerupoutside", handlePointerUp);

      window.addEventListener("resize", handleResize);

      setIsInitialized(true);
      setIsInitializing(false);
    } catch (error) {
      console.error("Failed to initialize PIXI Application:", error);
      setInitError(error instanceof Error ? error.message : "Unknown error");
      setIsInitialized(false);
      setIsInitializing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    width,
    height,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleResize,
  ]);

  const createPixiObject = useCallback(
    (sceneObject: SceneObject): Container => {
      let pixiObject: Container;

      switch (sceneObject.type) {
        case "sprite":
          const spriteGraphics = new Graphics();
          spriteGraphics.rect(0, 0, 100, 100);
          spriteGraphics.fill({ color: 0x00ff00 });
          spriteGraphics.stroke({ width: 2, color: 0x000000 });
          pixiObject = spriteGraphics;
          break;
        case "text":
          pixiObject = new Text({
            text: sceneObject.properties.text || "Text",
            style: {
              fontFamily: sceneObject.properties.fontFamily || "Arial",
              fontSize: sceneObject.properties.fontSize || 24,
              fill: sceneObject.properties.color || 0x0000ff,
              fontWeight: "bold",
            },
          });
          break;
        case "shape":
          const shapeGraphics = new Graphics();
          const shapeType = sceneObject.properties.shapeType || "rectangle";

          if (shapeType === "rectangle") {
            shapeGraphics.rect(
              0,
              0,
              sceneObject.width || 100,
              sceneObject.height || 100
            );
            shapeGraphics.fill({
              color: sceneObject.properties.fillColor || 0x0000ff,
            });
            shapeGraphics.stroke({
              width: 2,
              color: sceneObject.properties.strokeColor || 0x000000,
            });
          } else if (shapeType === "circle") {
            const radius = (sceneObject.width || 100) / 2;
            shapeGraphics.circle(radius, radius, radius);
            shapeGraphics.fill({
              color: sceneObject.properties.fillColor || 0x0000ff,
            });
            shapeGraphics.stroke({
              width: 2,
              color: sceneObject.properties.strokeColor || 0x000000,
            });
          }
          pixiObject = shapeGraphics;
          break;
        default:
          const defaultGraphics = new Graphics();
          defaultGraphics.rect(0, 0, 50, 50);
          defaultGraphics.fill({ color: 0xff0000 });
          pixiObject = defaultGraphics;
      }

      pixiObject.name = sceneObject.id;

      const canvasWidth = appRef.current?.renderer.width || 800;
      const canvasHeight = appRef.current?.renderer.height || 600;

      let objectX = sceneObject.x || 100;
      let objectY = sceneObject.y || 100;

      objectX = Math.max(0, Math.min(objectX, canvasWidth - 100));
      objectY = Math.max(0, Math.min(objectY, canvasHeight - 100));

      pixiObject.x = objectX;
      pixiObject.y = objectY;
      pixiObject.rotation = sceneObject.rotation || 0;
      pixiObject.scale.set(sceneObject.scaleX || 1, sceneObject.scaleY || 1);
      pixiObject.alpha =
        sceneObject.alpha !== undefined ? sceneObject.alpha : 1;
      pixiObject.visible = sceneObject.visible !== false;
      pixiObject.interactive = true;
      pixiObject.eventMode = "static";
      pixiObject.cursor = "pointer";

      const width = sceneObject.width || 100;
      const height = sceneObject.height || 100;
      pixiObject.hitArea = new Rectangle(0, 0, width, height);

      pixiObject.on("pointerdown", (event: any) => {
        event.stopPropagation();
        setSelectedObject(sceneObject);
        onObjectSelect?.(sceneObject);
        setIsDragging(true);
        hasUpdatedSceneDataRef.current = false;

        const localPosition = event.getLocalPosition(pixiObject);

        setDragStart({
          x: localPosition.x,
          y: localPosition.y,
        });
      });

      pixiObject.on("pointerup", (event: any) => {
        event.stopPropagation();
        setIsDragging(false);
      });

      pixiObject.on("pointerupoutside", (event: any) => {
        event.stopPropagation();
        setIsDragging(false);
      });

      return pixiObject;
    },
    [onObjectSelect]
  );

  const renderScene = useCallback(() => {
    if (
      !appRef.current ||
      !appRef.current.stage ||
      !sceneData ||
      !isInitialized ||
      !objectsContainerRef.current
    ) {
      return;
    }

    const existingObjects = objectsContainerRef.current.children.slice();

    const currentObjectIds = new Set(
      sceneData.objects?.map((obj) => obj.id) || []
    );

    existingObjects.forEach((pixiObject) => {
      if (!currentObjectIds.has(pixiObject.name)) {
        orphanedObjectsRef.current.add(pixiObject.name);
      } else {
        orphanedObjectsRef.current.delete(pixiObject.name);
      }
    });

    if (sceneData.objects && sceneData.objects.length > 0) {
      sceneData.objects.forEach((sceneObject) => {
        let pixiObject = objectsContainerRef.current!.getChildByName(
          sceneObject.id
        );

        if (pixiObject) {
          const shouldUpdatePosition =
            !isDraggingRef.current ||
            selectedObjectRef.current?.id !== sceneObject.id;

          if (shouldUpdatePosition) {
            const currentX = pixiObject.x;
            const currentY = pixiObject.y;
            const sceneX = sceneObject.x || 100;
            const sceneY = sceneObject.y || 100;

            const xDiff = Math.abs(currentX - sceneX);
            const yDiff = Math.abs(currentY - sceneY);

            if (xDiff > 1 || yDiff > 1) {
              if (currentX !== 100 && currentY !== 100) {
                const updatedObject = {
                  ...sceneObject,
                  x: currentX,
                  y: currentY,
                };
                onObjectUpdate?.(updatedObject);
              } else {
                pixiObject.x = sceneX;
                pixiObject.y = sceneY;
              }
            } else {
            }
          }

          pixiObject.rotation = sceneObject.rotation || 0;
          pixiObject.scale.set(
            sceneObject.scaleX || 1,
            sceneObject.scaleY || 1
          );
          pixiObject.alpha =
            sceneObject.alpha !== undefined ? sceneObject.alpha : 1;
          pixiObject.visible = sceneObject.visible !== false;
        } else {
          pixiObject = createPixiObject(sceneObject);
          objectsContainerRef.current!.addChild(pixiObject);
        }

        const existingSelection = pixiObject.getChildByName(
          `${sceneObject.id}_selection`
        );
        if (selectedObject && selectedObject.id === sceneObject.id) {
          if (!existingSelection) {
            const selectionGraphics = new Graphics();
            const width = sceneObject.width || 100;
            const height = sceneObject.height || 100;
            selectionGraphics.rect(-2, -2, width + 4, height + 4);
            selectionGraphics.stroke({ width: 2, color: 0x00ff00 });
            selectionGraphics.name = `${sceneObject.id}_selection`;
            pixiObject.addChild(selectionGraphics);
          }
        } else if (existingSelection) {
          pixiObject.removeChild(existingSelection);
        }
      });
    }
  }, [
    sceneData,
    isInitialized,
    selectedObject,
    createPixiObject,
    onObjectUpdate,
  ]);

  useEffect(() => {
    const initPixi = async () => {
      await initializePixi();
    };

    if (!isInitialized && !appRef.current) {
      initPixi();
    }

    return () => {
      if (renderTimeoutRef.current) {
        clearTimeout(renderTimeoutRef.current);
      }
      if (appRef.current) {
        try {
          appRef.current.destroy(true);
        } catch (error) {
          console.error("Error destroying PIXI Application:", error);
        }
        appRef.current = null;
        setIsInitialized(false);
        setIsInitializing(false);
      }
      window.removeEventListener("resize", handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isInitialized && sceneData) {
      if (renderTimeoutRef.current) {
        clearTimeout(renderTimeoutRef.current);
      }
      renderTimeoutRef.current = setTimeout(() => {
        renderScene();
      }, 16);
    }

    return () => {
      if (renderTimeoutRef.current) {
        clearTimeout(renderTimeoutRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneData, isInitialized]);

  useEffect(() => {
    if (isInitialized && appRef.current && canvasRef.current) {
      const canvas = appRef.current.canvas;
      if (canvas && !canvasRef.current.contains(canvas)) {
        canvasRef.current.appendChild(canvas);
      }
    }
  }, [isInitialized]);

  useEffect(() => {
    renderActiveUserCursors();
  }, [renderActiveUserCursors]);

  useEffect(() => {
    if (isInitialized && appRef.current) {
      setTimeout(() => {
        handleResize();
      }, 100);
    }
  }, [isInitialized, handleResize]);

  useEffect(() => {
    animationService.setUpdateCallback((objectId: string, properties: any) => {
      if (!appRef.current?.stage) return;

      const pixiObject = appRef.current.stage.getChildByName(objectId);
      if (pixiObject) {
        if (properties.x !== undefined) pixiObject.x = properties.x;
        if (properties.y !== undefined) pixiObject.y = properties.y;
        if (properties.scaleX !== undefined)
          pixiObject.scale.x = properties.scaleX;
        if (properties.scaleY !== undefined)
          pixiObject.scale.y = properties.scaleY;
        if (properties.rotation !== undefined)
          pixiObject.rotation = properties.rotation;
        if (properties.alpha !== undefined) pixiObject.alpha = properties.alpha;
      }
    });

    return () => {
      animationService.setUpdateCallback(() => {});
    };
  }, []);

  return (
    <div
      key={`pixi-canvas-${isInitialized}`}
      ref={(node) => {
        canvasRef.current = node;
        drop(node);
      }}
      style={{
        border: isOver ? "2px dashed #1976d2" : "1px solid #ccc",
        borderRadius: "4px",
        overflow: "hidden",
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: height,
        minWidth: width,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: isOver ? "rgba(25, 118, 210, 0.1)" : "#f5f5f5",
      }}
    >
      {!isInitialized && (
        <div style={{ color: "#666", fontSize: "14px", textAlign: "center" }}>
          {initError ? (
            <div>
              <div style={{ color: "#d32f2f", marginBottom: "8px" }}>
                Failed to initialize canvas
              </div>
              <div style={{ fontSize: "12px", color: "#999" }}>{initError}</div>
            </div>
          ) : (
            "Initializing canvas..."
          )}
        </div>
      )}
      {isInitialized && (
        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            background: "rgba(0,0,0,0.7)",
            color: "white",
            padding: "5px",
            borderRadius: "3px",
            fontSize: "12px",
            zIndex: 1000,
          }}
        >
          Canvas Ready - Objects: {sceneData?.objects?.length || 0}
          {selectedObject && (
            <div style={{ marginTop: "5px", fontSize: "10px" }}>
              Selected: {selectedObject.type} ({selectedObject.id})
            </div>
          )}
          {isDragging && (
            <div
              style={{ marginTop: "5px", fontSize: "10px", color: "#00ff00" }}
            >
              Dragging...
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PixiCanvas;
