# G&S Test App

A React + Vite app with Amplitude Browser SDK 2 and the Guides and Surveys plugin
(`@amplitude/engagement-browser`) installed, for testing guides, surveys, and the Resource Center.

## Run

```bash
npm install
npm run dev
```

On first load, enter your project API key, server zone, and an optional user ID. Settings are saved in
localStorage. To change them, use **Change API key / settings** at the bottom of the control panel. You can
also copy `.env.example` to `.env.local` and set `VITE_AMPLITUDE_API_KEY` there.

## How G&S is installed

`src/amplitude.js` adds the engagement plugin **before** `amplitude.init()`, as the docs require. Autocapture is on.
`window.amplitude` and `window.engagement` are exposed for console testing.

## Test surfaces

| Page | Path | Pin targets (element IDs) |
| --- | --- | --- |
| Home | `/` | `#card-getting-started`, `#btn-get-started`, `#btn-whats-new`, `#btn-feedback` |
| Dashboard | `/dashboard` | `#stat-0`..`#stat-3`, `#chart-area`, `#btn-export` |
| Projects | `/projects` | `#input-project-name`, `#btn-create-project`, `#project-list` |
| Settings | `/settings` | `#toggle-dark`, `#toggle-email`, `#btn-save-settings` |
| Pricing | `/pricing` | `#plan-starter`, `#btn-upgrade-growth`, ... |
| Nav | all | `#nav-home`, `#nav-dashboard`, `#nav-projects`, `#nav-settings`, `#nav-pricing` |

Buttons track events such as `Get Started Clicked`, `Project Created`, `Upgrade Clicked`, and
`Setting Changed` for "On event tracked" triggers.

**Callbacks** for the "Run callback" button action: `test_callback` (shows a toast), `go_to_pricing` (navigates).

**Router**: `setRouter` is wired to React Router, so "Use router" links navigate without a reload.

## Control panel

- Track any event with JSON properties
- `setUserId`, `identify()`, `_setUserProperties()`, `amplitude.reset()`
- `setSessionProperty()` (feature-flagged per project)
- `gs.show / reset / closeAll`, `decide()`, `setThemeMode()`
- Resource Center open / toggle / close
- **Debug status**: `_debugStatus()` + `gs.list()` + registered callbacks
