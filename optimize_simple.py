#!/usr/bin/env python3
"""
Simple GLB optimization - just re-export with compression
"""

import trimesh
import sys
import os

def optimize_glb(input_path, output_path):
    """Optimize GLB by re-exporting with better compression"""
    print(f"Loading model from {input_path}...")

    try:
        # Load the GLB file
        scene = trimesh.load(input_path, force='mesh')

        # Get the merged mesh
        if isinstance(scene, trimesh.Scene):
            print("Converting scene to merged mesh...")
            mesh = scene.dump(concatenate=True)
        else:
            mesh = scene

        original_faces = len(mesh.faces)
        original_vertices = len(mesh.vertices)
        print(f"Stats: {original_faces:,} triangles, {original_vertices:,} vertices")

        # Export with default compression
        print(f"Exporting optimized version to {output_path}...")
        mesh.export(output_path)

        # Get file sizes
        original_size = os.path.getsize(input_path) / (1024 * 1024)
        new_size = os.path.getsize(output_path) / (1024 * 1024)
        size_reduction = (1 - new_size / original_size) * 100

        print(f"File size: {original_size:.1f} MB → {new_size:.1f} MB ({size_reduction:.1f}% reduction)")
        print("Done!")
        return True

    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    input_file = "assets/models/rov.glb"
    output_file = "assets/models/rov.glb"

    # Just re-export the current file to clean it up
    # First backup
    import shutil
    if os.path.exists(input_file):
        backup = input_file + ".backup"
        print(f"Creating backup: {backup}")
        shutil.copy2(input_file, backup)

    # Re-export
    optimize_glb(backup, input_file)
