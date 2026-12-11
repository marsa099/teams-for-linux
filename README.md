# teams-for-linux (marsa099 fork)

Fork of [IsmaelMartinez/teams-for-linux](https://github.com/IsmaelMartinez/teams-for-linux). This file only lists what differs from upstream.

## Keyboard navigation (vimNav)

Vimium-style navigation, so Teams can be used without a mouse (`app/browser/tools/vimNav.js`).

| Key | Action |
|-----|--------|
| `f` | Hint mode: labels on every clickable element, type a label to click it |
| `j` / `k` / `h` / `l` | Scroll |
| `d` / `u` | Half page down / up |
| `gg` / `G` | Top / bottom |
| `i` | Focus the message composer |
| `Esc` | Leave the focused input |

Keys go to the page as normal while an input or message box has focus.

Config: `vimNavEnabled` (default `true`).

## Presence stays available

Since Electron 45, the app can see desktop idleness on Wayland compositors such as niri, so upstream marks you Away after `idleDetection.timeout` (default 300 s).

- With `idleDetection.setAwayOnIdle: false` (the default), the fork always reports you as active. Upstream still sets Away after the timeout and only keeps a locked screen active (`app/browser/notifications/activityManager.js`).
- With `idleDetection.setAwayOnIdle: true`, behaviour matches upstream: Away after `idleDetection.timeout` and on screen lock.
- The browser's `IdleDetector` is replaced with one that always reports active and unlocked (`app/browser/tools/idleDetectorShim.js`). Teams only uses it when its own `trackMachineActivity` preference is on.

## Meeting pop-out window

Config: `media.meetingPopOutWindow` (default `false`).

- `false`: a running meeting stays inside the main window when you switch to Chat or Calendar. The fork hides `documentPictureInPicture`, and Teams only pops the meeting out when that API exists.
- `true`: upstream behaviour, where the meeting moves to a separate window and `media.documentPictureInPicture` applies.

## Minor

- `app/customCSS/index.js`: backtick escaping written differently, same result.
- ADR-028: names no specific password managers.
