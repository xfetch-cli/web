# Daemon mode

Daemon mode pins an animated fetch at the top of the terminal and keeps looping
it in the background, so the shell prompt stays usable below it — without splits
or a terminal multiplexer. A second mode, the **live stats daemon**, re-probes a
lightweight module set every few seconds and redraws the pinned block.

## Animated logo daemon

### How it works

When daemon mode is active, xfetch forks to the background: the parent writes
its PID to `~/.config/xfetch/daemon.pid` and exits immediately, so the shell
prompt returns instantly. The child keeps rendering the animation loop pinned
at the top of the terminal, reserving the top rows with a terminal scroll
region (`DECSTBM`) and drawing each frame with absolute cursor positioning.

On Windows there is no `fork`: the parent renders the first frame and spawns a
worker copy of itself that inherits the console. `xfetch --daemon-stop` signals
a named stop event (falling back to terminating the worker) so the terminal is
restored either way. The worker also exits when the shell leaves the console.

### Activation

```bash
xfetch --daemon
```

Or from the config file:

```jsonc
{
    "daemon": true,
    "logo_animation": {
        "plugin": "animate-logo",
        "style": "frame",
        "fps": 6,
        "frames_path": "~/.config/xfetch/logos/fox.txt"
    }
}
```

The `--daemon` CLI flag overrides the `daemon` config value. Daemon mode
requires a `logo_animation` block with a plugin; without one it does nothing.

### Stopping the daemon

```bash
xfetch --daemon-stop
```

This reads the PID from `~/.config/xfetch/daemon.pid`, verifies it is an xfetch
process, sends `SIGTERM`, and restores the terminal (cursor shown, scroll
region reset, PID file removed). On Windows the same command signals the
worker's named stop event; if it does not exit within a second it is terminated
and the terminal is restored by the stop command.

### Configuration

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `daemon` | boolean | `false` | Enable animated daemon mode. |
| `daemon_min_rows` | number | `6` | Minimum terminal rows left free below the pinned block. |

### Behavior details

- The animation only runs in TTY terminals; on redirects or pipes the static
  logo is shown.
- The pinned block is redrawn as a single atomic write per frame; the cursor is
  restored after every frame, so typed input is not disturbed.
- Terminal resizes (`SIGWINCH`) are detected and the geometry recomputed.
- In daemon mode the animation loops indefinitely: `duration_ms` and `loop` are
  ignored. Use `"daemon": false` for a finite animation.
- Tall logos take most of a 30-row terminal; medium-height figures (~13-17
  rows) work best.
- `~/.config/xfetch/daemon.rows` stores the pinned block height for optional
  shell integration.
- Both daemons exit on their own when the terminal closes, restore the terminal
  and remove their PID/rows files.

## Live stats daemon

The live stats daemon (`daemon_live`) is a sibling of the animated-logo daemon.
It pins the fetch block at the top of the terminal and re-probes a lightweight
subset of modules every few seconds, re-rendering the block with fresh values
(cpu, memory, swap, disk, battery, uptime, datetime).

The two modes are independent and share the pinning/scroll-region machinery.

### Activation

```jsonc
{
    "daemon_live": true,
    "daemon_live_refresh": 2
}
```

Activation is config-only; terminal flags only disable, stop or force reload:

```bash
xfetch --no-daemon-live       # disable even if the config enables it
xfetch --daemon-live-stop     # stop the running live daemon
xfetch --daemon-live-reload   # force hot reload
```

### Configuration

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `daemon_live` | boolean | `false` | Enable the live stats daemon. |
| `daemon_live_refresh` | number | per platform | Seconds between refreshes: Linux 2, macOS 3, Windows 5. |
| `daemon_live_modules` | array | per platform | Modules to refresh. Linux/macOS: `cpu, memory, swap, disk, battery, uptime, datetime`; Windows excludes `battery` unless added. |
| `daemon_live_reload` | boolean | `false` | Watch the config and active theme and re-apply changes without restarting. |
| `daemon_min_rows` | number | `6` | Minimum rows left free below the pinned block (shared with the animated daemon). |

### Behavior details

- If `logo_animation` is configured, the logo keeps animating while content
  refreshes live; otherwise the logo is static.
- Only the modules in `daemon_live_modules` are probed on each tick; heavy work
  (packages, public IP, plugins) is never re-run.
- The PID file is `~/.config/xfetch/daemon_live.pid`, separate from the
  animated daemon's.
- Hot reload checks config and theme mtimes on a light poll; edits are picked up
  within ~100 ms. Re-applying re-runs config providers (extensions) and, when
  the animation settings changed, re-spawns the logo plugin.
- To stop the daemon use `--daemon-live-stop`; setting `daemon_live` back to
  `false` does not stop a running daemon.
- Resizes are handled like the animated daemon.

## Troubleshooting

- If the PID file is missing or stale, the stop commands report "No daemon
  running" and clean up the stale file.
- A daemon killed with `SIGKILL` cannot clean up after itself; the stop command
  (or `pkill xfetch`) clears the leftover file.
- On non-TTY output the daemon modes fall back to the static render.
- Both daemons are Linux, macOS and Windows features; Windows uses a shared
  console and named stop events.

## Related documents

- [CLI reference](cli)
- [Configuration](configuration)
- [Advanced usage](advanced-usage)
- [Customization](customization)
