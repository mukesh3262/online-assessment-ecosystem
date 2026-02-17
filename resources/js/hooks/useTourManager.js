import tourManager from '@/utils/TourManager';
import { useCallback } from 'react';

/**
 * React hook for interacting with the global tour manager
 * Provides convenient methods for managing tours in React components
 */
export function useTourManager() {
    const isTourCompleted = useCallback((tourKey) => {
        return tourManager.isTourCompleted(tourKey);
    }, []);

    const markTourCompleted = useCallback((tourKey) => {
        return tourManager.markTourCompleted(tourKey);
    }, []);

    const resetTour = useCallback((tourKey) => {
        return tourManager.resetTour(tourKey);
    }, []);

    const resetAllTours = useCallback(() => {
        return tourManager.resetAllTours();
    }, []);

    const shouldAutoStart = useCallback((tourKey) => {
        return tourManager.shouldAutoStart(tourKey);
    }, []);

    const getCompletedTours = useCallback(() => {
        return tourManager.getCompletedTours();
    }, []);

    const getStats = useCallback(() => {
        return tourManager.getStats();
    }, []);

    const debug = useCallback(() => {
        return tourManager.debug();
    }, []);

    return {
        isTourCompleted,
        markTourCompleted,
        resetTour,
        resetAllTours,
        shouldAutoStart,
        getCompletedTours,
        getStats,
        debug,
    };
}

export default useTourManager;
