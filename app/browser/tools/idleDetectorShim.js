"use strict";

// app/browser/tools/idleDetectorShim.js
//
// Fork-only. Electron 45 (Chromium 156) is the first build that can read
// desktop idleness on niri (ext_idle_notifier_v1), so the Teams web app's own
// Idle Detection API usage started marking the user Away after ~5 minutes.
// Older builds exposed a granted IdleDetector that never left "active"; this
// restores that by replacing the API with one that always reports
// active/unlocked. Teams for Linux's own idleDetection.* path (powerMonitor)
// is unaffected.

const MIN_THRESHOLD_MS = 60000;

function installAlwaysActiveIdleDetector() {
  if (typeof globalThis.IdleDetector !== "function") return false;

  class IdleDetector extends EventTarget {
    #userState = null;
    #screenState = null;
    #started = false;
    onchange = null;

    get userState() {
      return this.#userState;
    }

    get screenState() {
      return this.#screenState;
    }

    static requestPermission() {
      return Promise.resolve("granted");
    }

    async start(options = {}) {
      const threshold = options.threshold ?? MIN_THRESHOLD_MS;
      if (threshold < MIN_THRESHOLD_MS) {
        throw new TypeError("Failed to execute 'start' on 'IdleDetector': Minimum threshold is 1 minute.");
      }
      if (options.signal?.aborted) {
        throw new DOMException("Idle detection aborted.", "AbortError");
      }
      if (this.#started) {
        throw new DOMException("Idle detector is already started.", "InvalidStateError");
      }
      this.#started = true;
      options.signal?.addEventListener("abort", () => {
        this.#started = false;
      }, { once: true });

      this.#userState = "active";
      this.#screenState = "unlocked";
      const event = new Event("change");
      this.dispatchEvent(event);
      if (typeof this.onchange === "function") this.onchange(event);
    }
  }

  Object.defineProperty(globalThis, "IdleDetector", {
    value: IdleDetector,
    writable: true,
    configurable: true,
    enumerable: false,
  });
  return true;
}

module.exports = { installAlwaysActiveIdleDetector };
