#!/usr/bin/env python3
"""
GLB Model Optimizer
Reduces triangle count while preserving visual quality using trimesh simplification
"""

import trimesh
import numpy as np
import sys
import os

def simplify_mesh(input_path, output_path, target_faces=300000):
    """
    Simplify a GLB/GLTF model to reduce triangle count
    target_faces: Target number of triangles (default 300k for good web performance)
    """
    print(f"Loading model from {input_path}...")
    try:
        # Load the GLB file
        scene = trimesh.load(input_path, force='mesh')
    except Exception as e:
        print(f"Error loading model: {e}")
        return False

    # Get the merged mesh
    if isinstance(scene, trimesh.Scene):
        print("Converting scene to merged mesh...")
        mesh = scene.dump(concatenate=True)
    else:
        mesh = scene

    original_faces = len(mesh.faces)
    original_vertices = len(mesh.vertices)
    print(f"Original: {original_faces:,} triangles, {original_vertices:,} vertices")

    if original_faces <= target_faces:
        print(f"Model already under target ({target_faces:,} faces). No simplification needed.")
        # Still export to ensure consistency
        mesh.export(output_path)
        return True

    print(f"Simplifying to target: {target_faces:,} triangles...")

    try:
        # Simplify the mesh using quadric decimation
        # This preserves shape better than other methods
        simplified = mesh.simplify_quadratic_decimation(target_faces)

        new_faces = len(simplified.faces)
        new_vertices = len(simplified.vertices)
        reduction = (1 - new_faces / original_faces) * 100

        print(f"Simplified: {new_faces:,} triangles, {new_vertices:,} vertices")
        print(f"Reduction: {reduction:.1f}%")

        # Export the simplified model
        print(f"Exporting to {output_path}...")
        simplified.export(output_path)

        # Get file sizes
        original_size = os.path.getsize(input_path) / (1024 * 1024)
        new_size = os.path.getsize(output_path) / (1024 * 1024)
        size_reduction = (1 - new_size / original_size) * 100

        print(f"File size: {original_size:.1f} MB → {new_size:.1f} MB ({size_reduction:.1f}% reduction)")
        print("Done!")
        return True

    except Exception as e:
        print(f"Error during simplification: {e}")
        print("Trying alternative simplification method...")

        try:
            # Fallback to simpler method
            simplified = mesh.simplify_face_count(target_faces)
            simplified.export(output_path)
            print(f"Alternative simplification successful: {len(simplified.faces):,} triangles")
            return True
        except Exception as e2:
            print(f"Alternative method also failed: {e2}")
            return False

if __name__ == "__main__":
    input_file = "assets/models/rov.glb"
    output_file = "assets/models/rov_optimized.glb"

    # Different target options - can adjust these
    targets = {
        "high": 500000,    # 500k triangles - good quality
        "medium": 300000,  # 300k triangles - balanced
        "low": 150000,     # 150k triangles - very fast
    }

    # Use medium quality by default (good balance of quality/performance)
    target = targets["medium"]

    if len(sys.argv) > 1:
        if sys.argv[1] in targets:
            target = targets[sys.argv[1]]
        else:
            try:
                target = int(sys.argv[1])
            except:
                pass

    success = simplify_mesh(input_file, output_file, target_faces=target)

    if success:
        print("\nOptimization complete!")
        print(f"To use the optimized model, update index.html to reference:")
        print(f"  assets/models/rov_optimized.glb")
        print(f"Then compress it:")
        print(f"  gzip -k assets/models/rov_optimized.glb")
    else:
        print("\nOptimization failed.")
        sys.exit(1)
