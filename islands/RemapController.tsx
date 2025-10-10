import { useSignal } from "@preact/signals";
import { useEffect } from "preact/hooks";
import { MAPPING_STORAGE_KEY, getButtonName } from "../utils.ts";

// RemapController Island: allows mapping gamepad buttons to keyboard keys
export default function RemapController() {
  const awaitingButton = useSignal(true);
  const awaitingKey = useSignal(false);
  const lastButtonIndex = useSignal<number | null>(null);
  const lastButtonName = useSignal("");
  const mappings = useSignal<{button: string, key: string}[]>([]);
  // To track previous pressed state for gamepad polling
  const prevPressed = new Map<number, boolean>();
  // To avoid immediate capture on load, ensure all buttons released initially
  let readyForCapture = false;

  useEffect(() => {
    // Load any existing mappings from localStorage for display
    const stored = localStorage.getItem(MAPPING_STORAGE_KEY);
    if (stored) {
      try {
        const obj = JSON.parse(stored);
        for (const idx in obj) {
          mappings.value = [...mappings.value, { button: getButtonName(Number(idx)), key: obj[idx] }];
        }
      } catch (e) {
        console.error("Failed to parse stored mappings:", e);
      }
    }
    // Gamepad polling for button presses
    let rafId: number;
    function pollGamepad() {
      const gp = navigator.getGamepads()[0];
      if (gp) {
        // Once any button pressed with page visible, consider connected
        // Ensure initial state where no buttons are pressed before enabling capture
        if (!readyForCapture) {
          // Check if all buttons are released
          const anyPressed = gp.buttons.some(b => b.pressed);
          if (!anyPressed) {
            readyForCapture = true;
          }
        } else if (awaitingButton.value) {
          // Look for a new button press
          gp.buttons.forEach((btn, index) => {
            const wasPressed = prevPressed.get(index) || false;
            const isPressed = btn.pressed;
            if (isPressed && !wasPressed) {
              // Capture this button as the one to remap
              awaitingButton.value = false;
              awaitingKey.value = true;
              lastButtonIndex.value = index;
              lastButtonName.value = getButtonName(index);
              console.log("Selected button:", lastButtonName.value);
            }
            prevPressed.set(index, isPressed);
          });
        }
      }
      rafId = requestAnimationFrame(pollGamepad);
    }
    rafId = requestAnimationFrame(pollGamepad);
    // Keydown listener for capturing keyboard key
    function onKeyDown(e: KeyboardEvent) {
      if (awaitingKey.value && lastButtonIndex.value !== null) {
        const keyName = e.key;
        const buttonIdx = lastButtonIndex.value;
        // Save mapping to localStorage
        let mapObj: Record<string, string> = {};
        const stored = localStorage.getItem(MAPPING_STORAGE_KEY);
        if (stored) {
          try {
            mapObj = JSON.parse(stored);
          } catch {
            mapObj = {};
          }
        }
        mapObj[buttonIdx] = keyName;
        localStorage.setItem(MAPPING_STORAGE_KEY, JSON.stringify(mapObj));
        // Update mappings list for display
        mappings.value = [...mappings.value, { button: getButtonName(buttonIdx), key: keyName }];
        console.log(`Mapped ${getButtonName(buttonIdx)} to "${keyName}"`);
        // Reset state to allow another mapping
        awaitingKey.value = false;
        awaitingButton.value = true;
        lastButtonIndex.value = null;
        lastButtonName.value = "";
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div>
      {awaitingButton.value && !awaitingKey.value && (
        <p>Press a gamepad button to remap.</p>
      )}
      {awaitingKey.value && (
        <p>Now press a key to assign to <strong>{lastButtonName.value}</strong>.</p>
      )}
      {mappings.value.length > 0 && (
        <div style="margin-top: 1em; text-align: left;">
          <h3>Current mappings:</h3>
          <ul>
            {mappings.value.map((m) => (
              <li><strong>{m.button}</strong> =&gt; <kbd>{m.key}</kbd></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
