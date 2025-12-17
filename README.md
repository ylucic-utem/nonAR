# AR Viewer Web Application

A web application that allows clients to view 3D models in augmented reality on their iPhone without requiring printed markers.

## 📱 Features

- **3D Model Preview**: Interactive 3D model viewing with rotation, zoom, and pan controls
- **AR Quick Look**: Native iOS AR experience via Apple's Quick Look
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Premium UI**: Modern glassmorphism design with smooth animations

## 🚀 Quick Start

### Local Development

1. **Start a local server** (required for model-viewer):
   ```bash
   python -m http.server 8000
   ```

2. **Open in browser**:
   ```
   http://localhost:8000
   ```

### Testing AR on iPhone

AR requires HTTPS. Use one of these methods:

**Option A: Deploy to Render.com**
- Push to GitHub
- Connect to Render.com
- Test via the HTTPS URL

**Option B: Use ngrok**
```bash
ngrok http 8000
```

## 📁 Project Structure

```
webappAR/
├── index.html          # Main viewer page
├── css/
│   ├── main.css        # Global styles & design system
│   └── viewer.css      # Model viewer styles
├── js/
│   ├── viewer.js       # Main application logic
│   ├── ar-handler.js   # AR-specific functionality
│   └── utils.js        # Helper functions
├── models/
│   ├── glb/            # GLB/GLTF files (web preview)
│   └── usdz/           # USDZ files (iOS AR)
├── assets/
│   ├── icons/          # UI icons
│   └── images/         # Backgrounds, logos
└── render.yaml         # Render.com configuration
```

## 🎨 Adding Your 3D Models

1. **Export from Rhino/Blender as GLB**
   - Place in `models/glb/` folder
   
2. **Convert to USDZ** (for iOS AR)
   - Use [Reality Converter](https://developer.apple.com/augmented-reality/tools/)
   - Place in `models/usdz/` folder

3. **Update index.html**:
   ```html
   <model-viewer
       src="models/glb/your-model.glb"
       ios-src="models/usdz/your-model.usdz"
       ...
   >
   ```

## 📏 Model Scale Guidelines

For desktop-sized objects, use meters in your 3D software:
- Width: 1.2m (120cm)
- Depth: 0.6m (60cm)  
- Height: 0.75m (75cm)

## 🔧 Configuration

Edit the model-viewer attributes in `index.html`:

| Attribute | Description |
|-----------|-------------|
| `src` | Path to GLB file |
| `ios-src` | Path to USDZ file |
| `ar-scale` | `fixed` or `auto` |
| `auto-rotate` | Enable rotation |
| `shadow-intensity` | Shadow strength (0-2) |

## 📦 Deployment to Render.com

1. Push code to GitHub
2. Connect repo to Render.com
3. Select "Static Site"
4. Build Command: (leave empty)
5. Publish Directory: `.`

The `render.yaml` file handles MIME types for USDZ files.

## 📱 Device Requirements

- **iPhone**: iPhone 6S+ with iOS 12+
- **iPad**: iPad Pro, iPad Air, iPad mini (2019+)
- **Browser**: Safari (required for AR Quick Look)

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| AR button doesn't appear | Use Safari on iOS, check HTTPS |
| Model too big/small in AR | Re-export with correct scale (meters) |
| Missing textures | Embed textures in GLB export |
| Black materials | Re-apply materials before export |

## 📚 Resources

- [model-viewer Documentation](https://modelviewer.dev/)
- [AR Quick Look Guide](https://developer.apple.com/augmented-reality/quick-look/)
- [USDZ Tools](https://developer.apple.com/augmented-reality/tools/)

## 📄 License

© 2025 AR Viewer
