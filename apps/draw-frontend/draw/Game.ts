
import { colors, Tool } from "@/components/Canvas";
import { getExistingShapes } from "./http";

type Shape =
  | {
      type: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
    }
  | {
      type: "circle";
      centerX: number;
      centerY: number;
      radius: number;
    }
  | {
      type: "pencil";
      points: {
        x: number;
        y: number;
      }[];
    };

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private existingShapes: Shape[];

  private roomId: string;

  private clicked: boolean;

  private startX = 0;
  private startY = 0;

  private scale = 1;
  private panX = 0;
  private panY = 0;

  private selectedTool: Tool = "circle";
  private selectedColor = colors[7];

  socket: WebSocket;

  constructor(
    canvas: HTMLCanvasElement,
    roomId: string,
    socket: WebSocket
  ) {
    console.log("========== Game Constructor ==========");
    console.log("Game received roomId:", roomId);
    console.log("Game received socket:", socket);

    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.existingShapes = [];

    this.roomId = roomId;
    this.socket = socket;

    this.clicked = false;

    this.canvas.width = document.body.clientWidth;
    this.canvas.height = document.body.clientHeight;

    this.init();
    this.initHandlers();
    this.initMouseHandlers();
  }

  destroy() {
    this.canvas.removeEventListener(
      "mousedown",
      this.mouseDownHandler
    );

    this.canvas.removeEventListener(
      "mouseup",
      this.mouseUpHandler
    );

    this.canvas.removeEventListener(
      "mousemove",
      this.mouseMoveHandler
    );

    this.canvas.removeEventListener(
      "wheel",
      this.zoomHandler
    );

    this.socket.onmessage = null;
  }

  setTool(tool: Tool) {
    this.selectedTool = tool;
  }

  setColor(color: string) {
    this.selectedColor.hex = color;
  }

  async init() {
    try {
      this.existingShapes = await getExistingShapes(
        this.roomId
      );

      console.log(
        "Existing shapes:",
        this.existingShapes
      );

      this.clearCanvas();
    } catch (error) {
      console.error(
        "Failed to load existing shapes:",
        error
      );
    }
  }

  zoomHandler = (e: WheelEvent) => {
    e.preventDefault();

    const zoomFactor =
      e.deltaY < 0 ? 1.1 : 0.9;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    this.panX =
      mouseX -
      (mouseX - this.panX) * zoomFactor;

    this.panY =
      mouseY -
      (mouseY - this.panY) * zoomFactor;

    this.scale *= zoomFactor;

    this.clearCanvas();
  };

  initHandlers() {
    this.socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        console.log(
          "Received WebSocket message:",
          message
        );

        /*
         * Drawing received from another client.
         */
        if (message.type === "draw") {
          if (!message.shape) {
            console.error(
              "Draw message has no shape"
            );

            return;
          }

          this.existingShapes.push(
            message.shape
          );

          this.clearCanvas();

          return;
        }

        /*
         * Chat message.
         */
        if (message.type === "chat") {
          console.log(
            "Chat message:",
            message.message
          );

          return;
        }
      } catch (error) {
        console.error(
          "Failed to process WebSocket message:",
          error
        );
      }
    };
  }

  drawShape(shape: Shape) {
    if (shape.type === "rect") {
      this.drawRect(shape);
    }

    if (shape.type === "circle") {
      this.drawCircle(shape);
    }

    if (shape.type === "pencil") {
      this.drawPencil(shape);
    }
  }

  drawRect(shape: {
    type: "rect";
    x: number;
    y: number;
    width: number;
    height: number;
  }) {
    this.ctx.strokeRect(
      shape.x,
      shape.y,
      shape.width,
      shape.height
    );
  }

  drawCircle(shape: {
    type: "circle";
    centerX: number;
    centerY: number;
    radius: number;
  }) {
    this.ctx.beginPath();

    this.ctx.arc(
      shape.centerX,
      shape.centerY,
      Math.abs(shape.radius),
      0,
      Math.PI * 2
    );

    this.ctx.stroke();
  }

  drawPencil(shape: {
    type: "pencil";
    points: {
      x: number;
      y: number;
    }[];
  }) {
    if (shape.points.length === 0) {
      return;
    }

    this.ctx.beginPath();

    this.ctx.moveTo(
      shape.points[0].x,
      shape.points[0].y
    );

    for (
      let i = 1;
      i < shape.points.length;
      i++
    ) {
      this.ctx.lineTo(
        shape.points[i].x,
        shape.points[i].y
      );
    }

    this.ctx.stroke();
  }

  clearCanvas() {
    this.ctx.setTransform(
      this.scale,
      0,
      0,
      this.scale,
      this.panX,
      this.panY
    );

    this.ctx.clearRect(
      -this.panX / this.scale,
      -this.panY / this.scale,
      this.canvas.width / this.scale,
      this.canvas.height / this.scale
    );

    this.ctx.fillStyle = "rgba(0,0,0)";

    this.ctx.fillRect(
      -this.panX / this.scale,
      -this.panY / this.scale,
      this.canvas.width / this.scale,
      this.canvas.height / this.scale
    );

    this.ctx.strokeStyle =
      this.selectedColor.hex;

    this.existingShapes.forEach((shape) => {
      this.drawShape(shape);
    });
  }

  mouseDownHandler = (e: MouseEvent) => {
    this.clicked = true;

    /*
     * Convert screen coordinates
     * into canvas coordinates.
     */
    this.startX =
      (e.clientX - this.panX) /
      this.scale;

    this.startY =
      (e.clientY - this.panY) /
      this.scale;

    /*
     * Start pencil shape.
     */
    if (this.selectedTool === "pencil") {
      this.existingShapes.push({
        type: "pencil",
        points: [
          {
            x: this.startX,
            y: this.startY,
          },
        ],
      });
    }
  };

  mouseUpHandler = (e: MouseEvent) => {
    if (!this.clicked) {
      return;
    }

    this.clicked = false;

    /*
     * Convert mouse position into
     * canvas coordinates.
     */
    const currentX =
      (e.clientX - this.panX) /
      this.scale;

    const currentY =
      (e.clientY - this.panY) /
      this.scale;

    const width =
      currentX - this.startX;

    const height =
      currentY - this.startY;

    let shape: Shape | null = null;

    /*
     * Rectangle
     */
    if (this.selectedTool === "rect") {
      shape = {
        type: "rect",
        x: this.startX,
        y: this.startY,
        width,
        height,
      };
    }

    /*
     * Circle
     */
    else if (this.selectedTool === "circle") {
      const radius =
        Math.max(
          Math.abs(width),
          Math.abs(height)
        ) / 2;

      shape = {
        type: "circle",

        centerX:
          this.startX +
          width / 2,

        centerY:
          this.startY +
          height / 2,

        radius,
      };
    }

    /*
     * Pencil
     */
    else if (this.selectedTool === "pencil") {
      const currentShape =
        this.existingShapes[
          this.existingShapes.length - 1
        ];

      if (
        !currentShape ||
        currentShape.type !== "pencil"
      ) {
        return;
      }

      this.sendDrawing(currentShape);

      return;
    }

    if (!shape) {
      return;
    }

    /*
     * Add locally.
     */
    this.existingShapes.push(shape);

    this.clearCanvas();

    /*
     * Send to other users.
     */
    this.sendDrawing(shape);
  };

  private sendDrawing(shape: Shape) {
    /*
     * Safety check.
     */
    if (!this.roomId) {
      console.error(
        "Cannot send drawing: roomId is missing"
      );

      return;
    }

    /*
     * Safety check.
     */
    if (
      this.socket.readyState !==
      WebSocket.OPEN
    ) {
      console.error(
        "Cannot send drawing: WebSocket is not open"
      );

      return;
    }

    const drawingMessage = {
      type: "draw",
      roomId: String(this.roomId),
      shape,
    };

    console.log(
      "Sending drawing:",
      drawingMessage
    );

    this.socket.send(
      JSON.stringify(drawingMessage)
    );
  }

  mouseMoveHandler = (e: MouseEvent) => {
    if (!this.clicked) {
      return;
    }

    const currentX =
      (e.clientX - this.panX) /
      this.scale;

    const currentY =
      (e.clientY - this.panY) /
      this.scale;

    const width =
      currentX - this.startX;

    const height =
      currentY - this.startY;

    this.clearCanvas();

    this.ctx.strokeStyle =
      this.selectedColor.hex;

    /*
     * Rectangle preview.
     */
    if (this.selectedTool === "rect") {
      this.drawRect({
        type: "rect",
        x: this.startX,
        y: this.startY,
        width,
        height,
      });

      return;
    }

    /*
     * Circle preview.
     */
    if (this.selectedTool === "circle") {
      const radius =
        Math.max(
          Math.abs(width),
          Math.abs(height)
        ) / 2;

      this.drawCircle({
        type: "circle",

        centerX:
          this.startX +
          width / 2,

        centerY:
          this.startY +
          height / 2,

        radius,
      });

      return;
    }

    /*
     * Pencil.
     */
    if (this.selectedTool === "pencil") {
      const currentShape =
        this.existingShapes[
          this.existingShapes.length - 1
        ];

      if (
        currentShape &&
        currentShape.type === "pencil"
      ) {
        currentShape.points.push({
          x: currentX,
          y: currentY,
        });

        this.drawPencil(currentShape);
      }
    }
  };

  initMouseHandlers() {
    this.canvas.addEventListener(
      "mousedown",
      this.mouseDownHandler
    );

    this.canvas.addEventListener(
      "mouseup",
      this.mouseUpHandler
    );

    this.canvas.addEventListener(
      "mousemove",
      this.mouseMoveHandler
    );

    this.canvas.addEventListener(
      "wheel",
      this.zoomHandler,
      {
        passive: false,
      }
    );
  }
}