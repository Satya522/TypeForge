# Archived Terminal Login Features & Commands

These commands, easter eggs, and gamification blocks were removed from `/login` & `/register` ([TerminalAuth.tsx](file:///c:/Users/18112/Desktop/TypeForge/src/components/TerminalAuth.tsx)) to keep authentication fast, clean, and distraction-free. You can reuse any of them later in a dedicated Playground, CLI Easter-Egg modal, or Onboarding module.

---

## 1. Removed Core / Utility Commands

- **`mission`** — 4-step starter quest tracker (`Wake console` → `Choose identity` → `Capture baseline` → `Enter dashboard`) with completion percentage (`missionPercent`).
- **`retry` / `try again`** — Alias to restart the 1-line `speed` typing test.
- **`palette` / `cmd`** — Printed keyboard shortcuts (`Tab` autocomplete, `Up/Down` history) and command summary.
- **`osprobe` / `probe os`** — Diagnostic breakdown printing `Browser hint`, `Network hint` (`/api/system/os`), `Browser app`, `Engine`, and selected OS logo.
- **`reboot` / `restart`** — Cleared terminal output and replayed `BOOT_LINES`.

---

## 2. Onboarding Mission & Achievement Toast System

### `MISSION_STEPS`
1. `command` — **Wake console**: Run any command
2. `identity` — **Choose identity**: Pick login, signup, or OAuth
3. `baseline` — **Capture baseline**: Run `speed` for a quick baseline
4. `dashboard` — **Enter dashboard**: Type `go` after success

### `ACHIEVEMENTS` (and `[UNLOCK]` banner + floating toast)
- `first_command` — **Console awake**: First terminal command executed.
- `oauth_launch` — **OAuth bridge**: Provider handoff started.
- `speed_runner` — **Baseline captured**: Baseline typing test completed.
- `terminal_auth` — **Access granted**: Signed in through the terminal.
- `clean_auth` — **Clean entry**: No backspace auth run (100% accuracy).
- `theme_switch` — **Theme tuned**: Terminal palette customized.
- `tone_shaper` — **Sound shaped**: Audio profile customized.

---

## 3. System & Network Easter Eggs Removed from Login

| Command | Original Behavior |
|---|---|
| `top` / `htop` | Printed simulated process list (`typing-engine`, `ui-thread`, `system-idle`). |
| `nmap [host]` | Printed simulated port scan (`22/tcp ssh`, `80/tcp http`, `443/tcp https`, `3000/tcp react-dev`). |
| `netstat` | Printed simulated TCP/UDP socket table. |
| `ping` | Simulated `127.0.0.1: time<1ms TTL=64` ping output. |
| `traceroute [host]` | Simulated 4-hop network trace to `typeforge.dev`. |
| `curl [file]` / `wget [file]` | Simulated progress-bar payload download. |
| `uptime` | Printed `13:37:00 up 1337 days, 4:20...`. |
| `ls` / `dir` | Printed mock filesystem (`core/`, `auth/`, `secret/`, `readme.md`). |
| `cd [dir]` | Printed `[RESTRICTED] Directory navigation is locked during auth sequence.`. |
| `cat readme.md` | Printed `# TypeForge v1.0` welcome lines (`Permission denied` for other files). |
| `ipconfig` / `ifconfig` | Printed mock `eth0` interface (`192.168.13.37`). |
| `whoami` | Printed `"You are one clean session away from a sharper typing baseline."`. |
| `coffee` / `brew` | Printed ASCII coffee cup + caffeine simulation message. |
| `hack` | Printed randomized binary dumps followed by `"CRITICAL ALERT: SYSTEM BREACH DETECTED... ACCESS DENIED"`. |
| `matrix` | Switched theme to `matrix` and streamed 5 rows of `01TYPEFORGE` characters. |
| `vim` | Printed `"Insert mode already enabled. Escape is optional here."`. |
| `exit` | Printed `"Terminal session preserved. Type clear if you want a fresh screen."`. |
| `rm -rf` | Printed `"Protected route. No project files were touched."`. |
| `sudo ...` | Printed sudoers error or developer energy joke. |

---

## 4. `AUTOCOMPLETE` Entries Removed for Decluttered Commands

- `ha` / `hac` → `hack`
- `m` / `mi` / `mis` → `mission`
- `o` / `os` / `osp` / `ospr` / `ospro` / `osprob` → `osprobe`
- `p` / `pa` / `pal` → `palette`
- `su` / `sud` / `sudo` → `sudo login`
- `w` / `wh` / `who` → `whoami`
