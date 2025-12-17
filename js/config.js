/**
 * AR Viewer Configuration
 * ========================
 * Edit the paths below to change which 3D model is displayed.
 * Just update the paths and refresh the browser - no need to edit HTML!
 */

const CONFIG = {
    // ===== MODEL PATHS =====
    // GLB file for web preview (required)
    glbPath: "3d/LEON8.glb",

    // USDZ file for iOS AR Quick Look (optional - leave empty string "" if not available)
    usdzPath: "3d/LEON88.usdz",

    // ===== AR SETTINGS =====
    // "auto" = iOS scales model automatically, "fixed" = uses model's actual size
    arScale: "auto",

    // AR modes: "quick-look" (iOS), "webxr" (experimental), "scene-viewer" (Android)
    arModes: "quick-look webxr scene-viewer",

    // ===== VIEWER SETTINGS =====
    // Auto-rotate the model
    autoRotate: true,

    // Rotation speed (degrees per second)
    rotationSpeed: "30deg",

    // Shadow intensity (0 to 2)
    shadowIntensity: 1,

    // Environment lighting: "neutral", "legacy", or a path to an HDR image
    environmentImage: "neutral",

    // Camera exposure (0.5 to 2)
    exposure: 1
};
