/**
 * AR Viewer - Utility Functions
 */

const Utils = {
    isIOS() {
        return /iPad|iPhone|iPod/.test(navigator.userAgent) || 
               (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    },

    isSafari() {
        return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    },

    isARQuickLookSupported() {
        const anchor = document.createElement('a');
        return anchor.relList && anchor.relList.supports && anchor.relList.supports('ar');
    },

    getDeviceType() {
        if (this.isIOS()) return 'ios';
        if (/android/i.test(navigator.userAgent)) return 'android';
        return 'desktop';
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    },

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            return false;
        }
    },

    async share(data) {
        if (navigator.share) {
            try {
                await navigator.share(data);
                return true;
            } catch (err) {
                return false;
            }
        }
        return false;
    },

    trackEvent(eventName, eventData = {}) {
        console.log(`[Analytics] ${eventName}:`, eventData);
        if (typeof gtag !== 'undefined') {
            gtag('event', eventName, eventData);
        }
    }
};
