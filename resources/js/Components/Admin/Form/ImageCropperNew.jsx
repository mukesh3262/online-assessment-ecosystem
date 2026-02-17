import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Modal from '@/Components/Admin/Modals/Modal';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import { useEffect, useRef, useState } from 'react';

export default function ImageCropperNew({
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
    const [cropperInstance, setCropperInstance] = useState(null);
    const [isLibraryLoaded, setIsLibraryLoaded] = useState(false);
    const imageRef = useRef(null);
    const fileInputRef = useRef(null);

    // Load CropperJS library dynamically
    useEffect(() => {
        const loadCropperJS = async () => {
            try {
                // Dynamically import CropperJS
                const { default: Cropper } = await import('cropperjs');
                
                // Load CSS by creating a link tag
                if (!document.querySelector('link[href*="cropper.css"]')) {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/cropperjs/2.0.1/cropper.min.css';
                    document.head.appendChild(link);
                }
                
                // Store the constructor globally for use
                window.CropperJS = Cropper;
                setIsLibraryLoaded(true);
                console.log('CropperJS loaded successfully');
            } catch (error) {
                console.error('Failed to load CropperJS:', error);
                // Fallback: try loading from CDN
                try {
                    const script = document.createElement('script');
                    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/cropperjs/2.0.1/cropper.min.js';
                    script.onload = () => {
                        window.CropperJS = window.Cropper;
                        setIsLibraryLoaded(true);
                        console.log('CropperJS loaded from CDN');
                    };
                    document.head.appendChild(script);
                } catch (cdnError) {
                    console.error('Failed to load CropperJS from CDN:', cdnError);
                }
            }
        };

        if (!window.CropperJS) {
            loadCropperJS();
        } else {
            setIsLibraryLoaded(true);
        }
    }, []);

    useEffect(() => {
        setPreviewImage(currentImage);
    }, [currentImage]);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                alert('Please select a valid image file.');
                return;
            }

            // Validate file size (5MB max)
            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB.');
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                setSelectedImage(event.target.result);
                setIsModalOpen(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const initializeCropper = () => {
        if (!isLibraryLoaded || !window.CropperJS || !imageRef.current || !selectedImage) {
            console.log('Cropper initialization conditions not met:', {
                isLibraryLoaded,
                hasCropperJS: !!window.CropperJS,
                hasImageRef: !!imageRef.current,
                hasSelectedImage: !!selectedImage
            });
            return;
        }

        try {
            // Destroy existing cropper
            if (cropperInstance) {
                cropperInstance.destroy();
            }

            // Create new cropper instance
            const cropper = new window.CropperJS(imageRef.current, {
                aspectRatio: aspectRatio,
                viewMode: 1,
                dragMode: 'move',
                autoCropArea: 0.8,
                restore: false,
                guides: true,
                center: true,
                highlight: false,
                cropBoxMovable: true,
                cropBoxResizable: true,
                toggleDragModeOnDblclick: false,
                minCropBoxWidth: 100,
                minCropBoxHeight: 50,
                ready() {
                    console.log('Cropper initialized successfully');
                },
                cropstart() {
                    // console.log('Crop started');
                },
                cropmove() {
                    // console.log('Crop moving');
                },
                cropend() {
                    // console.log('Crop ended');
                },
            });

            setCropperInstance(cropper);
        } catch (error) {
            console.error('Failed to initialize cropper:', error);
            alert('Failed to initialize image cropper. Please try again.');
        }
    };

    const handleCrop = () => {
        if (!cropperInstance) {
            alert('Cropper is not ready. Please wait and try again.');
            return;
        }

        try {
            // Get cropped canvas
            const canvas = cropperInstance.getCroppedCanvas({
                maxWidth: 800,
                maxHeight: 800,
                fillColor: 'transparent',
                imageSmoothingEnabled: true,
                imageSmoothingQuality: 'high',
            });

            if (!canvas) {
                console.error('Failed to get cropped canvas');
                alert('Failed to crop image. Please try again.');
                return;
            }

            // Convert to blob
            canvas.toBlob((blob) => {
                if (!blob) {
                    console.error('Failed to create blob from canvas');
                    alert('Failed to process cropped image. Please try again.');
                    return;
                }

                // Create file from blob
                const fileName = `cropped_image_${Date.now()}.png`;
                const croppedFile = new File([blob], fileName, {
                    type: 'image/png',
                    lastModified: Date.now(),
                });

                // Update preview
                const previewUrl = canvas.toDataURL('image/png', 0.9);
                setPreviewImage(previewUrl);

                // Send to parent component
                onImageChange(croppedFile);

                console.log('Image cropped successfully:', fileName);
                
                // Close modal
                handleClose();
            }, 'image/png', 0.9);

        } catch (error) {
            console.error('Error during cropping:', error);
            alert('An error occurred while cropping the image. Please try again.');
        }
    };

    const handleClose = () => {
        setIsModalOpen(false);
        setSelectedImage(null);
        
        if (cropperInstance) {
            cropperInstance.destroy();
            setCropperInstance(null);
        }
        
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Initialize cropper when modal opens and image loads
    useEffect(() => {
        if (isModalOpen && selectedImage && imageRef.current) {
            // Wait for image to load completely
            const img = imageRef.current;
            
            const handleImageLoad = () => {
                // Small delay to ensure image is fully rendered
                setTimeout(initializeCropper, 100);
            };

            if (img.complete && img.naturalHeight !== 0) {
                handleImageLoad();
            } else {
                img.onload = handleImageLoad;
                img.onerror = () => {
                    console.error('Image failed to load');
                    alert('Failed to load image. Please try a different file.');
                };
            }
        }

        return () => {
            // Cleanup on unmount
            if (cropperInstance) {
                cropperInstance.destroy();
            }
        };
    }, [isModalOpen, selectedImage, isLibraryLoaded]);

    return (
        <div {...props}>
            {/* Current Image Preview */}
            {previewImage && (
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Image
                    </label>
                    <img 
                        src={previewImage} 
                        alt="Current" 
                        className="max-w-xs h-auto border border-gray-300 rounded-lg"
                    />
                </div>
            )}

            {/* File Input */}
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

            {/* Cropping Modal */}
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

                    {!isLibraryLoaded && (
                        <div className="text-center py-8">
                            <FontAwesomeIcon icon="fas fa-spinner" className="text-2xl text-blue-600 animate-spin mb-4" />
                            <p className="text-gray-600">Loading image editor...</p>
                        </div>
                    )}

                    {isLibraryLoaded && selectedImage && (
                        <div className="space-y-6">
                            {/* Cropping Area */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <img
                                    ref={imageRef}
                                    src={selectedImage}
                                    alt="Crop preview"
                                    className="max-w-full"
                                    style={{ maxHeight: '400px' }}
                                />
                            </div>

                            {/* Instructions */}
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="font-medium text-blue-900 mb-2">How to crop:</h4>
                                <ul className="text-sm text-blue-800 space-y-1">
                                    <li>• Drag the crop box to move it</li>
                                    <li>• Drag the corners to resize the crop area</li>
                                    <li>• Scroll to zoom in/out on the image</li>
                                </ul>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-end gap-3">
                                <SecondaryButton onClick={handleClose}>
                                    Cancel
                                </SecondaryButton>
                                <PrimaryButton 
                                    onClick={handleCrop}
                                    disabled={!cropperInstance}
                                >
                                    <FontAwesomeIcon icon="fas fa-crop" className="mr-2" />
                                    Apply Crop
                                </PrimaryButton>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
}