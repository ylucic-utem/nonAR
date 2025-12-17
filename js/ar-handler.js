/**
 * AR Viewer - AR Handler
 * Handles AR-specific functionality and iOS Quick Look integration
 */

const ARHandler = {
    modelViewer: null,
    arButton: null,
    isARSupported: false,

    init(modelViewerId = 'modelViewer') {
        this.modelViewer = document.getElementById(modelViewerId);
        this.arButton = document.getElementById('arButton');

        if (!this.modelViewer) {
            console.error('Model viewer element not found');
            return;
        }

        this.detectARSupport();
        this.setupEventListeners();
        this.updateUIForDevice();
    },

    detectARSupport() {
        const deviceType = Utils.getDeviceType();

        if (deviceType === 'ios') {
            this.isARSupported = Utils.isARQuickLookSupported();
        } else if (deviceType === 'android') {
            this.isARSupported = true; // Scene Viewer support
        } else {
            this.isARSupported = false;
        }

        console.log(`[AR] Device: ${deviceType}, AR Supported: ${this.isARSupported}`);
    },

    setupEventListeners() {
        if (!this.modelViewer) return;

        // AR session events
        this.modelViewer.addEventListener('ar-status', (event) => {
            console.log('[AR] Status:', event.detail.status);
            Utils.trackEvent('ar_status_change', { status: event.detail.status });
        });

        // Quick Look launch tracking
        if (this.arButton) {
            this.arButton.addEventListener('click', () => {
                Utils.trackEvent('ar_button_clicked', {
                    device: Utils.getDeviceType(),
                    model: this.modelViewer.src
                });
            });
        }
    },

    updateUIForDevice() {
        const deviceNotice = document.getElementById('deviceNotice');
        const deviceType = Utils.getDeviceType();

        if (deviceNotice) {
            if (deviceType === 'desktop') {
                deviceNotice.classList.add('show');
            } else {
                deviceNotice.classList.remove('show');
            }
        }

        // Update AR button text based on device
        if (this.arButton) {
            const buttonText = this.arButton.querySelector('span');
            if (buttonText) {
                if (deviceType === 'ios') {
                    buttonText.textContent = 'View in Your Space';
                } else if (deviceType === 'android') {
                    buttonText.textContent = 'View in AR';
                }
            }
        }
    },

    // Change the model source
    changeModel(glbPath, usdzPath) {
        if (!this.modelViewer) return;

        this.modelViewer.src = glbPath;
        if (usdzPath) {
            this.modelViewer.setAttribute('ios-src', usdzPath);
        }

        Utils.trackEvent('model_changed', { glb: glbPath, usdz: usdzPath });
    },

    // Get current AR status
    getStatus() {
        return {
            isSupported: this.isARSupported,
            deviceType: Utils.getDeviceType(),
            canActivate: this.modelViewer?.canActivateAR || false
        };
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    ARHandler.init();
});
