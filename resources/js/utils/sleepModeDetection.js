/**
 * Sleep Mode Detection Utility
 * Differentiates between intentional tab switching and device sleep/screen lock
 * Uses activity-based detection to accurately distinguish user actions from device events
 */

let singletonInstance = null;

class SleepModeDetector {
    constructor() {
        this.lastActiveTime = Date.now();
        this.lastUserActivityTime = Date.now();
        this.isPageVisible = !document.hidden;
        this.isWindowFocused = document.hasFocus();
        this.sleepModeCallbacks = [];
        this.wakeUpCallbacks = [];
        this.tabSwitchCallbacks = [];
        this.timeGapInterval = null;
        this.isDestroyed = false;
        this.hiddenTime = null;
        this.activityBeforeHide = false;

        // Activity tracking flags
        this.recentUserActivity = false;
        this.activityTimeout = null;

        this.init();
    }

    init() {
        // Page Visibility API - most reliable for detecting tab switches
        document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));

        // Window focus/blur - for additional context
        window.addEventListener('focus', this.handleWindowFocus.bind(this));
        window.addEventListener('blur', this.handleWindowBlur.bind(this));

        // Track user activity to distinguish intentional actions from device sleep
        this.initActivityTracking();

        // Check for sleep mode recovery by monitoring time gaps
        this.startTimeGapDetection();
    }

    initActivityTracking() {
        // Track various user interactions
        const activityEvents = [
            'mousedown', 'mousemove', 'keydown', 'keyup',
            'touchstart', 'touchmove', 'scroll', 'click'
        ];

        activityEvents.forEach(event => {
            document.addEventListener(event, this.handleUserActivity.bind(this), { passive: true });
        });
    }

    handleUserActivity() {
        this.lastUserActivityTime = Date.now();
        this.recentUserActivity = true;

        // Clear any existing timeout
        if (this.activityTimeout) {
            clearTimeout(this.activityTimeout);
        }

        // Reset the recent activity flag after 2 seconds of inactivity
        this.activityTimeout = setTimeout(() => {
            this.recentUserActivity = false;
        }, 2000);
    }

    handleVisibilityChange() {
        const wasVisible = this.isPageVisible;
        this.isPageVisible = !document.hidden;
        const now = Date.now();

        if (wasVisible && !this.isPageVisible) {
            // Page became hidden
            this.hiddenTime = now;

            // Check if there was recent user activity before hiding
            const timeSinceLastActivity = now - this.lastUserActivityTime;
            this.activityBeforeHide = timeSinceLastActivity < 1000; // Activity within last 1 second

            if (this.activityBeforeHide || this.recentUserActivity) {
                // User was recently active - likely an intentional tab switch
                console.log('Tab switch detected - recent user activity before hide');
                this.triggerTabSwitch();
            } else {
                // No recent activity - might be device sleep starting
                console.log('Page hidden without recent activity - monitoring for sleep mode');
            }
        } else if (!wasVisible && this.isPageVisible) {
            // Page became visible
            const hiddenDuration = this.hiddenTime ? now - this.hiddenTime : 0;

            // Check various conditions to determine if it was sleep or tab switch
            if (hiddenDuration > 30000) {
                // Hidden for more than 30 seconds - likely sleep mode
                console.log('Wake up detected - hidden for', Math.round(hiddenDuration / 1000), 'seconds');
                this.triggerWakeUp(hiddenDuration);
            } else if (this.activityBeforeHide && hiddenDuration < 5000) {
                // Was active before hide and came back quickly - normal tab switch behavior
                // Already handled in hide event, no need to trigger again
            } else if (!this.activityBeforeHide && hiddenDuration > 10000) {
                // No activity before hide and hidden for 10+ seconds - likely sleep
                console.log('Sleep recovery detected - no activity before hide, hidden for', Math.round(hiddenDuration / 1000), 'seconds');
                this.triggerWakeUp(hiddenDuration);
            }

            // Reset the hidden time
            this.hiddenTime = null;
            this.activityBeforeHide = false;
        }
    }

    handleWindowFocus() {
        this.isWindowFocused = true;
        // Don't automatically trigger anything here - let visibility change handle it
    }

    handleWindowBlur() {
        if (this.isDestroyed) return;
        this.isWindowFocused = false;
        // Don't automatically trigger anything here - let visibility change handle it
    }

    startTimeGapDetection() {
        // Check for large time gaps indicating device sleep
        this.timeGapInterval = setInterval(() => {
            if (this.isDestroyed) return;

            const now = Date.now();
            const timeSinceLastCheck = now - this.lastActiveTime;

            // If more than 15 seconds have passed since last check, likely sleep mode
            if (timeSinceLastCheck > 15000 && this.isPageVisible) {
                console.log('Sleep mode detected via time gap:', Math.round(timeSinceLastCheck / 1000), 'seconds');
                this.triggerSleepMode();
                this.triggerWakeUp(timeSinceLastCheck); // Also trigger wake up since we're back
            }

            this.lastActiveTime = now;
        }, 5000); // Check every 5 seconds
    }

    checkForSleepModeRecovery() {
        // This method is now simplified as the main logic is in handleVisibilityChange
        const now = Date.now();
        const timeSinceLastActive = now - this.lastActiveTime;

        // Only use this for fallback detection
        if (timeSinceLastActive > 30000) {
            console.log('Wake up detected via recovery check after:', Math.round(timeSinceLastActive / 1000), 'seconds');
            this.triggerWakeUp(timeSinceLastActive);
        }
    }

    // Internal methods to trigger callbacks
    triggerTabSwitch() {
        if (this.isDestroyed) return;
        console.log('Real tab switch detected - triggering callbacks');
        this.tabSwitchCallbacks.forEach(callback => callback());
    }

    triggerSleepMode() {
        if (this.isDestroyed) return;
        // console.log('Sleep mode detected - triggering callbacks');
        this.sleepModeCallbacks.forEach(callback => callback());
    }

    triggerWakeUp(sleepDuration) {
        if (this.isDestroyed) return;
        // console.log('Wake up detected, sleep duration:', sleepDuration + 'ms - triggering callbacks');
        this.wakeUpCallbacks.forEach(callback => callback(sleepDuration));
    }

    // Public API for components
    onSleepMode(callback) {
        this.sleepModeCallbacks.push(callback);
    }

    onWakeUp(callback) {
        this.wakeUpCallbacks.push(callback);
    }

    onTabSwitch(callback) {
        this.tabSwitchCallbacks.push(callback);
    }

    destroy() {
        this.isDestroyed = true;

        // Clear the interval
        if (this.timeGapInterval) {
            clearInterval(this.timeGapInterval);
            this.timeGapInterval = null;
        }

        // Clear activity timeout
        if (this.activityTimeout) {
            clearTimeout(this.activityTimeout);
            this.activityTimeout = null;
        }

        // Remove event listeners
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        window.removeEventListener('focus', this.handleWindowFocus);
        window.removeEventListener('blur', this.handleWindowBlur);

        // Remove activity tracking listeners
        const activityEvents = [
            'mousedown', 'mousemove', 'keydown', 'keyup',
            'touchstart', 'touchmove', 'scroll', 'click'
        ];

        activityEvents.forEach(event => {
            document.removeEventListener(event, this.handleUserActivity);
        });

        // Clear callbacks
        this.sleepModeCallbacks = [];
        this.wakeUpCallbacks = [];
        this.tabSwitchCallbacks = [];
    }
}

// Singleton factory function
export function getSleepModeDetector() {
    if (!singletonInstance) {
        singletonInstance = new SleepModeDetector();
    }
    return singletonInstance;
}

// Export both the class and the singleton getter
export default SleepModeDetector;