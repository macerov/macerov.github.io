# MACE ROV — Beyond the Surface

The MACE Robotics autonomous underwater vehicle showcase. The site presents the vehicle, its engineering systems, development status, and interactive 3D model.

## Final model component naming

Names below are the short public-facing labels for the final model. Counts are based on the team's visual confirmation; hidden hardware and exact CAD object names should be checked against the final assembly.

| Short name | Component | Quantity |
|---|---|---:|
| Buoy Tubes | Buoyancy tubes above the core hull | 4 |
| Core Hull | Central pressure enclosure | 1 |
| Viewport | Forward circular viewing port | 1 |
| Rear Cap | Rear hull closure | 1 |
| AUV Lights | Forward-facing lights | 2 |
| Corner Thrusters | Horizontal corner propulsion units | 4 |
| Thruster Guards | Protective corner housings | 4 |
| Lift Thrusters | Vertical propulsion units | 4 |
| Top Frame | Upper structural plate | 1 |
| Base Frame | Lower structural plate | 1 |
| Cross-Braces | Frame supports between structural plates | Several |
| Hull Clamps | Rings securing the hull to the frame | Several |
| Thruster Mounts | Brackets securing propulsion units | Several |
| Electronics Tray | Internal component mounting structure | 1 |
| Fasteners | Screws, nuts, and assembly hardware | Several |

## Updating the 3D model

The viewer downloads `assets/models/rov.glb.gz`, expands it in the browser, and parses the GLB. The mesh is simplified from 1,853,991 source triangles with a 0.15 mm surface-error limit, and includes one mirrored instance of the existing C-channel geometry to fill the missing corner, for 366,020 rendered triangles in 175 draw parts. The viewer rotates the STEP export's Z-up axes into Three.js Y-up so the vehicle sits upright. When a replacement GLB is available:

1. Keep a backup of the current model.
2. Replace `assets/models/rov.glb` with the final exported file.
3. Compress it with gzip and save it as `assets/models/rov.glb.gz`.
4. Copy the compressed file to `dist/assets/models/rov.glb.gz`.
5. Update the viewer's model statistics in `index.html` and publish the updated `dist/` files.

The source STEP file is useful for CAD editing, but the browser viewer needs a GLB. The `.gz` suffix is decoded by `app.js`; keep the filename in sync with that fetch path.

## Tech

- Three.js, vendored ES modules loaded with an import map
- Lenis for smooth scrolling
- Vanilla HTML, CSS, and JavaScript
- Google Fonts: Inter, Space Grotesk, IBM Plex Mono

## Run locally

Python 3 is required:

```powershell
python serve.py
```

Open <http://127.0.0.1:8080/>. The local server supplies the MIME types needed for ES modules, GLB, and WebP assets.

## Project files

- `index.html` — page content and sections
- `styles.css` — responsive design and visual theme
- `app.js` — Three.js scene, scroll choreography, and interactions
- `content.js` — component information and design evolution content
- `assets/models/rov.glb` — optimized GLB working copy
- `assets/models/rov.glb.gz` — compressed GLB currently used by the viewer
- `dist/` — publishable static site copy

