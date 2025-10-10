import { MAPPING_STORAGE_KEY } from "../utils.ts";
import { useSignal } from "@preact/signals";
import { useEffect } from "preact/hooks";

// GamepadDisplay Island: shows controller SVG and responds to input
export default function GamepadDisplay() {
  const connected = useSignal(false);
  const menuOpen = useSignal(false);

  // Create a ref to store previous button pressed states for edge detection
  const prevPressed = new Map<number, boolean>();
  // Flag to ensure combo (Select + DpadDown) triggers only once per press
  let comboTriggered = false;

  useEffect(() => {
    function onConnect(e: GamepadEvent) {
      connected.value = true;
    }
    function onDisconnect(e: GamepadEvent) {
      connected.value = false;
    }
    window.addEventListener("gamepadconnected", onConnect);
    window.addEventListener("gamepaddisconnected", onDisconnect);
    // Load saved mappings once
    const mappingRaw = localStorage.getItem(MAPPING_STORAGE_KEY);
    const mapping: Record<string, string> = mappingRaw ? JSON.parse(mappingRaw) : {};
    // Poll gamepad state at ~60fps
    let animationFrameId: number;
    function update() {
      const gps = navigator.getGamepads();
      const gp = gps[0];
      if (gp) {
        // Mark as connected if not already
        if (!connected.value) {
          connected.value = true;
        }
        // Loop through buttons to update pressed classes and handle menu combo
        gp.buttons.forEach((btn, index) => {
          const wasPressed = prevPressed.get(index) || false;
          const isPressed = btn.pressed;
          if (isPressed !== wasPressed) {
            // Toggle pressed class on corresponding SVG element if exists
            const elem = document.getElementById(getElementId(index));
            if (elem) {
              elem.classList.toggle("pressed", isPressed);
            }
            // Handle mapped keyboard events for this button
            if (isPressed && !wasPressed) {
              const keyMap = mapping[String(index)];
              if (keyMap) {
                const opts: any = { key: keyMap };
                if (/^[a-zA-Z]$/.test(keyMap)) {
                  opts.code = "Key" + keyMap.toUpperCase();
                } else {
                  opts.code = keyMap;
                }
                window.dispatchEvent(new KeyboardEvent("keydown", opts));
              }
            } else if (!isPressed && wasPressed) {
              const keyMap = mapping[String(index)];
              if (keyMap) {
                const opts: any = { key: keyMap };
                if (/^[a-zA-Z]$/.test(keyMap)) {
                  opts.code = "Key" + keyMap.toUpperCase();
                } else {
                  opts.code = keyMap;
                }
                window.dispatchEvent(new KeyboardEvent("keyup", opts));
              }
            }
          }
          prevPressed.set(index, isPressed);
        });
        // Check Select + D-Pad Down combination (indices 8 and 13 for standard mapping)
        const selectPressed = gp.buttons[8]?.pressed;
        const downPressed = gp.buttons[13]?.pressed;
        if (selectPressed && downPressed) {
          if (!comboTriggered) {
            // Toggle menu
            menuOpen.value = !menuOpen.value;
            comboTriggered = true;
          }
        } else {
          comboTriggered = false;
        }
        // Update analog stick positions
        updateStickPosition("left-stick-dot", gp.axes[0], gp.axes[1], 50, 120, 15);
        updateStickPosition("right-stick-dot", gp.axes[2], gp.axes[3], 250, 120, 15);
      } else {
        // No gamepad detected
        connected.value = false;
      }
      animationFrameId = requestAnimationFrame(update);
    }
    // Start loop
    animationFrameId = requestAnimationFrame(update);
    return () => {
      window.removeEventListener("gamepadconnected", onConnect);
      window.removeEventListener("gamepaddisconnected", onDisconnect);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Helper to compute element ID based on button index
  function getElementId(index: number): string {
    switch(index) {
      case 0: return "btn-a";
      case 1: return "btn-b";
      case 2: return "btn-x";
      case 3: return "btn-y";
      case 4: return "btn-l1";
      case 5: return "btn-r1";
      case 6: return "btn-l2";
      case 7: return "btn-r2";
      case 8: return "btn-select";
      case 9: return "btn-start";
      case 10: return "stick-left-base"; // L3 will highlight left stick base
      case 11: return "stick-right-base"; // R3 -> right stick base
      case 12: return "dpad-up";
      case 13: return "dpad-down";
      case 14: return "dpad-left";
      case 15: return "dpad-right";
      case 16: return "btn-home";
      case 17: return "btn-snapshot";
      default: return "";
    }
  }

  // Helper to update analog stick dot position
  function updateStickPosition(dotId: string, axisX: number, axisY: number, centerX: number, centerY: number, range: number) {
    const dot = document.getElementById(dotId) as SVGCircleElement;
    if (!dot) return;
    if (isNaN(axisX) || isNaN(axisY)) return;
    // Invert Y axis for screen coordinate (gamepad Y: -1 = up, +1 = down)
    const x = centerX + axisX * range;
    const y = centerY + axisY * range;
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
  }

  return (
    <div>
      {!connected.value && (
        <div id="no-gamepad-msg">Press any button on your gamepad to connect...</div>
      )}
      {/* SVG controller visualization */}
      <svg id="gamepad-svg" viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
        {/* D-pad (as 4 squares) */}
        <rect id="dpad-up" x="60" y="50" width="15" height="15" rx="3" ry="3" class="dpad" />
        <rect id="dpad-down" x="60" y="80" width="15" height="15" rx="3" ry="3" class="dpad" />
        <rect id="dpad-left" x="45" y="65" width="15" height="15" rx="3" ry="3" class="dpad" />
        <rect id="dpad-right" x="75" y="65" width="15" height="15" rx="3" ry="3" class="dpad" />
        {/* Action buttons (A, B, X, Y) */}
        <circle id="btn-a" cx="240" cy="80" r="8" class="button" />
        <circle id="btn-b" cx="255" cy="65" r="8" class="button" />
        <circle id="btn-x" cx="225" cy="95" r="8" class="button" />
        <circle id="btn-y" cx="240" cy="50" r="8" class="button" />
        {/* Bumpers (L1, R1) */}
        <rect id="btn-l1" x="50" y="20" width="20" height="8" rx="2" ry="2" class="trigger" />
        <rect id="btn-r1" x="230" y="20" width="20" height="8" rx="2" ry="2" class="trigger" />
        {/* Triggers (L2, R2) */}
        <rect id="btn-l2" x="50" y="30" width="20" height="5" rx="1" ry="1" class="trigger" />
        <rect id="btn-r2" x="230" y="30" width="20" height="5" rx="1" ry="1" class="trigger" />
        {/* Start and Select */}
        <circle id="btn-select" cx="140" cy="70" r="5" class="button" />
        <circle id="btn-start" cx="160" cy="70" r="5" class="button" />
        {/* Home and Snapshot buttons */}
        <circle id="btn-home" cx="180" cy="50" r="4" class="button" />
        <rect id="btn-snapshot" x="120" y="46" width="8" height="8" rx="2" ry="2" class="button" />
        {/* Analog sticks (bases and moving dots) */}
        <circle id="stick-left-base" cx="50" cy="120" r="15" class="stick-base" />
        <circle id="left-stick-dot" cx="50" cy="120" r="5" class="stick-dot" />
        <circle id="stick-right-base" cx="250" cy="120" r="15" class="stick-base" />
        <circle id="right-stick-dot" cx="250" cy="120" r="5" class="stick-dot" />
      </svg>
      {/* On-screen menu overlay */}
      <div id="menuOverlay" class={menuOpen.value ? "shown" : ""}>
        <div class="menu-content">
          <h2>Menu</h2>
          <p>Menu is now open. Press Select + D-Pad Down again to close.</p>
        </div>
      </div>
    </div>
  );
}
