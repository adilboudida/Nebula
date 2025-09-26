import React, { useEffect, useRef } from "react";
import * as PIXI from "pixi.js";

const TestCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<PIXI.Application | null>(null);

  useEffect(() => {
    const initTestCanvas = async () => {
      if (!canvasRef.current || appRef.current) return;

      try {
        console.log("Initializing test PIXI canvas...");

        const app = new PIXI.Application();

        await (app as any).init({
          width: 400,
          height: 300,
          backgroundColor: 0xf0f0f0,
          antialias: true,
        });

        appRef.current = app;

        if (canvasRef.current && (app as any).canvas) {
          canvasRef.current.appendChild((app as any).canvas);
          console.log("Test canvas appended to DOM");
        }

        const graphics = new PIXI.Graphics();
        graphics.beginFill(0xff0000);
        graphics.drawRect(0, 0, 100, 100);
        graphics.endFill();
        graphics.x = 50;
        graphics.y = 50;
        graphics.name = "test-rect";

        app.stage.addChild(graphics);
        console.log("Test rectangle added to stage");

        const text = new PIXI.Text("Hello World!", {
          fontSize: 24,
          fill: 0x0000ff,
        });
        text.x = 200;
        text.y = 100;
        text.name = "test-text";

        app.stage.addChild(text);
        console.log("Test text added to stage");

        console.log(
          "Test canvas setup complete. Children:",
          app.stage.children.length
        );
      } catch (error) {
        console.error("Failed to initialize test canvas:", error);
      }
    };

    initTestCanvas();

    return () => {
      if (appRef.current) {
        try {
          appRef.current.destroy(true);
        } catch (error) {
          console.error("Error destroying test canvas:", error);
        }
        appRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{ margin: "20px", border: "2px solid #ccc", padding: "10px" }}>
      <h3>Test Canvas (Should show red rectangle and blue text)</h3>
      <div
        ref={canvasRef}
        style={{
          border: "1px solid #999",
          backgroundColor: "#f9f9f9",
        }}
      />
    </div>
  );
};

export default TestCanvas;
