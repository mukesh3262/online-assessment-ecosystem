import { useEffect, useRef } from 'react';

const MobileDrawer = ({
    isOpen,
    onClose,
    title,
    children,
    position = 'bottom',
    height = '80vh',
}) => {
    const drawerRef = useRef(null);
    const startY = useRef(0);
    const currentY = useRef(0);

    useEffect(() => {
        if (isOpen) {
            // Prevent body scroll when drawer is open
            document.body.style.overflow = 'hidden';
            // Focus trap for accessibility
            drawerRef.current?.focus();
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Handle swipe to close on mobile
    const handleTouchStart = (e) => {
        if (position === 'bottom') {
            startY.current = e.touches[0].clientY;
        }
    };

    const handleTouchMove = (e) => {
        if (position === 'bottom') {
            currentY.current = e.touches[0].clientY;
            const deltaY = currentY.current - startY.current;

            // Only allow downward swipes to close
            if (deltaY > 0) {
                const drawer = drawerRef.current;
                if (drawer) {
                    drawer.style.transform = `translateY(${deltaY}px)`;
                }
            }
        }
    };

    const handleTouchEnd = () => {
        if (position === 'bottom') {
            const deltaY = currentY.current - startY.current;
            const drawer = drawerRef.current;

            if (drawer) {
                // Close if swiped down more than 100px
                if (deltaY > 100) {
                    onClose();
                } else {
                    // Snap back to position
                    drawer.style.transform = 'translateY(0)';
                }
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="mobile-drawer-overlay fixed inset-0 z-50">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
                onClick={onClose}
            />

            {/* Drawer */}
            <div
                ref={drawerRef}
                className={`absolute bg-white shadow-2xl transition-transform duration-300 ease-out ${
                    position === 'bottom'
                        ? 'bottom-0 left-0 right-0 rounded-t-2xl'
                        : position === 'top'
                          ? 'left-0 right-0 top-0 rounded-b-2xl'
                          : position === 'left'
                            ? 'bottom-0 left-0 top-0 w-80 rounded-r-2xl'
                            : 'bottom-0 right-0 top-0 w-80 rounded-l-2xl'
                }`}
                style={{
                    height:
                        position === 'bottom' || position === 'top'
                            ? height
                            : '100vh',
                    maxHeight: '90vh',
                }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                tabIndex={-1}
            >
                {/* Handle bar for swipe indication */}
                {(position === 'bottom' || position === 'top') && (
                    <div
                        className={`flex justify-center ${position === 'bottom' ? 'pt-3' : 'pb-3'}`}
                    >
                        <div className="h-1 w-12 rounded-full bg-gray-300"></div>
                    </div>
                )}

                {/* Header */}
                <div
                    className={`flex items-center justify-between border-b border-gray-200 p-4 ${
                        position === 'bottom'
                            ? ''
                            : position === 'top'
                              ? 'mt-3'
                              : ''
                    }`}
                >
                    <h2 className="text-lg font-semibold text-gray-900">
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
                        aria-label="Close drawer"
                    >
                        ✕
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto overscroll-contain">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default MobileDrawer;
