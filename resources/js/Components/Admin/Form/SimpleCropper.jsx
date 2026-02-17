import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Modal from '@/Components/Admin/Modals/Modal';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import { useEffect, useRef, useState } from 'react';

export default function SimpleCropper({
    onImageChange = () => {},
    currentImage = '',
    accept = 'image/*',
    cropTitle = 'Crop Image',
    ...props
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(currentImage);
    const [isProcessing, setIsProcessing] = useState(false);
    const canvasRef = useRef(null);
    const imageRef = useRef(null);
    const fileInputRef = useRef(null);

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

    const handleCrop = () => {
        if (!imageRef.current || !canvasRef.current) {
            alert('Image not ready for cropping. Please try again.');
            return;
        }

        setIsProcessing(true);

        try {
            const canvas = canvasRef.current;
            const image = imageRef.current;
            const ctx = canvas.getContext('2d');

            // Set canvas size (you can adjust these dimensions)
            const maxWidth = 800;
            const maxHeight = 400; // For logo ratio
            
            // Calculate aspect ratio
            const imgWidth = image.naturalWidth;
            const imgHeight = image.naturalHeight;
            
            let { width, height } = calculateAspectRatio(imgWidth, imgHeight, maxWidth, maxHeight);
            
            canvas.width = width;
            canvas.height = height;

            // Clear canvas and draw image
            ctx.clearRect(0, 0, width, height);
            ctx.drawImage(image, 0, 0, width, height);

            // Convert to blob
            canvas.toBlob((blob) => {
                if (!blob) {
                    alert('Failed to process image. Please try again.');
                    setIsProcessing(false);
                    return;
                }

                // Create file from blob
                const fileName = `resized_image_${Date.now()}.png`;
                const processedFile = new File([blob], fileName, {
                    type: 'image/png',
                    lastModified: Date.now(),
                });

                // Update preview
                const previewUrl = canvas.toDataURL('image/png', 0.9);
                setPreviewImage(previewUrl);

                // Send to parent component
                onImageChange(processedFile);

                console.log('Image processed successfully:', fileName);
                setIsProcessing(false);
                handleClose();
            }, 'image/png', 0.9);

        } catch (error) {
            console.error('Error processing image:', error);
            alert('Failed to process image. Please try again.');
            setIsProcessing(false);
        }
    };

    const calculateAspectRatio = (imgWidth, imgHeight, maxWidth, maxHeight) => {
        const ratio = Math.min(maxWidth / imgWidth, maxHeight / imgHeight);
        return {
            width: Math.round(imgWidth * ratio),
            height: Math.round(imgHeight * ratio)
        };
    };

    const handleClose = () => {
        setIsModalOpen(false);
        setSelectedImage(null);
        setIsProcessing(false);
        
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
                    Upload an image to resize it for optimal display. Maximum file size: 5MB.
                </p>
            </div>

            {/* Processing Modal */}
            <Modal show={isModalOpen} onClose={handleClose} maxWidth="2xl">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">
                            {cropTitle}
                        </h3>
                        <button
                            onClick={handleClose}
                            className="text-gray-400 hover:text-gray-600"
                            disabled={isProcessing}
                        >
                            <FontAwesomeIcon icon="fas fa-times" className="text-xl" />
                        </button>
                    </div>

                    {selectedImage && (
                        <div className="space-y-6">
                            {/* Image Preview */}
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <img
                                    ref={imageRef}
                                    src={selectedImage}
                                    alt="Preview"
                                    className="max-w-full h-auto mx-auto"
                                    style={{ maxHeight: '300px' }}
                                    crossOrigin="anonymous"
                                />
                            </div>

                            {/* Hidden canvas for processing */}
                            <canvas
                                ref={canvasRef}
                                style={{ display: 'none' }}
                            />

                            {/* Instructions */}
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="font-medium text-blue-900 mb-2">Image Processing:</h4>
                                <ul className="text-sm text-blue-800 space-y-1">
                                    <li>• Image will be automatically resized for optimal display</li>
                                    <li>• Aspect ratio will be maintained</li>
                                    <li>• Quality will be optimized for web use</li>
                                </ul>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-end gap-3">
                                <SecondaryButton 
                                    onClick={handleClose}
                                    disabled={isProcessing}
                                >
                                    Cancel
                                </SecondaryButton>
                                <PrimaryButton 
                                    onClick={handleCrop}
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? (
                                        <>
                                            <FontAwesomeIcon icon="fas fa-spinner" className="mr-2 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <FontAwesomeIcon icon="fas fa-check" className="mr-2" />
                                            Use This Image
                                        </>
                                    )}
                                </PrimaryButton>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
}