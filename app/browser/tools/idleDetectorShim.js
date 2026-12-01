"use strict";

// app/browser/tools/idleDetectorShim.js
//
// Fork-only, defensive. Electron 45 (Chromium 156) is the first build that can
// read desktop idleness on niri (ext_idle_notifier_v1). The Teams web app only
// uses IdleDetector when its own `web.trackMachineActivity` preference is on
// (off by default; verified 2026-12-01), and then a locked screen marks the
// user Away even while Teams for Linux reports activity. This shim keeps that
// path at active/unlocked, matching what older Electron builds exposed on niri.
// Teams for Linux's own idleDetection.* path (powerMonitor) is unaffected.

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
