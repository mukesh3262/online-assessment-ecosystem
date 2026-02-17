import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Modal from '@/Components/Admin/Modals/Modal';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import { useEffect, useRef, useState } from 'react';

// Import CropperJS directly 
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';

export default function ImageCropper({
    onImageChange = () => {},
    currentImage = '',
    accept = 'image/*',
    aspectRatio = 177/50, // Default to logo ratio
    cropTitle = 'Crop Image',
    ...props
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(currentImage);
    const imageRef = useRef(null);
    const cropperRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        setPreviewImage(currentImage);
    }, [currentImage]);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setSelectedImage(event.target.result);
                setIsModalOpen(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const initializeCropper = async () => {
        if (imageRef.current && selectedImage && !cropperRef.current) {
            try {
                // Cropper is already imported, so we can use it directly
                
                // Wait for image to load completely
                const img = imageRef.current;
                if (img.complete && img.naturalHeight !== 0) {
                    createCropper();
                } else {
                    img.onload = createCropper;
                    img.onerror = () => console.error('Image failed to load');
                }
                
            } catch (error) {
                console.error('Failed to initialize cropper:', error);
            }
        }
    };

    const createCropper = () => {
        if (imageRef.current && !cropperRef.current) {
            console.log('Creating cropper instance...');
            
            cropperRef.current = new Cropper(imageRef.current, {
                aspectRatio: NaN, // No aspect ratio restriction - free cropping
                viewMode: 0,
                dragMode: 'move',
                autoCropArea: 0.6,
                restore: false,
                guides: true,
                center: true,
                highlight: true,
                cropBoxMovable: true,
                cropBoxResizable: true,
                toggleDragModeOnDblclick: false,
                background: false,
                modal: false,
                responsive: true,
                checkOrientation: false,
                scalable: true,
                zoomable: true,
                wheelZoomRatio: 0.1,
                minCropBoxWidth: 50,
                minCropBoxHeight: 50,
                ready: function() {
                    console.log('Cropper ready and functional!');
                },
                crop: function(event) {
                    console.log('Cropping:', event.detail);
                },
            });
        }
    };

    const destroyCropper = () => {
        if (cropperRef.current) {
            cropperRef.current.destroy();
            cropperRef.current = null;
        }
    };

    const handleCrop = () => {
        if (cropperRef.current && typeof cropperRef.current.getCroppedCanvas === 'function') {
            try {
                console.log('Attempting to crop image...');
                
                // Get cropped canvas
                const canvas = cropperRef.current.getCroppedCanvas({
                    maxWidth: 800,
                    maxHeight: 800,
                    fillColor: 'transparent',
                    imageSmoothingEnabled: true,
                    imageSmoothingQuality: 'high',
                });

                if (canvas) {
                    canvas.toBlob((blob) => {
                        if (blob) {
                            // Create a file from the blob
                            const fileName = `cropped_logo_${Date.now()}.png`;
                            const croppedFile = new File([blob], fileName, {
                                type: 'image/png',
                                lastModified: Date.now(),
                            });

                            // Update preview
                            const previewUrl = canvas.toDataURL('image/png', 0.9);
                            setPreviewImage(previewUrl);

                            // Send cropped file to parent
                            onImageChange(croppedFile);

                            console.log('Crop successful, file created:', fileName);

                            // Close modal and cleanup
                            handleCancel();
                        } else {
                            console.error('Failed to create blob from canvas');
                        }
                    }, 'image/png', 0.9);
                } else {
                    console.error('Failed to get cropped canvas');
                }
            } catch (error) {
                console.error('Error during cropping:', error);
            }
        } else {
            console.error('Cropper not ready - cropperRef.current is null or getCroppedCanvas method not available');
            alert('Image cropper is not ready yet. Please wait a moment and try again.');
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        destroyCropper();
        setSelectedImage(null);
        
        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleOpenFileDialog = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    // Initialize cropper when modal opens
    useEffect(() => {
        if (isModalOpen && selectedImage) {
            // Longer delay to ensure image is fully rendered and DOM is ready
            const timer = setTimeout(initializeCropper, 500);
            return () => clearTimeout(timer);
        }
        return () => destroyCropper();
    }, [isModalOpen, selectedImage]);

    return (
        <>
            <div className="flex items-center justify-center">
                <div className="relative">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={accept}
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                        {...props}
                    />
                    
                    <div 
                        onClick={handleOpenFileDialog}
                        className="cursor-pointer group"
                    >
                        {previewImage ? (
                            <div className="relative">
                                <img
                                    src={previewImage}
                                    alt="Preview"
                                    className="h-20 w-auto max-w-[200px] rounded-lg border-2 border-gray-300 object-contain shadow-sm group-hover:border-blue-400"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-lg transition-all">
                                    <FontAwesomeIcon
                                        icon="fas fa-crop"
                                        className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-xl"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="flex h-20 w-40 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-center text-gray-500 hover:border-blue-400 transition-colors">
                                <div className="text-center">
                                    <FontAwesomeIcon icon="fas fa-image" className="text-2xl mb-1" />
                                    <div className="text-xs">Click to upload & crop</div>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    {previewImage && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setPreviewImage('');
                                onImageChange(null);
                            }}
                            className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                            title="Remove image"
                        >
                            <FontAwesomeIcon icon="fas fa-times" className="text-xs" />
                        </button>
                    )}
                </div>
            </div>

            {/* Cropper Modal */}
            <Modal
                show={isModalOpen}
                maxWidth="7xl"
                onClose={handleCancel}
            >
                <div className="relative">
                    {/* Header */}
                    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                                <FontAwesomeIcon icon="fas fa-crop" className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {cropTitle}
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Adjust and crop your image to your preferred size
                                </p>
                            </div>
                        </div>
                        
                        <button
                            onClick={handleCancel}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
                        >
                            <FontAwesomeIcon icon="fas fa-times" className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Cropper Content - Full Modal Area */}
                    <div className="h-[calc(100vh-200px)] min-h-[600px] p-6">
                        <div className="h-full w-full flex items-center justify-center">
                            <div className="h-full w-full max-w-none">
                                {selectedImage && (
                                    <img
                                        ref={imageRef}
                                        src={selectedImage}
                                        alt="Crop preview"
                                        className="max-w-full max-h-full block"
                                        style={{ 
                                            display: 'block',
                                            maxWidth: '100%',
                                            maxHeight: '100%',
                                            width: 'auto',
                                            height: 'auto'
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="sticky bottom-0 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-500">
                                Drag to move • Corners to resize • Scroll to zoom
                            </div>
                            <div className="flex gap-3">
                                <SecondaryButton onClick={handleCancel}>
                                    Cancel
                                </SecondaryButton>
                                <PrimaryButton onClick={handleCrop}>
                                    <FontAwesomeIcon icon="fas fa-check" className="mr-2" />
                                    Crop & Use Image
                                </PrimaryButton>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>
        </>
    );
}