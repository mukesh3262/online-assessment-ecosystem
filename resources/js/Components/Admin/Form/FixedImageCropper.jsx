import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Modal from '@/Components/Admin/Modals/Modal';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import { useEffect, useRef, useState, useCallback } from 'react';
import Cropper from 'cropperjs';

// CropperJS v2 is CSS-free and creates UI elements dynamically
// We'll add custom styles for better visibility

export default function FixedImageCropper({
    onImageChange = () => {},
    currentImage = '',
    accept = 'image/*',
    aspectRatio = 177/50,
    cropTitle = 'Crop Image',
    ...props
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(currentImage);
    const [cropperInstance, setCropperInstance] = useState(null);
    const [isCropperReady, setIsCropperReady] = useState(false);
    const [loadingCropper, setLoadingCropper] = useState(false);
    const [cropperError, setCropperError] = useState(null);
    const imageRef = useRef(null);
    const fileInputRef = useRef(null);
    const cropperRef = useRef(null);

    // Debug logging helper
    const debugLog = useCallback((message, data = null) => {
        const timestamp = new Date().toISOString();
        console.log(`[FixedImageCropper ${timestamp}] ${message}`, data || '');
    }, []);

    useEffect(() => {
        debugLog('Component mounted/updated', {
            currentImage: currentImage ? 'has image' : 'no image',
            aspectRatio
        });
        setPreviewImage(currentImage);
    }, [currentImage, aspectRatio]);

    const handleFileSelect = (e) => {
        debugLog('File select triggered');
        const file = e.target.files[0];
        
        if (file) {
            debugLog('File selected', {
                name: file.name,
                type: file.type,
                size: `${(file.size / 1024 / 1024).toFixed(2)} MB`
            });

            if (!file.type.startsWith('image/')) {
                debugLog('Invalid file type', { type: file.type });
                alert('Please select a valid image file.');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                debugLog('File too large', { size: file.size });
                alert('File size must be less than 5MB.');
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                debugLog('File read successfully');
                setSelectedImage(event.target.result);
                setIsModalOpen(true);
                setLoadingCropper(true);
                setCropperError(null);
            };
            reader.onerror = (error) => {
                debugLog('File read error', error);
                alert('Failed to read the file. Please try again.');
            };
            reader.readAsDataURL(file);
        }
    };

    const initializeCropper = useCallback(() => {
        debugLog('Initializing cropper', {
            hasImage: !!selectedImage,
            hasImageRef: !!imageRef.current,
            imageComplete: imageRef.current?.complete,
            imageWidth: imageRef.current?.width,
            imageHeight: imageRef.current?.height,
            imageNaturalWidth: imageRef.current?.naturalWidth,
            imageNaturalHeight: imageRef.current?.naturalHeight
        });

        if (!selectedImage || !imageRef.current) {
            debugLog('Cannot initialize - missing requirements');
            return;
        }

        const img = imageRef.current;

        // Ensure image has dimensions
        if (!img.naturalWidth || !img.naturalHeight) {
            debugLog('Image has no natural dimensions yet, waiting...');
            return;
        }

        // Clean up existing cropper
        if (cropperRef.current) {
            debugLog('Destroying existing cropper instance');
            try {
                cropperRef.current.destroy();
                cropperRef.current = null;
                setCropperInstance(null);
                setIsCropperReady(false);
            } catch (error) {
                debugLog('Error destroying cropper', error);
            }
        }
        
        try {
            debugLog('Creating new Cropper instance with dimensions', {
                naturalWidth: img.naturalWidth,
                naturalHeight: img.naturalHeight,
                displayWidth: img.width,
                displayHeight: img.height
            });
            
            // Add custom styles for CropperJS v2
            const style = document.createElement('style');
            style.textContent = `
                .cropper-container {
                    position: relative;
                    width: 100%;
                    height: 100%;
                    overflow: hidden;
                    user-select: none;
                }
                .cropper-canvas {
                    position: absolute;
                    top: 0;
                    left: 0;
                }
                .cropper-crop-box {
                    position: absolute;
                    border: 2px solid #39f;
                    box-sizing: border-box;
                }
                .cropper-view-box {
                    display: block;
                    overflow: hidden;
                    width: 100%;
                    height: 100%;
                    outline: 1px solid #39f;
                    outline-color: rgba(51, 153, 255, 0.75);
                }
                .cropper-dashed {
                    position: absolute;
                    display: block;
                    opacity: 0.5;
                    border: 0 dashed #eee;
                }
                .cropper-dashed.dashed-h {
                    top: 33.33333%;
                    left: 0;
                    width: 100%;
                    height: 33.33333%;
                    border-top-width: 1px;
                    border-bottom-width: 1px;
                }
                .cropper-dashed.dashed-v {
                    top: 0;
                    left: 33.33333%;
                    width: 33.33333%;
                    height: 100%;
                    border-right-width: 1px;
                    border-left-width: 1px;
                }
                .cropper-center {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    display: block;
                    width: 0;
                    height: 0;
                    opacity: 0.75;
                }
                .cropper-center::before,
                .cropper-center::after {
                    position: absolute;
                    display: block;
                    content: ' ';
                    background-color: #eee;
                }
                .cropper-center::before {
                    top: 0;
                    left: -3px;
                    width: 7px;
                    height: 1px;
                }
                .cropper-center::after {
                    top: -3px;
                    left: 0;
                    width: 1px;
                    height: 7px;
                }
                .cropper-face,
                .cropper-line,
                .cropper-point {
                    position: absolute;
                    display: block;
                    width: 100%;
                    height: 100%;
                    opacity: 0.1;
                }
                .cropper-face {
                    top: 0;
                    left: 0;
                    background-color: #fff;
                }
                .cropper-line {
                    background-color: #39f;
                }
                .cropper-line.line-e {
                    top: 0;
                    right: -3px;
                    width: 5px;
                    cursor: ew-resize;
                }
                .cropper-line.line-n {
                    top: -3px;
                    left: 0;
                    height: 5px;
                    cursor: ns-resize;
                }
                .cropper-line.line-w {
                    top: 0;
                    left: -3px;
                    width: 5px;
                    cursor: ew-resize;
                }
                .cropper-line.line-s {
                    bottom: -3px;
                    left: 0;
                    height: 5px;
                    cursor: ns-resize;
                }
                .cropper-point {
                    width: 5px;
                    height: 5px;
                    opacity: 0.75;
                    background-color: #39f;
                }
                .cropper-point.point-e {
                    top: 50%;
                    right: -3px;
                    margin-top: -3px;
                    cursor: ew-resize;
                }
                .cropper-point.point-n {
                    top: -3px;
                    left: 50%;
                    margin-left: -3px;
                    cursor: ns-resize;
                }
                .cropper-point.point-w {
                    top: 50%;
                    left: -3px;
                    margin-top: -3px;
                    cursor: ew-resize;
                }
                .cropper-point.point-s {
                    bottom: -3px;
                    left: 50%;
                    margin-left: -3px;
                    cursor: ns-resize;
                }
                .cropper-point.point-ne {
                    top: -3px;
                    right: -3px;
                    cursor: nesw-resize;
                }
                .cropper-point.point-nw {
                    top: -3px;
                    left: -3px;
                    cursor: nwse-resize;
                }
                .cropper-point.point-sw {
                    bottom: -3px;
                    left: -3px;
                    cursor: nesw-resize;
                }
                .cropper-point.point-se {
                    right: -3px;
                    bottom: -3px;
                    width: 20px;
                    height: 20px;
                    cursor: nwse-resize;
                    opacity: 1;
                }
                .cropper-point.point-se::before {
                    position: absolute;
                    right: -50%;
                    bottom: -50%;
                    display: block;
                    width: 200%;
                    height: 200%;
                    content: ' ';
                    opacity: 0;
                    background-color: #39f;
                }
                .cropper-invisible {
                    opacity: 0;
                }
                .cropper-bg {
                    background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQAQMAAAAlPW0iAAAAA3NCSVQICAjb4U/gAAAABlBMVEXMzMz////TjRV2AAAACXBIWXMAAArrAAAK6wGCiw1aAAAAHHRFWHRTb2Z0d2FyZQBBZG9iZSBGaXJld29ya3MgQ1M26LyyjAAAABFJREFUCJlj+M/AgBVhF/0PAH6/D/HkDxOGAAAAAElFTkSuQmCC');
                }
                .cropper-hide {
                    position: absolute;
                    display: block;
                    width: 0;
                    height: 0;
                }
                .cropper-hidden {
                    display: none !important;
                }
                .cropper-move {
                    cursor: move;
                }
                .cropper-crop {
                    cursor: crosshair;
                }
                .cropper-disabled .cropper-drag-box,
                .cropper-disabled .cropper-face,
                .cropper-disabled .cropper-line,
                .cropper-disabled .cropper-point {
                    cursor: not-allowed;
                }
            `;
            
            // Append styles to head if not already present
            if (!document.getElementById('cropper-custom-styles')) {
                style.id = 'cropper-custom-styles';
                document.head.appendChild(style);
            }
            
            const newCropper = new Cropper(img, {
                aspectRatio: aspectRatio,
                viewMode: 1, // Restrict crop box within the canvas
                dragMode: 'move',
                autoCropArea: 0.9,
                restore: false,
                guides: true,
                center: true,
                highlight: true,
                cropBoxMovable: true,
                cropBoxResizable: true,
                toggleDragModeOnDblclick: false,
                minContainerWidth: 300,
                minContainerHeight: 200,
                responsive: true,
                modal: true,
                background: true,
                rotatable: false,
                scalable: true,
                zoomable: true,
                zoomOnTouch: true,
                zoomOnWheel: true,
                ready: function() {
                    debugLog('Cropper ready event fired');
                    setIsCropperReady(true);
                    setLoadingCropper(false);
                    setCropperError(null);
                    
                    // Get cropper info for debugging
                    const cropData = this.getData();
                    const canvasData = this.getCanvasData();
                    const containerData = this.getContainerData();
                    
                    debugLog('Cropper initialized successfully', {
                        cropData,
                        canvasData,
                        containerData
                    });
                },
                crop: function(event) {
                    // Optional: Add crop event logging
                    // debugLog('Crop event', event.detail);
                },
                error: function(error) {
                    debugLog('Cropper error event', error);
                    setCropperError('Failed to initialize cropper');
                    setLoadingCropper(false);
                }
            });
            
            cropperRef.current = newCropper;
            setCropperInstance(newCropper);
            debugLog('Cropper instance created and stored');
            
        } catch (error) {
            debugLog('Failed to create cropper', error);
            console.error('Cropper initialization error:', error);
            setCropperError(`Failed to initialize cropper: ${error.message}`);
            setLoadingCropper(false);
            setIsCropperReady(false);
        }
    }, [selectedImage, aspectRatio]);

    useEffect(() => {
        if (isModalOpen && selectedImage && imageRef.current) {
            debugLog('Modal opened with image, setting up cropper');
            
            const img = imageRef.current;
            let retryCount = 0;
            const maxRetries = 5;
            let retryTimer = null;
            
            const tryInitialize = () => {
                if (!img || !isModalOpen) {
                    debugLog('Image or modal no longer available, aborting initialization');
                    return;
                }
                
                // Check if image has loaded and has dimensions
                if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
                    debugLog('Image ready with dimensions, initializing cropper', {
                        naturalWidth: img.naturalWidth,
                        naturalHeight: img.naturalHeight,
                        retryCount
                    });
                    
                    // Use requestAnimationFrame to ensure DOM is ready
                    requestAnimationFrame(() => {
                        initializeCropper();
                    });
                } else if (retryCount < maxRetries) {
                    retryCount++;
                    debugLog(`Image not ready, retry ${retryCount}/${maxRetries}`);
                    retryTimer = setTimeout(tryInitialize, 200);
                } else {
                    debugLog('Max retries reached, image failed to load properly');
                    setCropperError('Image failed to load properly. Please try again.');
                    setLoadingCropper(false);
                }
            };
            
            // Set up load handlers
            const handleLoad = () => {
                debugLog('Image onload event fired');
                tryInitialize();
            };
            
            const handleError = (error) => {
                debugLog('Image load error', error);
                setCropperError('Failed to load image');
                setLoadingCropper(false);
            };
            
            img.addEventListener('load', handleLoad);
            img.addEventListener('error', handleError);
            
            // Start initialization attempt
            tryInitialize();
            
            // Cleanup
            return () => {
                if (retryTimer) {
                    clearTimeout(retryTimer);
                }
                
                img.removeEventListener('load', handleLoad);
                img.removeEventListener('error', handleError);
                
                if (cropperRef.current) {
                    debugLog('Cleaning up cropper instance');
                    try {
                        cropperRef.current.destroy();
                        cropperRef.current = null;
                        setCropperInstance(null);
                        setIsCropperReady(false);
                    } catch (error) {
                        debugLog('Error during cleanup', error);
                    }
                }
            };
        }
    }, [isModalOpen, selectedImage, initializeCropper]);

    const handleCrop = () => {
        debugLog('Crop button clicked', {
            hasCropper: !!cropperRef.current,
            isCropperReady
        });

        if (!cropperRef.current || !isCropperReady) {
            debugLog('Cropper not ready for cropping');
            alert('Cropper is not ready. Please wait or try again.');
            return;
        }

        try {
            debugLog('Getting cropped canvas');
            
            const cropData = cropperRef.current.getData();
            debugLog('Crop data', cropData);
            
            const canvas = cropperRef.current.getCroppedCanvas({
                maxWidth: 800,
                maxHeight: 800,
                fillColor: 'transparent',
                imageSmoothingEnabled: true,
                imageSmoothingQuality: 'high',
            });

            if (!canvas) {
                debugLog('Failed to get canvas');
                alert('Failed to get cropped image. Please try again.');
                return;
            }

            debugLog('Canvas obtained, converting to blob');
            
            canvas.toBlob((blob) => {
                if (blob) {
                    debugLog('Blob created successfully', {
                        size: `${(blob.size / 1024).toFixed(2)} KB`,
                        type: blob.type
                    });
                    
                    const fileName = `cropped_image_${Date.now()}.png`;
                    const croppedFile = new File([blob], fileName, {
                        type: 'image/png',
                        lastModified: Date.now(),
                    });

                    const dataUrl = canvas.toDataURL('image/png', 0.9);
                    setPreviewImage(dataUrl);
                    onImageChange(croppedFile);
                    
                    debugLog('Image cropped and processed successfully');
                    handleClose();
                } else {
                    debugLog('Failed to create blob');
                    alert('Failed to process image. Please try again.');
                }
            }, 'image/png', 0.9);
        } catch (error) {
            debugLog('Cropping error', error);
            console.error('Cropping error:', error);
            alert(`Error cropping image: ${error.message}`);
        }
    };

    const handleClose = () => {
        debugLog('Closing modal');
        
        setIsModalOpen(false);
        setSelectedImage(null);
        setIsCropperReady(false);
        setLoadingCropper(false);
        setCropperError(null);
        
        if (cropperRef.current) {
            try {
                cropperRef.current.destroy();
                cropperRef.current = null;
                setCropperInstance(null);
            } catch (error) {
                debugLog('Error destroying cropper on close', error);
            }
        }
        
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        
        debugLog('Modal closed and state reset');
    };

    return (
        <div {...props}>
            {previewImage && (
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Image
                    </label>
                    <img 
                        src={previewImage} 
                        alt="Current" 
                        className="max-w-xs h-auto border border-gray-300 rounded-lg"
                        onError={(e) => {
                            debugLog('Preview image load error');
                            e.target.style.display = 'none';
                        }}
                    />
                </div>
            )}

            <div className="mb-4">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={accept}
                    onChange={handleFileSelect}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="mt-1 text-sm text-gray-500">
                    Upload an image to crop and resize it. Maximum file size: 5MB.
                </p>
            </div>

            <Modal show={isModalOpen} onClose={handleClose} maxWidth="4xl">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">
                            {cropTitle}
                        </h3>
                        <button
                            onClick={handleClose}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <FontAwesomeIcon icon="fas fa-times" className="text-xl" />
                        </button>
                    </div>

                    {selectedImage && (
                        <div className="space-y-6">
                            <div className="bg-gray-50 p-4 rounded-lg relative">
                                {loadingCropper && (
                                    <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
                                        <div className="text-center">
                                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                                            <p className="mt-2 text-sm text-gray-600">Initializing cropper...</p>
                                        </div>
                                    </div>
                                )}
                                
                                {cropperError && (
                                    <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-10 rounded-lg">
                                        <div className="text-center p-4">
                                            <FontAwesomeIcon icon="fas fa-exclamation-triangle" className="text-3xl text-red-500 mb-2" />
                                            <p className="text-sm text-red-600">{cropperError}</p>
                                            <button
                                                onClick={() => {
                                                    setCropperError(null);
                                                    setLoadingCropper(true);
                                                    setTimeout(initializeCropper, 100);
                                                }}
                                                className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                                            >
                                                Retry
                                            </button>
                                        </div>
                                    </div>
                                )}
                                
                                {/* Wrapper with explicit dimensions for cropper */}
                                <div className="cropper-container-wrapper relative" style={{ 
                                    minHeight: '300px',
                                    maxHeight: '500px',
                                    overflow: 'hidden',
                                    backgroundColor: '#f3f4f6',
                                    borderRadius: '0.5rem'
                                }}>
                                    <img
                                        ref={imageRef}
                                        src={selectedImage}
                                        alt="Crop preview"
                                        className="max-w-full"
                                        style={{ 
                                            display: 'block',
                                            maxHeight: '500px',
                                            width: 'auto',
                                            margin: '0 auto',
                                            opacity: loadingCropper ? 0 : 1,
                                            transition: 'opacity 0.3s ease'
                                        }}
                                        onError={(e) => {
                                            debugLog('Source image load error in modal');
                                            setCropperError('Failed to load image');
                                            setLoadingCropper(false);
                                        }}
                                        onLoad={(e) => {
                                            debugLog('Image loaded in DOM', {
                                                width: e.target.width,
                                                height: e.target.height,
                                                naturalWidth: e.target.naturalWidth,
                                                naturalHeight: e.target.naturalHeight
                                            });
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="font-medium text-blue-900 mb-2">How to crop:</h4>
                                <ul className="text-sm text-blue-800 space-y-1">
                                    <li>• Drag the crop box to move it</li>
                                    <li>• Drag the corners to resize the crop area</li>
                                    <li>• Scroll to zoom in/out on the image</li>
                                    <li>• Double-click to toggle between move and crop modes</li>
                                </ul>
                                {!isCropperReady && !cropperError && (
                                    <p className="mt-2 text-xs text-blue-600">
                                        <FontAwesomeIcon icon="fas fa-info-circle" className="mr-1" />
                                        Cropper is initializing...
                                    </p>
                                )}
                                {isCropperReady && (
                                    <p className="mt-2 text-xs text-green-600">
                                        <FontAwesomeIcon icon="fas fa-check-circle" className="mr-1" />
                                        Cropper is ready! You can now adjust the crop area.
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <SecondaryButton onClick={handleClose}>
                                    Cancel
                                </SecondaryButton>
                                <PrimaryButton 
                                    onClick={handleCrop}
                                    disabled={!isCropperReady || loadingCropper || !!cropperError}
                                    className={!isCropperReady || loadingCropper || !!cropperError ? 'opacity-50 cursor-not-allowed' : ''}
                                >
                                    <FontAwesomeIcon icon="fas fa-crop" className="mr-2" />
                                    {loadingCropper ? 'Initializing...' : 'Apply Crop'}
                                </PrimaryButton>
                            </div>

                            {/* Debug Panel - Remove in production */}
                            {process.env.NODE_ENV === 'development' && (
                                <div className="mt-4 p-3 bg-gray-100 rounded text-xs">
                                    <h5 className="font-semibold mb-1">Debug Info:</h5>
                                    <ul className="space-y-1 text-gray-600">
                                        <li>Modal Open: {isModalOpen ? 'Yes' : 'No'}</li>
                                        <li>Image Selected: {selectedImage ? 'Yes' : 'No'}</li>
                                        <li>Cropper Instance: {cropperInstance ? 'Created' : 'Not created'}</li>
                                        <li>Cropper Ready: {isCropperReady ? 'Yes' : 'No'}</li>
                                        <li>Loading: {loadingCropper ? 'Yes' : 'No'}</li>
                                        <li>Error: {cropperError || 'None'}</li>
                                        <li>Aspect Ratio: {aspectRatio}</li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
}