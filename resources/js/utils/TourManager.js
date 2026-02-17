/**
 * Global Tour Management System
 * Handles tour persistence, auto-start logic, and completion tracking
 */

class TourManager {
    constructor() {
        this.storageKey = 'seenTours';
        this.autoStartDelay = 1000; // 1 second delay for auto-start
    }

    /**
     * Get all completed tours from localStorage
     */
    getCompletedTours() {
        try {
            return JSON.parse(localStorage.getItem(this.storageKey) || '{}');
        } catch (error) {
            console.error('Error reading tour data:', error);
            return {};
        }
    }

    /**
     * Check if a specific tour has been completed
     */
    isTourCompleted(tourKey) {
        const completedTours = this.getCompletedTours();
        return completedTours[tourKey] === true;
    }

    /**
     * Mark a tour as completed
     */
    markTourCompleted(tourKey) {
        try {
            console.log(
                `[TourManager] Attempting to mark tour "${tourKey}" as completed...`,
            );

            const completedTours = this.getCompletedTours();
            console.log(
                '[TourManager] Current completed tours before:',
                completedTours,
            );

            completedTours[tourKey] = true;
            const serialized = JSON.stringify(completedTours);
            localStorage.setItem(this.storageKey, serialized);

            // Verify it was saved
            const verification = localStorage.getItem(this.storageKey);
            console.log(`[TourManager] Tour "${tourKey}" marked as completed!`);
            console.log('[TourManager] Saved to localStorage:', serialized);
            console.log('[TourManager] Verification read:', verification);
            console.log('[TourManager] Final completed tours:', completedTours);

            return true;
        } catch (error) {
            console.error('[TourManager] Error saving tour completion:', error);
            return false;
        }
    }

    /**
     * Reset a specific tour (mark as not completed)
     */
    resetTour(tourKey) {
        try {
            const completedTours = this.getCompletedTours();
            delete completedTours[tourKey];
            localStorage.setItem(
                this.storageKey,
                JSON.stringify(completedTours),
            );

            console.log(`Tour "${tourKey}" reset:`, completedTours);
            return true;
        } catch (error) {
            console.error('Error resetting tour:', error);
            return false;
        }
    }

    /**
     * Reset all tours (clear all completion data)
     */
    resetAllTours() {
        try {
            localStorage.removeItem(this.storageKey);
            console.log('All tours reset');
            return true;
        } catch (error) {
            console.error('Error resetting all tours:', error);
            return false;
        }
    }

    /**
     * Should the tour auto-start for this user?
     */
    shouldAutoStart(tourKey) {
        const allCompletedTours = this.getCompletedTours();
        const isCompleted = this.isTourCompleted(tourKey);
        const shouldStart = !isCompleted;

        console.log(`[TourManager] Tour "${tourKey}" auto-start check:`);
        console.log('[TourManager] All completed tours:', allCompletedTours);
        console.log('[TourManager] Is this tour completed?', isCompleted);
        console.log('[TourManager] Should auto-start?', shouldStart);

        return shouldStart;
    }

    /**
     * Get auto-start delay in milliseconds
     */
    getAutoStartDelay() {
        return this.autoStartDelay;
    }

    /**
     * Set custom auto-start delay
     */
    setAutoStartDelay(delay) {
        this.autoStartDelay = delay;
    }

    /**
     * Debug: Get all tour data
     */
    debug() {
        const completedTours = this.getCompletedTours();
        console.table(completedTours);
        return completedTours;
    }

    /**
     * Get completion statistics
     */
    getStats() {
        const completedTours = this.getCompletedTours();
        const tourKeys = Object.keys(completedTours);
        const completedCount = tourKeys.filter(
            (key) => completedTours[key] === true,
        ).length;

        return {
            totalTours: tourKeys.length,
            completedTours: completedCount,
            remainingTours: tourKeys.length - completedCount,
            completionRate:
                tourKeys.length > 0
                    ? ((completedCount / tourKeys.length) * 100).toFixed(1) +
                      '%'
                    : '0%',
        };
    }
}

// Create singleton instance
const tourManager = new TourManager();

// Export singleton instance
export default tourManager;

// Export class for testing
export { TourManager };
