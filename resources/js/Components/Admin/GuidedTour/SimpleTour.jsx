import { useState, useEffect, useCallback, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const TourButton = ({ onStartTour, tourKey }) => {
    const [hasCompleted, setHasCompleted] = useState(false);

    useEffect(() => {
        // Check if user has completed this specific tour
        try {
            const seenTours = JSON.parse(localStorage.getItem('seenTours') || '{}');
            setHasCompleted(seenTours[tourKey] === true);
        } catch (error) {
            console.error('Error checking tour completion status:', error);
        }
    }, [tourKey]);

    const handleClick = (event) => {
        console.log('TourButton clicked! Event details:', { 
            event, 
            isTrusted: event.isTrusted, 
            type: event.type,
            target: event.target 
        });
        if (onStartTour) {
            onStartTour(event);
        } else {
            console.log('onStartTour function is not available');
        }
    };

    return (
        <button
            onClick={handleClick}
            className={`btn btn-sm ${hasCompleted ? 'btn-outline-success' : 'btn-outline-info'}`}
            title={hasCompleted ? "Replay Guided Tour" : "Start Guided Tour"}
            type="button"
        >
            <FontAwesomeIcon 
                icon={hasCompleted ? "fas fa-redo" : "fas fa-question-circle"} 
                className="mr-2" 
            />
            {hasCompleted ? 'Replay Tour' : 'Help Tour'}
        </button>
    );
};

export default function SimpleTour({ tourKey, steps, children, onTourControlReady }) {
    const [isTourOpen, setIsTourOpen] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [forceUpdate, setForceUpdate] = useState(0);
    const [initialCheckDone, setInitialCheckDone] = useState(false);
    const onTourControlReadyRef = useRef(null);

    useEffect(() => {
        // Only run the initial check once
        if (initialCheckDone) return;
        
        // Check if user has already seen this tour
        try {
            const seenTours = JSON.parse(localStorage.getItem('seenTours') || '{}');
            const hasCompleted = seenTours[tourKey] === true;
            
            console.log('SimpleTour initial check:', { tourKey, hasCompleted, seenTours, willAutoStart: !hasCompleted });
            
            setInitialCheckDone(true);
            
            // Auto-start tour ONLY for first-time users who have never seen this specific tour
            if (!hasCompleted) {
                console.log('First time user detected - auto-starting tour in 2 seconds...');
                const timer = setTimeout(() => {
                    // Double-check completion status before starting (in case user completed during timeout)
                    const currentSeenTours = JSON.parse(localStorage.getItem('seenTours') || '{}');
                    if (!currentSeenTours[tourKey]) {
                        console.log('Auto-starting tour now for first-time user');
                        setIsTourOpen(true);
                        setCurrentStep(0);
                        console.log('Auto-start complete');
                    } else {
                        console.log('Tour was completed during timeout, not auto-starting');
                    }
                }, 2000);
                
                return () => {
                    console.log('Cleanup: clearing auto-start timer');
                    clearTimeout(timer);
                };
            } else {
                console.log('User has already completed this tour, not auto-starting');
            }
        } catch (error) {
            console.error('Error checking tour status:', error);
            setInitialCheckDone(true);
        }
    }, [tourKey]);

    const handleStartTour = useCallback(() => {
        console.log('handleStartTour called - starting tour');
        setIsTourOpen(true);
        setCurrentStep(0);
    }, []); // Empty dependencies to create stable reference

    // Expose tour control to parent component using useEffect (proper React pattern)
    useEffect(() => {
        if (onTourControlReady && !onTourControlReadyRef.current) {
            console.log('Exposing tour control function to parent');
            onTourControlReadyRef.current = true; // Mark as exposed
            
            console.log('Calling onTourControlReady with handleStartTour function...');
            onTourControlReady(handleStartTour);
            console.log('onTourControlReady called successfully');
        }
    }, [onTourControlReady, handleStartTour]);

    const handleTourClose = () => {
        console.log('Tour closing, marking as completed for:', tourKey);
        setIsTourOpen(false);
        setCurrentStep(0);
        
        // Mark tour as completed
        markTourAsCompleted();
    };

    const handleSkipTour = () => {
        console.log('Tour skipped, marking as completed for:', tourKey);
        setIsTourOpen(false);
        setCurrentStep(0);
        
        // Mark tour as completed (same as finishing)
        markTourAsCompleted();
    };

    const markTourAsCompleted = () => {
        try {
            const seenTours = JSON.parse(localStorage.getItem('seenTours') || '{}');
            seenTours[tourKey] = true;
            localStorage.setItem('seenTours', JSON.stringify(seenTours));
            
            // Verify it was saved
            const verification = JSON.parse(localStorage.getItem('seenTours') || '{}');
            console.log('Tour completion saved and verified:', { 
                tourKey, 
                savedValue: seenTours[tourKey], 
                verifiedValue: verification[tourKey],
                fullSeenTours: verification 
            });
        } catch (error) {
            console.error('Error saving tour status:', error);
        }
    };

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            handleTourClose();
        }
    };

    const handlePrevious = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const getCurrentStepElement = () => {
        const currentStepConfig = steps[currentStep];
        if (!currentStepConfig) return null;
        
        console.log('Looking for element:', currentStepConfig.selector);
        
        const targetElement = document.querySelector(currentStepConfig.selector);
        if (targetElement) {
            const rect = targetElement.getBoundingClientRect();
            
            console.log('Found element:', {
                selector: currentStepConfig.selector,
                element: targetElement,
                tagName: targetElement.tagName,
                className: targetElement.className,
                rect: rect
            });
            
            return {
                element: targetElement,
                rect: rect,
                content: currentStepConfig.content
            };
        } else {
            console.warn('Element not found:', currentStepConfig.selector);
        }
        return null;
    };

    // Calculate optimal popover position
    const getPopoverPosition = (rect) => {
        const popoverWidth = 350;
        const popoverHeight = 250; // Estimated height
        const padding = 20;
        
        let top = rect.bottom + 10;
        let left = rect.left;
        
        // Adjust horizontal position to stay within viewport
        if (left + popoverWidth > window.innerWidth - padding) {
            left = window.innerWidth - popoverWidth - padding;
        }
        if (left < padding) {
            left = padding;
        }
        
        // Adjust vertical position to stay within viewport
        if (top + popoverHeight > window.innerHeight - padding) {
            // Try positioning above the element
            top = rect.top - popoverHeight - 10;
            
            // If still outside viewport, position at center of screen
            if (top < padding) {
                top = Math.max(padding, window.innerHeight / 2 - popoverHeight / 2);
                left = Math.max(padding, window.innerWidth / 2 - popoverWidth / 2);
            }
        }
        
        return { top, left };
    };

    useEffect(() => {
        if (isTourOpen) {
            const stepInfo = getCurrentStepElement();
            if (stepInfo) {
                // Scroll element into view
                stepInfo.element.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
            }
        }
    }, [isTourOpen, currentStep]);

    // Handle scroll and resize events to update positions
    useEffect(() => {
        if (!isTourOpen) return;

        const handleScrollOrResize = () => {
            // Force re-render to update positions
            setForceUpdate(prev => prev + 1);
        };

        // Add event listeners
        window.addEventListener('scroll', handleScrollOrResize, true); // true for capture phase
        window.addEventListener('resize', handleScrollOrResize);
        
        // Also listen for scroll on any scrollable containers
        const scrollableElements = document.querySelectorAll('.overflow-auto, .overflow-y-auto, .overflow-x-auto');
        scrollableElements.forEach(el => {
            el.addEventListener('scroll', handleScrollOrResize);
        });

        // Cleanup
        return () => {
            window.removeEventListener('scroll', handleScrollOrResize, true);
            window.removeEventListener('resize', handleScrollOrResize);
            scrollableElements.forEach(el => {
                el.removeEventListener('scroll', handleScrollOrResize);
            });
        };
    }, [isTourOpen, currentStep]);

    if (!isTourOpen) {
        return <div>{children}</div>;
    }

    // Re-calculate step info whenever forceUpdate changes (due to scroll/resize)
    const stepInfo = getCurrentStepElement();
    
    return (
        <div className="relative">

            {/* Custom Overlay with Cutout for Highlighted Element */}
            {stepInfo && (
                <div className="fixed inset-0" style={{ zIndex: 9998 }}>
                    {/* Top overlay */}
                    <div 
                        className="absolute bg-black bg-opacity-60"
                        style={{
                            top: 0,
                            left: 0,
                            right: 0,
                            height: stepInfo.rect.top - 4,
                        }}
                        onClick={handleSkipTour}
                    />
                    
                    {/* Left overlay */}
                    <div 
                        className="absolute bg-black bg-opacity-60"
                        style={{
                            top: stepInfo.rect.top - 4,
                            left: 0,
                            width: stepInfo.rect.left - 4,
                            height: stepInfo.rect.height + 8,
                        }}
                        onClick={handleSkipTour}
                    />
                    
                    {/* Right overlay */}
                    <div 
                        className="absolute bg-black bg-opacity-60"
                        style={{
                            top: stepInfo.rect.top - 4,
                            left: stepInfo.rect.right + 4,
                            right: 0,
                            height: stepInfo.rect.height + 8,
                        }}
                        onClick={handleSkipTour}
                    />
                    
                    {/* Bottom overlay */}
                    <div 
                        className="absolute bg-black bg-opacity-60"
                        style={{
                            top: stepInfo.rect.bottom + 4,
                            left: 0,
                            right: 0,
                            bottom: 0,
                        }}
                        onClick={handleSkipTour}
                    />
                    
                    {/* Highlighted Element - Simplified for better compatibility */}
                    <div 
                        className="absolute rounded-lg pointer-events-none"
                        style={{
                            top: stepInfo.rect.top - 6,
                            left: stepInfo.rect.left - 6,
                            width: stepInfo.rect.width + 12,
                            height: stepInfo.rect.height + 12,
                            border: '3px solid #3b82f6',
                            backgroundColor: 'transparent',
                            boxShadow: '0 0 20px rgba(59, 130, 246, 0.6)',
                            animation: 'pulse 2s infinite',
                            zIndex: 9999,
                        }}
                    />
                </div>
            )}

            {/* Tour Popover */}
            {stepInfo && (() => {
                const position = getPopoverPosition(stepInfo.rect);
                return (
                    <div 
                        className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-xl p-4"
                        style={{
                            top: Math.max(10, position.top),
                            left: Math.max(10, position.left),
                            width: '350px',
                            maxHeight: '400px',
                            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                            zIndex: 10000,
                        }}
                    >
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">
                            Step {currentStep + 1} of {steps.length}
                        </span>
                        <button
                            onClick={handleSkipTour}
                            className="text-gray-400 hover:text-gray-600"
                            type="button"
                        >
                            <FontAwesomeIcon icon="fas fa-times" />
                        </button>
                    </div>
                    
                    <div className="mb-4">
                        {stepInfo.content}
                    </div>
                    
                    <div className="flex items-center justify-between">
                        <div className="flex space-x-2">
                            {currentStep > 0 && (
                                <button
                                    onClick={handlePrevious}
                                    className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                                    type="button"
                                >
                                    Previous
                                </button>
                            )}
                            
                            <button
                                onClick={handleSkipTour}
                                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                                type="button"
                            >
                                Skip Tour
                            </button>
                        </div>
                        
                        <div className="flex space-x-2">
                            {currentStep < steps.length - 1 ? (
                                <button
                                    onClick={handleNext}
                                    className="px-4 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                                    type="button"
                                >
                                    Next
                                </button>
                            ) : (
                                <button
                                    onClick={handleSkipTour}
                                    className="px-4 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                                    type="button"
                                >
                                    Finish
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                );
            })()}

            {children}
        </div>
    );
}

export { TourButton };