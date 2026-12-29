# GLB Model Optimization Guide

## Current Problem
Your GLB model has **1,854,019 triangles** (nearly 2 million)
- This causes severe lag in browsers
- Target for smooth web rendering: **100,000 - 300,000 triangles**

## Solution Options

### Option 1: Online Tool (Easiest)
Use **gltf.report** - a free online optimizer:
1. Go to: https://gltf.report/dragger/
2. Drag your `assets/models/rov.glb` file
3. Check these options:
   - ✅ Compress textures
   - ✅ Simplify geometry (set to 0.5 or 0.3)
   - ✅ Merge duplicates
   - ✅ Remove unused materials
4. Download the optimized file
5. Replace your original GLB
6. Compress it: `gzip -k assets/models/rov.glb`

### Option 2: Blender (Best Control)
If you have Blender installed:
1. Open `rov.glb` in Blender
2. Go to Object Mode
3. Select all meshes
4. Add "Decimate" modifier to each
5. Set Ratio to 0.2 (keeps 20% of triangles)
6. Apply modifier
7. Export as GLB (File > Export > glTF 2.0)
8. Enable compression in export options

### Option 3: gltf-transform CLI (Requires Node.js)
If you have Node.js installed:
```bash
npm install -g @gltf-transform/cli
gltf-transform compress assets/models/rov.glb assets/models/rov_optimized.glb \
  --texture-compress webp \
  --mesh-quantization \
  --draco-compression
```

### Option 4: Simplify in Original CAD Software
If you have access to the CAD software (Fusion 360, SolidWorks, etc.):
1. Reduce mesh resolution on export
2. Use larger tessellation values
3. Export at "Medium" or "Low" quality
4. Simplify curved surfaces (cylinders, tubes)

## Expected Results
- **Original**: 1,854,019 triangles (~24 MB)
- **Optimized**: 150,000 - 300,000 triangles (~5-10 MB)
- **Performance**: Should run at 60fps smoothly

## After Optimization
1. Replace `assets/models/rov.glb` with optimized version
2. Compress: `gzip -k assets/models/rov.glb`
3. Copy to dist: `cp assets/models/rov.glb.gz dist/assets/models/rov.glb.gz`
4. Update triangle count in `index.html` line 659
