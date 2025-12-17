/**
 * AR Viewer - Main Application Logic
 * Handles model viewer controls, loading states, and user interactions
 */

class ARViewer {
    constructor() {
        this.modelViewer = null;
        this.loadingOverlay = null;
        this.progressBar = null;
        this.isAutoRotating = true;
        this.isFullscreen = false;

        this.init();
    }

    init() {
        // Wait for DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        this.cacheElements();
        this.applyConfig();
        this.setupModelViewerEvents();
        this.setupControlButtons();
        this.setupKeyboardShortcuts();

        console.log('[Viewer] Initialized successfully');
        console.log('[Viewer] Model:', CONFIG.glbPath);
    }

    applyConfig() {
        if (!this.modelViewer || typeof CONFIG === 'undefined') return;

        // Apply model paths from config
        this.modelViewer.src = CONFIG.glbPath;

        if (CONFIG.usdzPath && CONFIG.usdzPath.trim() !== '') {
            this.modelViewer.setAttribute('ios-src', CONFIG.usdzPath);
        }

        // Apply AR settings
        if (CONFIG.arScale) {
            this.modelViewer.setAttribute('ar-scale', CONFIG.arScale);
        }
        if (CONFIG.arModes) {
            this.modelViewer.setAttribute('ar-modes', CONFIG.arModes);
        }

        // Apply viewer settings
        this.modelViewer.autoRotate = CONFIG.autoRotate !== false;
        this.isAutoRotating = this.modelViewer.autoRotate;

        if (CONFIG.rotationSpeed) {
            this.modelViewer.setAttribute('rotation-per-second', CONFIG.rotationSpeed);
        }
        if (CONFIG.shadowIntensity !== undefined) {
            this.modelViewer.setAttribute('shadow-intensity', CONFIG.shadowIntensity);
        }
        if (CONFIG.environmentImage) {
            this.modelViewer.setAttribute('environment-image', CONFIG.environmentImage);
        }
        if (CONFIG.exposure !== undefined) {
            this.modelViewer.setAttribute('exposure', CONFIG.exposure);
        }
    }

    cacheElements() {
        this.modelViewer = document.getElementById('modelViewer');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.progressBar = document.getElementById('progressBar');
    }

    setupModelViewerEvents() {
        if (!this.modelViewer) return;

        // Loading progress
        this.modelViewer.addEventListener('progress', (event) => {
            const progress = event.detail.totalProgress * 100;
            this.updateProgress(progress);
        });

        // Model loaded
        this.modelViewer.addEventListener('load', () => {
            this.hideLoading();
            Utils.trackEvent('model_loaded', {
                src: this.modelViewer.src
            });
        });

        // Error handling
        this.modelViewer.addEventListener('error', (event) => {
            console.error('[Viewer] Error loading model:', event);
            this.showError('Failed to load 3D model. Please try refreshing the page.');
            Utils.trackEvent('model_error', { error: event.detail });
        });

        // Poster loaded
        this.modelViewer.addEventListener('poster-dismissed', () => {
            console.log('[Viewer] Poster dismissed, model visible');
        });
    }

    setupControlButtons() {
        // Upload button
        const uploadBtn = document.getElementById('uploadBtn');
        const fileInput = document.getElementById('fileInput');
        if (uploadBtn && fileInput) {
            uploadBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }

        // Rotate toggle
        const rotateBtn = document.getElementById('rotateBtn');
        if (rotateBtn) {
            rotateBtn.classList.add('active');
            rotateBtn.addEventListener('click', () => this.toggleAutoRotate());
        }

        // Reset view
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetView());
        }

        // Fullscreen toggle
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        }

        // Setup drag and drop
        this.setupDragAndDrop();
    }

    setupDragAndDrop() {
        const viewerCard = document.querySelector('.viewer-card');
        const dropOverlay = document.getElementById('dropOverlay');
        if (!viewerCard || !dropOverlay) return;

        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            viewerCard.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });

        // Show overlay on drag enter
        viewerCard.addEventListener('dragenter', () => {
            dropOverlay.classList.add('active');
        });

        // Hide overlay on drag leave
        dropOverlay.addEventListener('dragleave', (e) => {
            if (e.target === dropOverlay) {
                dropOverlay.classList.remove('active');
            }
        });

        // Handle drop
        dropOverlay.addEventListener('drop', (e) => {
            dropOverlay.classList.remove('active');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.processUploadedFiles(files);
            }
        });
    }

    handleFileSelect(event) {
        const files = event.target.files;
        if (files.length > 0) {
            this.processUploadedFiles(files);
        }
        // Reset input so same file can be selected again
        event.target.value = '';
    }

    processUploadedFiles(files) {
        let glbFile = null;
        let usdzFile = null;

        // Sort files by type
        for (const file of files) {
            const ext = file.name.split('.').pop().toLowerCase();
            if (ext === 'glb' || ext === 'gltf') {
                glbFile = file;
            } else if (ext === 'usdz') {
                usdzFile = file;
            }
        }

        // Load the GLB file for preview
        if (glbFile) {
            const url = URL.createObjectURL(glbFile);
            this.loadModel(url);
            this.showToast(`Loaded: ${glbFile.name}`);
            Utils.trackEvent('file_uploaded', { name: glbFile.name, size: glbFile.size });
        }

        // Note: USDZ for AR would need server upload for iOS Quick Look
        if (usdzFile && !glbFile) {
            this.showToast('USDZ files require a GLB version for web preview');
        }
    }

    showToast(message, duration = 3000) {
        // Remove existing toast
        const existingToast = document.querySelector('.file-toast');
        if (existingToast) {
            existingToast.remove();
        }

        // Create toast
        const toast = document.createElement('div');
        toast.className = 'file-toast';
        toast.textContent = message;
        document.querySelector('.viewer-card').appendChild(toast);

        // Show toast
        setTimeout(() => toast.classList.add('show'), 10);

        // Hide and remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 250);
        }, duration);
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isFullscreen) {
                this.toggleFullscreen();
            }
            if (e.key === 'r' && !e.ctrlKey && !e.metaKey) {
                this.toggleAutoRotate();
            }
        });
    }

    updateProgress(percent) {
        if (this.progressBar) {
            this.progressBar.style.width = `${percent}%`;
        }
    }

    hideLoading() {
        if (this.loadingOverlay) {
            this.loadingOverlay.classList.add('hidden');
            setTimeout(() => {
                this.loadingOverlay.style.display = 'none';
            }, 350);
        }
    }

    showError(message) {
        if (this.loadingOverlay) {
            this.loadingOverlay.innerHTML = `
                <div class="viewer-error">
                    <div class="viewer-error-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="12" y1="8" x2="12" y2="12"/>
                            <line x1="12" y1="16" x2="12.01" y2="16"/>
                        </svg>
                    </div>
                    <h3>Loading Error</h3>
                    <p>${message}</p>
                </div>
            `;
        }
    }

    toggleAutoRotate() {
        if (!this.modelViewer) return;

        this.isAutoRotating = !this.isAutoRotating;
        this.modelViewer.autoRotate = this.isAutoRotating;

        const rotateBtn = document.getElementById('rotateBtn');
        if (rotateBtn) {
            rotateBtn.classList.toggle('active', this.isAutoRotating);
        }

        Utils.trackEvent('toggle_auto_rotate', { enabled: this.isAutoRotating });
    }

    resetView() {
        if (!this.modelViewer) return;

        this.modelViewer.cameraOrbit = 'auto auto auto';
        this.modelViewer.cameraTarget = 'auto auto auto';
        this.modelViewer.fieldOfView = 'auto';

        Utils.trackEvent('reset_view');
    }

    toggleFullscreen() {
        const viewerCard = document.querySelector('.viewer-card');
        if (!viewerCard) return;

        this.isFullscreen = !this.isFullscreen;
        viewerCard.classList.toggle('fullscreen', this.isFullscreen);
        document.body.style.overflow = this.isFullscreen ? 'hidden' : '';

        Utils.trackEvent('toggle_fullscreen', { enabled: this.isFullscreen });
    }

    // Public method to change model
    loadModel(glbPath, usdzPath = null) {
        if (!this.modelViewer) return;

        // Show loading
        if (this.loadingOverlay) {
            this.loadingOverlay.style.display = 'flex';
            this.loadingOverlay.classList.remove('hidden');
            this.updateProgress(0);
        }

        this.modelViewer.src = glbPath;
        if (usdzPath) {
            this.modelViewer.setAttribute('ios-src', usdzPath);
        }
    }
}

// Initialize the viewer
const viewer = new ARViewer();
