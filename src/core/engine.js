/**
 * Engine: handles the game loop, input, and rendering setup.
 */
export class Engine {
  /**
   * Create engine.
   * @param {Object} options
   * @param {HTMLCanvasElement} options.screen - Main display canvas
   * @param {number} [options.baseW=480] - Base game width
   * @param {number} [options.baseH=270] - Base game height
   */
  constructor({ screen, baseW = 480, baseH = 270 }) {
    this.screen = screen;
    this.sctx = screen.getContext("2d");

    this.baseW = baseW;
    this.baseH = baseH;

    this.gameCanvas = document.createElement("canvas");
    this.gameCanvas.width = baseW;
    this.gameCanvas.height = baseH;
    this.gctx = this.gameCanvas.getContext("2d");

    this.pointer = { x: 0, y: 0, down: false, pressed: false };

    this.keys = { up: false, down: false, left: false, right: false };
    window.addEventListener("keydown", (e) => this._onKey(e, true));
    window.addEventListener("keyup", (e) => this._onKey(e, false));

    this._tPrev = 0;
    this._scale = 1;
    this._offsetX = 0;
    this._offsetY = 0;

    this._bindInput();
    this._resize();
    window.addEventListener("resize", () => this._resize());
  }

  /**
   * Handle keyboard events and update keys state.
   * @param {KeyboardEvent} e
   * @param {boolean} down
   */
  _onKey(e, down) {
    const k = e.key.toLowerCase();
    if (k === "w" || k === "arrowup") this.keys.up = down;
    if (k === "s" || k === "arrowdown") this.keys.down = down;
    if (k === "a" || k === "arrowleft") this.keys.left = down;
    if (k === "d" || k === "arrowright") this.keys.right = down;
  }


  /**
   * Bind pointer input events to the screen.
   */
  _bindInput() {
    const onDown = (e) => {
      this.pointer.down = true;
      this.pointer.pressed = true;
      this._updatePointer(e);
    };
    const onMove = (e) => this._updatePointer(e);
    const onUp = () => (this.pointer.down = false);

    this.screen.addEventListener("pointerdown", onDown);
    this.screen.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  /**
   * Update pointer coordinates (game-space) from a DOM event.
   * @param {PointerEvent} e
   */
  _updatePointer(e) {
    const rect = this.screen.getBoundingClientRect();
    const dpr = this._dpr || (window.devicePixelRatio || 1);
    const sx = (e.clientX - rect.left) * dpr;
    const sy = (e.clientY - rect.top) * dpr;
    const x = (sx - this._offsetX) / this._scale;
    const y = (sy - this._offsetY) / this._scale;

    this.pointer.x = x;
    this.pointer.y = y;
  }

  /**
   * Resize the screen and compute scaling/offset for rendering.
   */
  _resize() {
    const dpr = window.devicePixelRatio || 1;
    this._dpr = dpr;
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    this.screen.width = w;
    this.screen.height = h;

    const scale = Math.floor(Math.min(w / this.baseW, h / this.baseH));
    this._scale = Math.max(1, scale);

    const drawW = this.baseW * this._scale;
    const drawH = this.baseH * this._scale;
    this._offsetX = Math.floor((w - drawW) / 2);
    this._offsetY = Math.floor((h - drawH) / 2);

    this.sctx.imageSmoothingEnabled = false;
    this.gctx.imageSmoothingEnabled = false;
  }

  /**
   * Start the main loop, calling stepFn(dt) each frame.
   * @param {function(number):void} stepFn - frame step function receiving dt (seconds)
   */
  start(stepFn) {
    const tick = (t) => {
      const now = t / 1000;
      const dt = Math.min(0.033, now - (this._tPrev || now)); // clamp ~30ms
      this._tPrev = now;

      stepFn(dt);

      // reset “pressed” each frame
      this.pointer.pressed = false;

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /**
   * Clear the game canvas with given color.
   * @param {string} [color="#000"] - fill color
   */
  clear(color = "#000") {
    this.gctx.fillStyle = color;
    this.gctx.fillRect(0, 0, this.baseW, this.baseH);
  }

  /**
   * Draw the offscreen game canvas to the screen with scaling and offsets.
   */
  blit() {
    const { sctx, gameCanvas } = this;
    sctx.clearRect(0, 0, this.screen.width, this.screen.height);

    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(
      gameCanvas,
      this._offsetX,
      this._offsetY,
      this.baseW * this._scale,
      this.baseH * this._scale
    );
  }
}
