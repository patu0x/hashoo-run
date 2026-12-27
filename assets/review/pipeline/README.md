# Optional reproducibility scripts
Run from project root with Node 24 and ImageMagick 7 in PATH. These standalone review scripts are not part of the game or npm scripts. The included PNGs are already rendered; don't rerun assembly unless regenerating assets intentionally.
- node assets/review/pipeline/paint.mjs (raster authored decals/UI/VFX/terrain)
- node assets/review/pipeline/assemble.mjs (source extraction and normalization)
- node assets/review/pipeline/qa.mjs (pixel report)
