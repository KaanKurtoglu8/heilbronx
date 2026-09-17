# Heilbronx Map Project

## Project goal

Build a small personal interactive web map for Heilbronn, styled to resemble the map aesthetic and interaction style of GTA San Andreas.

The application is intended primarily for two users and will eventually be hosted for free using GitHub Pages.

The map must:

- use Google Maps JavaScript API
- apply the custom map style from `map_template.json`
- display only our own custom markers
- support desktop and mobile
- show the user's live location when location permission is available
- support player heading/rotation when orientation data is available
- support GTA-style map cursor behavior on desktop
- support marker hover and tap interactions
- have a fixed legend on the right
- have a fixed centered Heilbronx logo at the top
- visually distinguish active GTA-map areas from inactive surroundings
- always start focused on Heilbronn
- be architected so additional nearby towns can become active later

Keep the implementation simple.

This is a personal hobby project, not a production SaaS application.

Do not introduce React, Vue, Angular, a backend, Firebase, Supabase, databases, authentication, user accounts, or other unnecessary infrastructure.

Use vanilla JavaScript, HTML, CSS, Google Maps JavaScript API, and Vite.

---

# Current repository structure

The repository currently contains:

```text
CLAUDE.md
map_template.json
markers.json
bounds.json
.env.local
.gitignore

images/
├── heilbronx_logo.png
└── icons/
    ├── bar.png
    ├── döner.png
    ├── house1.png
    ├── house2.png
    └── player.png
```

These files already exist.

Do not rename or unnecessarily relocate the existing JSON files or image assets.

In particular:

```text
images/icons/döner.png
```

contains a Unicode filename.

This is intentional.

Do not rename it to `doner.png` unless explicitly instructed.

Use UTF-8 throughout the project.

Additional source files may be created as needed.

A reasonable final structure is:

```text
CLAUDE.md
map_template.json
markers.json
bounds.json
.env.local
.gitignore

images/
├── heilbronx_logo.png
└── icons/
    ├── bar.png
    ├── döner.png
    ├── house1.png
    ├── house2.png
    └── player.png

src/
├── main.js
├── map.js
├── markers.js
├── player.js
├── legend.js
├── activeAreas.js
├── crosshair.js
└── styles.css

index.html
package.json
vite.config.js

.github/
└── workflows/
    └── deploy.yml
```

The exact JavaScript module split may vary if a simpler organization is cleaner.

---

# Technology

Use:

```text
Vite
Vanilla JavaScript
HTML
CSS
Google Maps JavaScript API
```

Do not require a Google Cloud Map ID unless absolutely necessary.

Prefer standard Google Maps APIs plus custom DOM overlays.

Do not introduce Maps APIs that are not needed.

Do not use:

```text
Places API
Directions API
Routes API
Geocoding API
Street View API
Elevation API
```

unless explicitly requested later.

The current project only requires:

```text
Maps JavaScript API
```

Create the Google Map instance exactly once during normal page initialization.

Do not unnecessarily recreate the map when UI state changes.

---

# Google Maps API key

The API key is already stored locally in:

```text
.env.local
```

It should contain:

```text
VITE_GOOGLE_MAPS_API_KEY=<real key>
```

The old `google_maps_api_key.txt` file has been deleted.

Do not recreate it.

Read the API key in Vite using:

```js
import.meta.env.VITE_GOOGLE_MAPS_API_KEY
```

Never:

- print the key to the console
- include the key in documentation
- display it in the UI
- create a plain-text key file
- commit `.env.local`
- hardcode the key into JavaScript

The existing `.gitignore` should be inspected and should contain at minimum:

```gitignore
.env
.env.local
node_modules/
dist/
.DS_Store
```

If any of these entries are missing, add them without removing unrelated existing ignore rules.

The browser Maps key is ultimately visible in the built client application by design.

Security depends on the Google Cloud key restrictions.

The key should be restricted to:

```text
Maps JavaScript API
```

and allowed HTTP referrers such as:

```text
http://localhost:5173/*
https://<github-user>.github.io/*
```

The actual GitHub username does not need to be invented during implementation.

---

# GitHub Pages deployment

The project should be compatible with GitHub Pages.

Production must remain a static site.

Do not require a backend server.

Configure Vite so assets work correctly when deployed under a GitHub project repository path.

A GitHub Actions deployment workflow may be created.

For production builds, expect a GitHub repository secret named:

```text
GOOGLE_MAPS_API_KEY
```

The GitHub Actions workflow should expose it to Vite as:

```text
VITE_GOOGLE_MAPS_API_KEY
```

during the build only.

Do not commit production secrets.

---

# Map styling

`map_template.json` is the source of truth for the GTA-style Google Maps theme.

Load and apply it to the map.

Do not silently modify its colors or styling rules.

The current style is intended to:

- hide Google text labels
- hide Google's POI icons
- remove unwanted white POI areas
- keep roads black
- preserve the San Andreas-inspired green, gray, blue, and black palette

If Google changes appearance at extreme zoom because of Google Maps rendering limitations, do not replace the styling architecture without reporting the problem first.

---

# Overall page layout

The map is the main interface and should occupy the full browser viewport.

There should be no normal page scrolling.

Conceptually:

```text
┌──────────────────────────────────────┐
│           HEILBRONX LOGO             │
│                                      │
│                                      │
│              MAP                     │
│                                ┌────┐│
│                                │LEG ││
│                                │END ││
│                                └────┘│
│                                      │
└──────────────────────────────────────┘
```

Overlay UI consists of:

```text
top center:
Heilbronx logo

right side:
marker-type legend

desktop:
custom GTA-style crosshair

map:
static markers
player location marker
active-area borders
inactive-area blur/dim mask
```

Avoid unnecessary:

- cards
- headers
- footers
- menus
- gradients
- glassmorphism
- dashboard styling
- Material Design-style controls

The page should feel primarily like a game map.

---

# Heilbronx logo

Use:

```text
images/heilbronx_logo.png
```

The logo must always be:

- fixed at the top
- horizontally centered
- above the map
- above the inactive-area blur
- non-interactive
- responsive
- visible on desktop and mobile

Recommended behavior:

```css
position: fixed;
top: 10px;
left: 50%;
transform: translateX(-50%);
pointer-events: none;
```

Use an appropriate high `z-index`.

The logo must never block map interaction.

Use a responsive width.

Do not distort the logo aspect ratio.

---

# Bounds configuration

`bounds.json` should ultimately contain three independent concepts:

```text
activeAreas
initialBounds
cameraBounds
```

Each serves a different purpose.

They must not be conflated.

---

# Current Heilbronn bounds

The original Heilbronn GTA map bounds are:

```json
{
  "north": 49.167233,
  "south": 49.11925,
  "east": 9.243046,
  "west": 9.19794
}
```

The startup bounds are:

```json
{
  "north": 49.171222,
  "south": 49.11469,
  "east": 9.258221,
  "west": 9.194424
}
```

The allowed camera exploration bounds are:

```json
{
  "north": 49.227752,
  "south": 49.058076,
  "east": 9.322658,
  "west": 9.111153
}
```

Preserve these exact values.

---

# Required bounds.json structure

If `bounds.json` still uses:

```text
playBounds
initialBounds
cameraBounds
```

migrate only the `playBounds` portion into `activeAreas`.

The resulting structure should be:

```json
{
  "activeAreas": [
    {
      "name": "Heilbronn",
      "enabled": true,
      "bounds": {
        "north": 49.167233,
        "south": 49.11925,
        "east": 9.243046,
        "west": 9.19794
      }
    }
  ],

  "initialBounds": {
    "north": 49.171222,
    "south": 49.11469,
    "east": 9.258221,
    "west": 9.194424
  },

  "cameraBounds": {
    "north": 49.227752,
    "south": 49.058076,
    "east": 9.322658,
    "west": 9.111153
  }
}
```

Do not change any coordinates.

---

# activeAreas

`activeAreas` defines which geographic areas belong to the active GTA map.

An active area is:

```text
sharp
fully colored
not blurred
allowed to display normal static custom markers
```

Everything inside `cameraBounds` but outside every enabled active area should appear:

```text
blurred
darker
less saturated
```

The current active area is Heilbronn.

Future nearby towns can be added like:

```json
{
  "name": "Future Town",
  "enabled": true,
  "bounds": {
    "north": 0,
    "south": 0,
    "east": 0,
    "west": 0
  }
}
```

Do not invent future town coordinates.

The `enabled` property allows an area's coordinates to remain saved while temporarily inactive.

An area with:

```json
"enabled": false
```

should behave as inactive blurred territory.

---

# Multiple active areas

The application must support multiple rectangular active areas from the beginning.

Future example:

```text
CAMERA BOUNDS

blurred surroundings

┌──────────────┐
│  Heilbronn   │
│    sharp     │
└──────────────┘

blurred countryside

┌──────────────┐
│ Future Town  │
│    sharp     │
└──────────────┘

blurred surroundings
```

Do not implement the blur logic in a way that permanently assumes only one active rectangle exists.

The countryside between active towns may remain blurred.

---

# initialBounds

`initialBounds` controls only the camera shown when the website first loads.

It must always stay centered around Heilbronn unless manually edited later.

On startup:

```text
load map
→ apply camera restriction
→ fit map to initialBounds
```

Use:

```js
map.fitBounds(...)
```

or the equivalent.

The initial view must not be calculated from:

```text
activeAreas
cameraBounds
player position
all marker positions
```

Adding another active town later must not cause the website to zoom out to include it.

`initialBounds` is intentionally independent.

Use minimal or zero automatic padding so the user can later manually fine-tune the `initialBounds` coordinates and get predictable results.

---

# Initial view and responsive screens

The starting map view should adapt naturally to the device because `fitBounds(initialBounds)` chooses an appropriate zoom for the available map dimensions.

Desktop and mobile may therefore receive slightly different numeric zoom values while showing the same geographic startup region.

If the browser is resized before the user has interacted with the map, refitting `initialBounds` is acceptable.

Once the user has manually panned or zoomed, do not unexpectedly reset their camera because of a resize.

---

# cameraBounds

`cameraBounds` controls only the maximum geographic region the camera may explore.

It must not determine:

- which areas are sharp
- which areas are blurred
- the initial camera
- marker visibility
- player visibility

Use Google Maps camera restriction functionality.

Prefer strict bounds if practical.

The user should be able to:

```text
pan
zoom
explore
```

inside these coordinates:

```json
{
  "north": 49.227752,
  "south": 49.058076,
  "east": 9.322658,
  "west": 9.111153
}
```

but not travel significantly farther.

---

# Active area visual treatment

Inside an enabled active area:

```text
normal map
sharp
normal GTA colors
normal brightness
normal saturation
```

Outside all enabled active areas but still inside `cameraBounds`:

```text
slight blur
reduced saturation
reduced brightness
subtle dark overlay
```

Target styling:

```css
backdrop-filter: blur(3px) saturate(60%) brightness(70%);
-webkit-backdrop-filter: blur(3px) saturate(60%) brightness(70%);
background: rgba(0, 0, 0, 0.18);
```

Keep these values easy to edit in CSS variables.

The inactive-area visual overlay must always use:

```css
pointer-events: none;
```

so map interaction still works.

---

# Active-area border

Each enabled active area should have a subtle black geographic border.

The border should:

- stay geographically aligned while zooming and panning
- not block pointer interaction
- be visually simple
- fit the GTA map aesthetic

Use a Google Maps rectangle or another geographic overlay.

Do not bake the border into a static image.

---

# Blur mask implementation

The blur/dim mask must work with multiple active rectangles.

One acceptable implementation strategy:

1. Project all enabled active-area bounds into map container pixel coordinates.
2. Clamp the projected rectangles to the visible map viewport.
3. Divide the map viewport using all rectangle edges.
4. Determine which resulting cells are outside every active rectangle.
5. Place inactive blur panels only over those cells.
6. Recalculate when the map:
   - pans
   - zooms
   - resizes

The exact algorithm may differ if a cleaner and reliable solution exists.

Do not implement an inactive overlay that blocks:

```text
dragging
zooming
marker clicks
touch gestures
```

---

# Marker data

`markers.json` is the source of truth for static custom map locations.

Do not hardcode normal locations in JavaScript.

Inspect the existing file before implementation.

Do not overwrite existing:

```text
name
coordinates
type
```

values.

Expected marker format:

```json
[
  {
    "name": "Example",
    "latitude": 49.123,
    "longitude": 9.234,
    "type": "house1"
  }
]
```

Required properties:

```text
name
latitude
longitude
type
```

Optional future properties may include:

```text
description
visible
id
```

Do not require these optional fields.

---

# Marker type and icon mapping

`type` is both:

```text
marker category
icon identifier
```

Do not create redundant fields such as:

```text
category
icon
```

unless explicitly requested later.

The icon path must be derived automatically:

```text
images/icons/<type>.png
```

Current supported icon files include:

```text
type: "bar"
→ images/icons/bar.png

type: "döner"
→ images/icons/döner.png

type: "house1"
→ images/icons/house1.png

type: "house2"
→ images/icons/house2.png
```

`player.png` is reserved for the live user location and is not a normal marker type.

---

# Unicode marker types

Unicode marker types and filenames must work.

In particular:

```json
"type": "döner"
```

must correctly load:

```text
images/icons/döner.png
```

Do not transliterate the type.

Do not rename the asset.

Use UTF-8.

Use safe DOM APIs and normal browser URL handling.

---

# Marker icons and sizing

Source PNGs may have different aspect ratios.

Some may be square.

Some may be tall and narrow.

Some may be wide.

Do not stretch them.

Render marker images inside a consistent square CSS box using:

```css
object-fit: contain;
```

For example:

```css
.map-marker img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}
```

The exact size should be controlled by CSS variables.

Do not assume all PNG source dimensions are identical.

Icons should visually retain their original proportions.

---

# Marker visibility

Static markers should render only when:

- the marker is valid
- it is not explicitly marked `"visible": false`
- its latitude/longitude lies within at least one enabled active area

This allows marker entries for future towns to exist before those towns are activated.

If the town later becomes enabled, its valid markers should appear automatically.

---

# Marker rendering technology

Normal markers need custom DOM behavior.

Prefer a custom `google.maps.OverlayView` implementation because it:

- allows arbitrary HTML/CSS
- allows labels above icons
- allows hover scaling
- allows mobile selected states
- avoids requiring a Google Cloud Map ID
- allows accurate geographic positioning

Do not require Advanced Markers if they force unnecessary Map ID configuration.

Markers must remain correctly anchored while:

```text
panning
zooming
hover scaling
mobile selection scaling
```

The geographic anchor should remain at the bottom center of the marker.

Marker enlargement must grow mostly upward/outward instead of making the marker look like it moved geographically.

---

# Desktop marker interaction

Desktop behavior:

```text
normal:
icon normal size
marker name hidden
legend row normal

hover:
icon enlarges
marker name appears above icon
corresponding legend row highlights

mouse leaves:
marker returns to normal
name disappears
legend highlight clears
```

Recommended active scale:

```text
1.3 to 1.35
```

Use a short smooth transition.

The marker label comes directly from:

```json
"name"
```

in `markers.json`.

The marker label should appear immediately above the icon.

Label style:

```text
white
bold
black outline / black text shadow
no modern rounded speech bubble
```

The label itself should not intercept pointer events.

---

# Mobile marker interaction

Touch devices do not have hover.

Behavior:

```text
tap marker:
select marker
enlarge marker
show name
highlight corresponding legend row

tap another marker:
deselect old marker
select new marker

tap empty map:
clear selection
hide marker name
restore marker size
clear legend highlight
```

Only one static marker may be selected at a time.

Marker taps must not propagate and immediately clear themselves through the map click listener.

---

# Desktop crosshair

Desktop must use a custom long GTA-style crosshair instead of the ordinary browser mouse cursor over the map.

On devices with:

```css
@media (hover: hover) and (pointer: fine)
```

hide the native cursor over the map.

Render a custom crosshair like:

```text
          │
          │
          │
──────────┼──────────
          │
          │
          │
```

Requirements:

- long thin horizontal and vertical lines
- centered exactly on pointer coordinates
- visually above the map
- visually above normal markers if appropriate
- never intercept pointer events
- hidden when pointer leaves the interactive map region
- disabled on touch-only devices

Prefer an HTML/CSS crosshair overlay rather than a browser cursor image so its dimensions can be controlled freely.

Keep settings easy to adjust, for example:

```css
--crosshair-size
--crosshair-thickness
--crosshair-color
```

Use a simple GTA-style appearance.

---

# Hovered marker behavior and crosshair

Hovering over a marker must not switch back to a standard browser hand cursor.

The custom crosshair should remain visually consistent.

The marker itself provides hover feedback by:

```text
enlarging
showing its name
highlighting its legend category
```

---

# Legend

A thin vertical marker legend on the right side of the screen is mandatory.

It must remain visible on both desktop and mobile.

Example:

```text
┌──────────────────────┐
│ House 1      [icon]  │
├──────────────────────┤
│ House 2      [icon]  │
├──────────────────────┤
│ Bar          [icon]  │
├──────────────────────┤
│ Döner        [icon]  │
└──────────────────────┘
```

Normal row:

```text
black background
white text
icon on right
```

Highlighted row:

```text
white background
black text
icon remains visible
```

Do not use:

```text
blue selection colors
large shadows
rounded modern UI cards
gradients
```

Keep the legend narrow.

Use hard edges or minimal border radius.

---

# Legend generation

Do not manually duplicate marker categories in HTML.

Generate legend entries dynamically from the marker types that are currently eligible to render.

Deduplicate by `type`.

Order legend rows using the first appearance of each unique type in `markers.json`.

This means the user may control legend ordering simply by marker ordering.

Type display labels should be derived automatically.

Examples:

```text
house1
→ House 1

house2
→ House 2

bar
→ Bar

döner
→ Döner

supermarket
→ Supermarket

part_time_job
→ Part Time Job
```

Do not transliterate Unicode text.

Legend icons use:

```text
images/icons/<type>.png
```

The player icon must not appear in the legend.

---

# Legend highlighting

When a desktop marker is hovered:

```text
marker type "bar"
→ Bar legend row becomes white
→ Bar legend text becomes black
```

When hover ends:

```text
→ Bar row returns to black with white text
```

When a mobile marker is selected:

```text
→ its type remains highlighted
```

When mobile selection clears:

```text
→ all legend rows return to normal
```

If multiple markers share the same `type`, all correspond to the same legend row.

The legend is informational only for now.

Do not make legend rows clickable unless explicitly requested.

---

# Player location

The player's live position is dynamic.

It must not be stored in `markers.json`.

Use:

```js
navigator.geolocation.watchPosition(...)
```

Behavior:

```text
location permission allowed
→ show player marker
→ continuously update player position

location denied
→ no player marker

location unavailable/error
→ no player marker
```

Do not use a fake fallback location.

Do not use Heilbronn city center as a fake player position.

Recommended options:

```js
{
  enableHighAccuracy: true,
  maximumAge: 5000,
  timeout: 10000
}
```

---

# Player outside active area

The live player marker may remain visible outside an enabled active area.

This is intentional.

For example:

```text
player inside Heilbronn
→ player visible over sharp map

player leaves Heilbronn but remains within camera bounds
→ player still visible
→ surrounding map remains blurred/dimmed
```

Do not automatically hide the player simply because they are outside an active town.

---

# Player icon

Use:

```text
images/icons/player.png
```

The player asset already exists.

Do not generate another player icon.

Do not use a normal marker icon as fallback unless the real player asset fails to load.

Render the player using a custom DOM overlay or similar solution that supports rotation.

Player marker styling must be visually distinct from static POI markers.

The player is not part of the legend.

---

# Player orientation and heading

When possible, rotate `player.png` toward the direction the device is facing.

Heading priority:

```text
1. device compass/orientation heading
2. GPS movement heading
3. no rotation
```

For iPhone/WebKit:

```js
event.webkitCompassHeading
```

is useful when available.

For standards-based orientation APIs, use an appropriate compass heading calculation when absolute orientation data is available.

If compass information is unavailable, use:

```js
position.coords.heading
```

when non-null and usable.

Remember:

```text
device orientation heading
= direction the phone faces

GPS heading
= direction the user is moving
```

They are different.

Compass heading should take priority.

---

# Desktop player behavior

Desktop browsers may have location but no useful compass.

That is expected.

Valid desktop behavior:

```text
location available
heading unavailable
→ player marker visible
→ marker remains at default rotation
```

Do not hide the player because heading data is missing.

---

# iOS compass permission

Some iPhones require:

```js
DeviceOrientationEvent.requestPermission()
```

and the browser may only allow this after a user gesture.

Do not make the overall player system depend on compass permission.

If orientation permission is required, show a small unobtrusive control such as:

```text
Enable compass
```

only when necessary.

Location must still work if:

```text
compass denied
compass unsupported
compass permission ignored
```

Once the compass request is resolved for the session, remove or hide the permission control.

---

# Smooth player rotation

Avoid obvious rotation jitter.

Use either:

- short CSS transform transitions
- lightweight angular interpolation

Take care around the 0/360 boundary.

Example:

```text
359°
→ 1°
```

should rotate by approximately 2 degrees, not 358 degrees.

Do not overengineer if sensor data is already smooth enough.

---

# Player marker scaling

The player marker should not use the same hover selection behavior as static markers.

The user does not hover/select their own player icon to show a type legend.

It may have its own CSS size setting.

---

# Map click behavior

The map must distinguish between:

```text
marker click/tap
empty map click/tap
```

Desktop:

```text
hover handles marker emphasis
```

Mobile:

```text
tap marker
→ select marker

tap empty map
→ clear selected marker
```

Clicking an empty map area must never create a marker automatically.

There is currently no editing/add-marker mode.

---

# Google map controls

Disable unnecessary built-in UI.

Prefer disabling:

```text
map type control
Street View control
fullscreen control
unnecessary default controls
```

Preserve normal navigation:

```text
desktop drag
mouse wheel zoom
touch drag
pinch zoom
keyboard navigation where practical
```

The custom overlays must not interfere with navigation.

---

# Responsive behavior

Support:

```text
desktop
laptop
iPhone Safari
modern Android/Chrome touch browser where practical
```

Desktop:

```text
custom long crosshair
marker hover behavior
right-side legend
player if location available
```

Mobile:

```text
no fake mouse cursor
tap-to-select markers
right-side compact legend
GPS player
compass rotation when available
```

Reduce logo, legend, icon, and label sizes as appropriate on narrow screens.

Do not remove the legend on mobile.

---

# Static marker icon dimensions

Source PNG files may have different natural dimensions and artwork proportions.

Do not require all source images to have identical pixel dimensions.

Do not distort them into squares.

Display them in a consistent square CSS bounding box:

```css
width: 40px;
height: 40px;
object-fit: contain;
```

This keeps tall or narrow artwork proportional.

If a particular icon later looks visually too small because of excessive transparent padding, allow a future per-type scale override, but do not introduce per-icon exceptions before they are needed.

---

# Styling philosophy

Visual direction:

```text
GTA San Andreas-inspired
black and white interface elements
hard edges
minimal UI
game map feeling
```

Prefer:

```text
black
white
short transitions
clear labels
thin borders
minimal decoration
```

Avoid:

```text
glassmorphism
large shadows
modern SaaS cards
Material Design blue
rounded dashboard components
complex animations
gradient-heavy UI
```

---

# Data-driven design

Normal project changes should primarily happen through:

```text
map_template.json
markers.json
bounds.json
images/icons/
```

Adding a static location should usually require:

1. adding an entry to `markers.json`
2. making sure its icon exists in `images/icons/`

Example:

```json
{
  "name": "My Bar",
  "latitude": 49.123,
  "longitude": 9.234,
  "type": "bar"
}
```

The app should automatically:

```text
load bar.png
render the marker
add Bar to the legend if necessary
display My Bar on hover/tap
highlight Bar in the legend
```

No JavaScript modification should be necessary.

---

# Adding future towns

Adding another active town should normally require:

1. add another object to `activeAreas`
2. enter its real bounds
3. set `"enabled": true`
4. optionally add markers inside it

The app should automatically make that rectangle sharp and active.

Do not change Heilbronn's `initialBounds`.

The website must always start focused on Heilbronn until the user manually changes `initialBounds`.

---

# Existing assets must be preserved

Do not overwrite or recreate:

```text
images/heilbronx_logo.png
images/icons/bar.png
images/icons/döner.png
images/icons/house1.png
images/icons/house2.png
images/icons/player.png
```

unless explicitly instructed.

Do not modify their visual contents.

Use the existing files.

---

# Error handling

The application should fail gracefully.

Missing normal marker icon:

```text
log a clear warning
do not crash the map
use a simple neutral fallback if needed
```

Do not silently substitute another category's icon.

Malformed marker entry:

```text
skip invalid marker
log a concise warning
continue rendering valid markers
```

Location permission denied:

```text
no player
no blocking alert
```

Compass denied:

```text
player location still works
player remains unrotated or uses GPS heading
```

Google Maps load failure:

```text
show a visible simple map-loading error
```

Do not include API key contents in error messages.

---

# Performance

This project will have a relatively small number of markers and active areas.

Favor clarity and reliability.

Still:

- create Google Map only once
- create static markers once when appropriate
- do not recreate markers continuously during map movement
- recalculate blur geometry efficiently
- use `requestAnimationFrame` where useful
- avoid triggering expensive layout work on every raw pointer event if unnecessary

The custom crosshair may update through `requestAnimationFrame`.

---

# API usage

Google Maps usage is counted when a new map is initialized.

Avoid repeatedly recreating:

```js
new google.maps.Map(...)
```

during normal UI interactions.

These should use the existing map:

```text
pan
zoom
marker hover
marker selection
legend highlighting
player position updates
player heading updates
crosshair movement
```

Do not add additional paid Google APIs without explicit instruction.

---

# Local development

The project must run locally using:

```bash
npm install
npm run dev
```

Expected development origin will normally be:

```text
http://localhost:5173
```

Vite should use `.env.local` automatically.

Do not require the user to deploy to GitHub after every change.

Use normal local development.

Hot reload is welcome where practical.

---

# Production build

Support:

```bash
npm run build
```

Before considering implementation complete:

```bash
npm run build
```

must succeed.

Production output should be suitable for static GitHub Pages deployment.

---

# Git safety

`.env.local` must never be committed.

Inspect `.gitignore`.

If necessary, ensure it contains:

```gitignore
.env
.env.local
node_modules/
dist/
.DS_Store
```

Do not run commands that expose secret values.

Do not print environment variables.

Do not display the API key in implementation summaries.

---

# Acceptance criteria for first complete version

The first implementation is complete when:

1. The page opens as a full-viewport Google map.
2. `map_template.json` is applied.
3. Google's unwanted labels/icons remain hidden according to the style.
4. Startup view is controlled only by `initialBounds`.
5. Heilbronn remains the startup area.
6. `cameraBounds` restricts exploration.
7. `cameraBounds` does not control startup zoom.
8. `cameraBounds` does not control blur.
9. Heilbronn is an enabled entry in `activeAreas`.
10. Enabled active areas are sharp.
11. Inactive territory is blurred/dimmed/desaturated.
12. The blur system supports multiple future active areas.
13. Each enabled active area has a subtle black boundary.
14. Existing `markers.json` data is preserved.
15. Existing valid markers display.
16. Static marker icons are derived from their `type`.
17. Unicode type `döner` can correctly load `döner.png`.
18. Different icon aspect ratios are preserved.
19. Desktop hover enlarges markers.
20. Desktop hover displays the marker's `name`.
21. Desktop hover highlights the matching legend row.
22. Mouse leave clears that emphasis.
23. Mobile tap selects a marker.
24. Selected mobile marker enlarges.
25. Selected mobile marker displays its name.
26. Selected mobile marker highlights its legend category.
27. Only one marker may be selected at once.
28. Tapping empty map space clears the selection.
29. The legend is vertically positioned on the right.
30. Legend rows default to black with white text.
31. Legend icons appear on the right side.
32. Active legend row becomes white with black text.
33. Legend entries are generated automatically from visible marker types.
34. `images/heilbronx_logo.png` is fixed at the top center.
35. The logo does not block interaction.
36. Desktop uses the long custom GTA-style crosshair.
37. Touch-only devices do not show the crosshair.
38. `player.png` is used for live user location.
39. Location allowed shows the player.
40. Location denied shows no player.
41. Player position continuously updates.
42. Player may remain visible outside active areas.
43. Player rotates using compass heading when available.
44. GPS movement heading is the fallback.
45. No heading still produces a usable player marker.
46. iOS compass permission is handled gracefully.
47. Player is not included in the legend.
48. Existing icon files are preserved.
49. `.env.local` remains ignored by Git.
50. No plain-text API key file is recreated.
51. `npm run dev` works.
52. `npm run build` succeeds.
53. Production architecture is compatible with GitHub Pages.
54. No backend or unnecessary framework is introduced.

---

# Implementation discipline

Before changing anything:

1. Read this entire `CLAUDE.md`.
2. Inspect `map_template.json`.
3. Inspect `markers.json`.
4. Inspect `bounds.json`.
5. Inspect `.gitignore`.
6. Inspect the existing image assets.
7. Preserve all user-provided coordinates.
8. Preserve all existing marker data.
9. Preserve all existing image assets.
10. Do not invent geographic coordinates.
11. Do not modify GTA map colors without instruction.
12. Do not replace Google Maps with another provider.
13. Do not recreate the deleted API key text file.
14. Do not ask questions whose answers are already provided here.

When multiple technical solutions exist, prefer the simplest reliable implementation that preserves the behavior specified in this document.

Keep the resulting code understandable and easy for the user to modify later.