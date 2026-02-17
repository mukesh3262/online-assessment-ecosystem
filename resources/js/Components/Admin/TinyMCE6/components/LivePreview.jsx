import { useEffect, useRef, useState } from 'react';

const LivePreview = ({
    latex,
    onError = () => {},
    className = '',
    showGrid = false,
    allowZoom = true,
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const imgRef = useRef(null);
    const containerRef = useRef(null);

    // Reset states when latex changes
    useEffect(() => {
        if (latex) {
            setIsLoading(true);
            setHasError(false);
        } else {
            setIsLoading(false);
            setHasError(false);
        }
    }, [latex]);

    const handleImageLoad = (e) => {
        setIsLoading(false);
        setHasError(false);
        setImageSize({
            width: e.target.naturalWidth,
            height: e.target.naturalHeight,
        });
    };

    const handleImageError = () => {
        setIsLoading(false);
        setHasError(true);
        onError(true);
    };

    const zoomIn = () => {
        setZoom((prev) => Math.min(prev + 0.2, 3));
    };

    const zoomOut = () => {
        setZoom((prev) => Math.max(prev - 0.2, 0.5));
    };

    const resetZoom = () => {
        setZoom(1);
    };

    const copyImageUrl = () => {
        if (latex) {
            const imageUrl = `https://latex.codecogs.com/svg.image?${encodeURIComponent(latex)}`;
            navigator.clipboard
                .writeText(imageUrl)
                .then(() => {
                    // Show brief success feedback
                    const button = document.activeElement;
                    if (button) {
                        const originalText = button.innerHTML;
                        button.innerHTML =
                            '<span class="text-base md:text-sm text-green-600">✓</span>';
                        button.classList.add('bg-green-50', 'border-green-200');
                        setTimeout(() => {
                            button.innerHTML = originalText;
                            button.classList.remove(
                                'bg-green-50',
                                'border-green-200',
                            );
                        }, 1000);
                    }
                    console.log('Image URL copied to clipboard');
                })
                .catch(() => {
                    // Show error feedback
                    const button = document.activeElement;
                    if (button) {
                        const originalText = button.innerHTML;
                        button.innerHTML =
                            '<span class="text-base md:text-sm text-red-600">✕</span>';
                        button.classList.add('bg-red-50', 'border-red-200');
                        setTimeout(() => {
                            button.innerHTML = originalText;
                            button.classList.remove(
                                'bg-red-50',
                                'border-red-200',
                            );
                        }, 1000);
                    }
                });
        }
    };

    const downloadImage = () => {
        if (latex && imgRef.current) {
            const link = document.createElement('a');
            link.href = imgRef.current.src;
            link.download = 'equation.svg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    if (!latex) {
        return (
            <div className={`live-preview ${className}`}>
                <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100">
                    <div className="p-8 text-center">
                        <div className="mb-4">
                            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                                <span className="text-3xl">🎯</span>
                            </div>
                            <h3 className="mb-2 text-lg font-semibold text-gray-700">
                                Ready to Create
                            </h3>
                            <p className="mb-4 text-sm text-gray-500">
                                Your equation will appear here as you type
                            </p>
                        </div>

                        <div className="space-y-2 text-xs text-gray-500">
                            <div className="flex items-center justify-center space-x-2">
                                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                                <span>Live LaTeX rendering</span>
                            </div>
                            <div className="flex items-center justify-center space-x-2">
                                <span className="h-2 w-2 rounded-full bg-blue-400"></span>
                                <span>Zoom & download support</span>
                            </div>
                            <div className="flex items-center justify-center space-x-2">
                                <span className="h-2 w-2 rounded-full bg-purple-400"></span>
                                <span>Error detection</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* Enhanced Header with Controls */}
            {allowZoom && (
                <div className="flex items-center justify-between rounded-t-lg border-b border-gray-200 bg-gray-50/80 p-3 backdrop-blur-sm">
                    <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-700">
                            Preview
                        </span>
                        {imageSize.width > 0 && (
                            <span className="hidden rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-500 sm:inline-flex">
                                {imageSize.width} × {imageSize.height}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center space-x-2">
                        {/* Mobile-friendly Zoom Controls */}
                        <div className="flex items-center rounded-lg border border-gray-300 bg-white shadow-sm">
                            <button
                                onClick={zoomOut}
                                className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-l-lg text-gray-600 transition-colors duration-150 hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100 md:h-8 md:w-8"
                                title="Zoom Out (−)"
                                disabled={zoom <= 0.5}
                            >
                                <span className="text-base font-medium md:text-sm">
                                    −
                                </span>
                            </button>
                            <button
                                onClick={resetZoom}
                                className="h-10 min-w-[3rem] touch-manipulation border-x border-gray-200 px-3 text-xs font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100 md:h-8"
                                title="Reset Zoom (100%)"
                            >
                                {Math.round(zoom * 100)}%
                            </button>
                            <button
                                onClick={zoomIn}
                                className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-r-lg text-gray-600 transition-colors duration-150 hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100 md:h-8 md:w-8"
                                title="Zoom In (+)"
                                disabled={zoom >= 3}
                            >
                                <span className="text-base font-medium md:text-sm">
                                    +
                                </span>
                            </button>
                        </div>

                        {/* Mobile-friendly Action Controls */}
                        <div className="flex items-center space-x-1">
                            <button
                                onClick={copyImageUrl}
                                className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 shadow-sm transition-all duration-150 hover:bg-gray-50 hover:text-gray-900 hover:shadow active:bg-gray-100 md:h-8 md:w-8"
                                title="Copy Image URL"
                            >
                                <span className="text-base md:text-sm">📋</span>
                            </button>
                            <button
                                onClick={downloadImage}
                                className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 shadow-sm transition-all duration-150 hover:bg-gray-50 hover:text-gray-900 hover:shadow active:bg-gray-100 md:h-8 md:w-8"
                                title="Download as SVG"
                            >
                                <span className="text-base md:text-sm">📥</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div
                className={`live-preview relative ${className}`}
                ref={containerRef}
            >
                <div
                    className={`${allowZoom ? 'rounded-b-lg' : 'rounded-lg'} relative flex-1 overflow-hidden border border-gray-300 bg-white`}
                    style={{
                        backgroundImage: showGrid
                            ? `
                        linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)
                    `
                            : 'none',
                        backgroundSize: showGrid ? '20px 20px' : 'auto',
                    }}
                >
                    {/* Enhanced Loading state */}
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-white/95 backdrop-blur-sm">
                            <div className="text-center">
                                <div className="relative mb-3">
                                    <div className="border-3 mx-auto h-10 w-10 animate-spin rounded-full border-blue-200 border-t-blue-500"></div>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="h-2 w-2 animate-pulse rounded-full bg-blue-500"></div>
                                    </div>
                                </div>
                                <div className="mb-1 text-sm font-medium text-gray-700">
                                    Rendering equation...
                                </div>
                                <div className="text-xs text-gray-500">
                                    Please wait
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Enhanced Error state */}
                    {hasError && (
                        <div
                            className="flex items-center justify-center p-6"
                            style={{ minHeight: '240px' }}
                        >
                            <div className="max-w-md text-center">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border-2 border-red-200 bg-red-50">
                                    <span className="text-xl text-red-500">
                                        ⚠
                                    </span>
                                </div>

                                <h3 className="mb-2 text-base font-semibold text-red-700">
                                    Rendering Failed
                                </h3>
                                <p className="mb-3 text-sm text-red-600">
                                    LaTeX syntax error detected
                                </p>

                                <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3">
                                    <div className="max-h-16 overflow-y-auto break-all font-mono text-xs text-red-800">
                                        {latex}
                                    </div>
                                </div>

                                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-left">
                                    <div className="mb-2 text-xs font-medium text-amber-800">
                                        💡 Quick fixes:
                                    </div>
                                    <ul className="space-y-1 text-xs text-amber-700">
                                        <li>• Check for unmatched braces {}</li>
                                        <li>• Ensure commands start with \\</li>
                                        <li>• Verify command spelling</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Enhanced Image preview */}
                    {!hasError && (
                        <div
                            className="flex items-center justify-center"
                            style={{ minHeight: '240px', maxHeight: '400px' }}
                        >
                            <div
                                className="relative"
                                style={{
                                    transform: `scale(${zoom})`,
                                    transformOrigin: 'center',
                                    transition: 'transform 0.2s ease',
                                }}
                            >
                                <img
                                    ref={imgRef}
                                    src={`https://latex.codecogs.com/svg.image?${encodeURIComponent(latex)}`}
                                    alt="LaTeX Preview"
                                    onLoad={handleImageLoad}
                                    onError={handleImageError}
                                    className="max-w-none drop-shadow-sm"
                                    style={{
                                        filter: isLoading
                                            ? 'blur(2px) opacity(0.5)'
                                            : 'none',
                                        transition: 'filter 0.2s ease',
                                    }}
                                />

                                {/* Subtle border around equation */}
                                {!isLoading && (
                                    <div
                                        className="pointer-events-none absolute inset-0 rounded border border-gray-100"
                                        style={{
                                            transform: 'scale(1.05)',
                                            opacity: 0.5,
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Compact Info Footer */}
                {!allowZoom && imageSize.width > 0 && !hasError && (
                    <div className="rounded-b-lg border-t border-gray-200 bg-gray-50 px-3 py-2">
                        <div className="flex items-center justify-center space-x-4 text-xs text-gray-600">
                            <span className="flex items-center space-x-1">
                                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                                <span>
                                    {imageSize.width} × {imageSize.height}
                                </span>
                            </span>
                            <span className="h-3 w-px bg-gray-300"></span>
                            <span>{latex.length} characters</span>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default LivePreview;
