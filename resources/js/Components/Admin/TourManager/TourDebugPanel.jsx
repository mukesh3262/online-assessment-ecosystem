import tourManager from '@/utils/TourManager';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';

/**
 * Debug panel for tour management (for admins/developers)
 * Shows tour completion status and allows manual control
 */
export default function TourDebugPanel() {
    const [completedTours, setCompletedTours] = useState({});
    const [stats, setStats] = useState({});
    const [isOpen, setIsOpen] = useState(false);

    const refreshData = () => {
        setCompletedTours(tourManager.getCompletedTours());
        setStats(tourManager.getStats());
    };

    useEffect(() => {
        refreshData();
    }, []);

    const handleResetTour = (tourKey) => {
        if (confirm(`Reset tour "${tourKey}"?`)) {
            tourManager.resetTour(tourKey);
            refreshData();
        }
    };

    const handleResetAllTours = () => {
        if (confirm('Reset ALL tours? This will make all tours show again.')) {
            tourManager.resetAllTours();
            refreshData();
        }
    };

    const handleDebug = () => {
        tourManager.debug();
        refreshData();
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-4 left-4 z-50 rounded-full bg-blue-600 p-2 text-white shadow-lg hover:bg-blue-700"
                title="Open Tour Debug Panel"
            >
                <FontAwesomeIcon icon="fas fa-route" />
            </button>
        );
    }

    return (
        <div className="fixed bottom-4 left-4 z-50 max-w-md rounded-lg border border-gray-300 bg-white p-4 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">
                    Tour Debug Panel
                </h3>
                <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-500 hover:text-gray-700"
                >
                    <FontAwesomeIcon icon="fas fa-times" />
                </button>
            </div>

            {/* Stats */}
            <div className="mb-3 rounded bg-gray-50 p-2">
                <div className="text-sm text-gray-600">
                    <div>Total Tours: {stats.totalTours}</div>
                    <div>Completed: {stats.completedTours}</div>
                    <div>Completion Rate: {stats.completionRate}</div>
                </div>
            </div>

            {/* Tour List */}
            <div className="mb-3">
                <h4 className="mb-2 text-sm font-medium text-gray-700">
                    Tours:
                </h4>
                <div className="max-h-40 overflow-y-auto">
                    {Object.entries(completedTours).map(
                        ([tourKey, isCompleted]) => (
                            <div
                                key={tourKey}
                                className="flex items-center justify-between py-1 text-sm"
                            >
                                <span
                                    className={`flex-1 ${isCompleted ? 'text-green-600' : 'text-gray-500'}`}
                                >
                                    {tourKey}
                                </span>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`rounded px-2 py-1 text-xs ${
                                            isCompleted
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-gray-100 text-gray-600'
                                        }`}
                                    >
                                        {isCompleted ? 'Completed' : 'Pending'}
                                    </span>
                                    {isCompleted && (
                                        <button
                                            onClick={() =>
                                                handleResetTour(tourKey)
                                            }
                                            className="text-xs text-blue-600 hover:text-blue-800"
                                            title="Reset this tour"
                                        >
                                            Reset
                                        </button>
                                    )}
                                </div>
                            </div>
                        ),
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
                <button
                    onClick={handleDebug}
                    className="flex-1 rounded bg-gray-600 px-3 py-1 text-xs text-white hover:bg-gray-700"
                >
                    Console Log
                </button>
                <button
                    onClick={handleResetAllTours}
                    className="flex-1 rounded bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700"
                >
                    Reset All
                </button>
            </div>
        </div>
    );
}
