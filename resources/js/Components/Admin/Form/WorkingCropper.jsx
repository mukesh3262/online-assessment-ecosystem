import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Modal from '@/Components/Admin/Modals/Modal';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import { useEffect, useRef, useState } from 'react';
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';

export default function WorkingCropper({
    onImageChange = () => {},
    currentImage = '',
    accept = 'image/*',
    aspectRatio = null, // Allow free cropping by default
    cropTitle = 'Crop Image',
    ...props
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(currentImage);
    const [cropper, setCropper] = useState(null);
    const [isCropperReady, setIsCropperReady] = useState(false);
    const imageRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        setPreviewImage(currentImage);
    }, [currentImage]);

    // Function to initialize cropper (moved outside useEffect to be reusable)
    const initCropper = () => {
        if (!selectedImage || !imageRef.current) {
            console.log('🟡 Cannot initialize - missing requirements');
            return;
        }

        const img = imageRef.current;

        console.log('🟢 Attempting to initialize cropper');
        console.log('🟢 Image dimensions:', {
            width: img.width,
            height: img.height,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            complete: img.complete
        });

        // Ensure image has dimensions
        if (!img.naturalWidth || !img.naturalHeight) {
            console.log('🟡 Image has no natural dimensions yet');
            return;
        }

        // Destroy existing cropper first
        if (cropper) {
            console.log('🟡 Destroying existing cropper');
            cropper.destroy();
            setCropper(null);
            setIsCropperReady(false);
        }

        try {
            console.log('🟢 Creating Cropper instance with CropperJS v1 API');
            console.log('🟢 Using aspectRatio:', aspectRatio || 'free');

            const cropperInstance = new Cropper(img, {
                aspectRatio: aspectRatio || NaN, // NaN = free aspect ratio in v1
                viewMode: 1,
                dragMode: 'move',
                autoCropArea: 0.9,
                restore: false,
                guides: true,
                center: true,
                highlight: true,
                cropBoxMovable: true,
                cropBoxResizable: true,
                toggleDragModeOnDblclick: false,
                responsive: true,
                modal: true,
                background: true,
                autoCrop: true,
                movable: true,
                rotatable: false,
                scalable: true,
                zoomable: true,
                zoomOnTouch: true,
                zoomOnWheel: true,
                wheelZoomRatio: 0.1,
                ready() {
                    console.log('🎉 CropperJS v1 is ready!');
                    try {
                        console.log('🎉 Container data:', this.getContainerData());
                        console.log('🎉 Canvas data:', this.getCanvasData());
                        console.log('🎉 Crop box data:', this.getCropBoxData());
                    } catch (error) {
                        console.log('⚠️ Some data methods not available:', error.message);
                    }
                    setIsCropperReady(true);
                },
                crop(event) {
                    console.log('🔄 Crop event:', event.detail);
                }
            });

            console.log('🟢 CropperJS v1 instance created successfully:', cropperInstance);
            setCropper(cropperInstance);

        } catch (error) {
            console.error('❌ Failed to create cropper:', error);
            console.error('❌ Error details:', {
                message: error.message,
                stack: error.stack,
                selectedImage: !!selectedImage,
                imageRef: !!imageRef.current,
                aspectRatio: aspectRatio
            });
            alert(`Failed to initialize image cropper: ${error.message}`);
        }
    };

    const handleFileSelect = (e) => {
        console.log('🔵 File selection started');
        const file = e.target.files[0];
        if (file) {
            console.log('🔵 File selected:', file.name);
            
            if (!file.type.startsWith('image/')) {
                alert('Please select a valid image file.');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB.');
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                console.log('🔵 File read successfully, opening modal');
                setSelectedImage(event.target.result);
                setIsModalOpen(true);
                setIsCropperReady(false);
            };
            reader.readAsDataURL(file);
        }
    };

    // Initialize cropper when modal opens with image
    useEffect(() => {
        console.log('🟡 useEffect triggered:', {
            isModalOpen,
            hasSelectedImage: !!selectedImage,
            hasImageRef: !!imageRef.current
        });

        // CropperJS v1 CSS is imported above, no need for custom injection

        if (isModalOpen && selectedImage && imageRef.current) {
            console.log('🟡 Starting cropper initialization process');

            const img = imageRef.current;

            // Wait for image to be fully loaded
            if (img.complete && img.naturalWidth > 0) {
                console.log('🟢 Image already loaded, initializing immediately');
                // Small delay to ensure DOM is ready
                setTimeout(() => initCropper(), 100);
            } else {
                console.log('🟡 Image not loaded yet, waiting for load event or delayed initialization');
                // The onLoad handler in the img element will handle initialization
            }
        }

        // Cleanup function
        return () => {
            if (cropper && cropper.destroy) {
                console.log('🧹 Cleaning up cropper');
                cropper.destroy();
            }
        };
    }, [isModalOpen, selectedImage, aspectRatio]);

    const handleCrop = () => {
        console.log('🔵 Crop button clicked, cropper ready:', isCropperReady);
        
        if (!cropper) {
            console.error('❌ No cropper instance available');
            alert('Cropper not ready. Please try again.');
            return;
        }

        if (!isCropperReady) {
            console.error('❌ Cropper not ready yet');
            alert('Cropper is still initializing. Please wait a moment.');
            return;
        }

        try {
            console.log('🟢 Getting cropped canvas using CropperJS v1 API');

            const canvas = cropper.getCroppedCanvas({
                maxWidth: 1200,
                maxHeight: 1200,
                fillColor: 'transparent',
                imageSmoothingEnabled: true,
                imageSmoothingQuality: 'high',
            });

            console.log('🟢 Canvas obtained:', canvas);

            if (!canvas) {
                console.error('❌ Failed to get canvas');
                alert('Failed to crop image. Please try again.');
                return;
            }

            console.log('🟢 Converting canvas to blob');
            canvas.toBlob((blob) => {
                if (blob) {
                    console.log('🎉 Cropping successful, creating file');
                    const fileName = `cropped_image_${Date.now()}.png`;
                    const croppedFile = new File([blob], fileName, {
                        type: 'image/png',
                        lastModified: Date.now(),
                    });

                    const previewUrl = canvas.toDataURL('image/png', 0.9);
                    setPreviewImage(previewUrl);
                    onImageChange(croppedFile);
                    
                    console.log('🎉 Crop complete, closing modal');
                    handleClose();
                } else {
                    console.error('❌ Failed to create blob');
                    alert('Failed to process cropped image. Please try again.');
                }
            }, 'image/png', 0.9);

        } catch (error) {
            console.error('❌ Error during cropping:', error);
            alert('An error occurred while cropping. Please try again.');
        }
    };

    const handleClose = () => {
        console.log('🔵 Closing modal and cleaning up');
        setIsModalOpen(false);
        setSelectedImage(null);
        setIsCropperReady(false);
        
        if (cropper) {
            console.log('🧹 Destroying cropper on close');
            cropper.destroy();
            setCropper(null);
        }
        
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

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

            {/* Debug Info (Development Only) */}
            {process.env.NODE_ENV === 'development' && (
                <div className="mb-4 p-2 bg-gray-100 rounded text-xs">
                    <div>Modal Open: {isModalOpen ? 'Yes' : 'No'}</div>
                    <div>Has Image: {selectedImage ? 'Yes' : 'No'}</div>
                    <div>Cropper Ready: {isCropperReady ? 'Yes' : 'No'}</div>
                    <div>Has Cropper Instance: {cropper ? 'Yes' : 'No'}</div>
                </div>
            )}

            {/* Cropping Modal */}
            <Modal show={isModalOpen} onClose={handleClose} maxWidth="6xl">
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
                            {/* Cropping Area */}
                            <div className="bg-gray-50 p-4 rounded-lg" style={{
                                minHeight: '500px',
                                height: 'auto',
                                overflow: 'visible'
                            }}>
                                <img
                                    ref={(el) => {
                                        imageRef.current = el;
                                        console.log('🟢 Image ref set:', !!el);
                                    }}
                                    src={selectedImage}
                                    alt="Crop preview"
                                    className="max-w-full"
                                    style={{
                                        maxHeight: '70vh',
                                        maxWidth: '100%',
                                        minHeight: '300px',
                                        display: 'block',
                                        margin: '0 auto',
                                        height: 'auto',
                                        width: 'auto'
                                    }}
                                    onLoad={(e) => {
                                        console.log('🟢 Image onLoad event in modal', {
                                            naturalWidth: e.target.naturalWidth,
                                            naturalHeight: e.target.naturalHeight,
                                            complete: e.target.complete
                                        });

                                        // Force cropper initialization after image loads
                                        if (e.target.complete && e.target.naturalWidth > 0) {
                                            console.log('🟢 Triggering cropper initialization from onLoad');
                                            setTimeout(() => {
                                                if (imageRef.current && isModalOpen && selectedImage) {
                                                    console.log('🟢 Attempting delayed cropper initialization');
                                                    initCropper();
                                                }
                                            }, 100);
                                        }
                                    }}
                                />
                            </div>


                            {/* Action Buttons */}
                            <div className="flex justify-end gap-3">
                                <SecondaryButton onClick={handleClose}>
                                    Cancel
                                </SecondaryButton>
                                <PrimaryButton
                                    onClick={handleCrop}
                                    disabled={!isCropperReady}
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