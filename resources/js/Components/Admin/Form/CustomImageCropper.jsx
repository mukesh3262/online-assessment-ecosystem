import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useRef, useState } from 'react';

export default function CustomImageCropper({
    onImageChange = () => {},
    currentImage = '',
    accept = 'image/*',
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
                // Dynamic import of CropperJS
                const { default: Cropper } = await import('cropperjs');
                
                // Wait for image to load
                const img = imageRef.current;
                if (img.complete && img.naturalHeight !== 0) {
                    createCropper(Cropper);
                } else {
                    img.onload = () => createCropper(Cropper);
                }
            } catch (error) {
                console.error('Failed to load CropperJS:', error);
            }
        }
    };

    const createCropper = (Cropper) => {
        if (imageRef.current && !cropperRef.current) {
            cropperRef.current = new Cropper(imageRef.current, {
                aspectRatio: NaN,
                viewMode: 0,
                dragMode: 'move',
                autoCropArea: 0.7,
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
                scalable: true,
                zoomable: true,
                wheelZoomRatio: 0.1,
                ready() {
                    console.log('Custom cropper ready!');
                },
            });
        }
    };

    const handleCrop = () => {
        if (cropperRef.current && typeof cropperRef.current.getCroppedCanvas === 'function') {
            const canvas = cropperRef.current.getCroppedCanvas({
                maxWidth: 800,
                maxHeight: 600,
                fillColor: 'transparent',
                imageSmoothingEnabled: true,
                imageSmoothingQuality: 'high',
            });

            canvas.toBlob((blob) => {
                const fileName = `cropped_image_${Date.now()}.png`;
                const croppedFile = new File([blob], fileName, {
                    type: 'image/png',
                    lastModified: Date.now(),
                });

                setPreviewImage(canvas.toDataURL('image/png', 0.9));
                onImageChange(croppedFile);
                handleClose();
            }, 'image/png', 0.9);
        } else {
            console.error('Cropper not ready or getCroppedCanvas method not available');
            alert('Image cropper is not ready yet. Please wait a moment and try again.');
        }
    };

    const handleClose = () => {
        setIsModalOpen(false);
        if (cropperRef.current) {
            cropperRef.current.destroy();
            cropperRef.current = null;
        }
        setSelectedImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Initialize cropper when modal opens
    useEffect(() => {
        if (isModalOpen && selectedImage) {
            const timer = setTimeout(initializeCropper, 300);
            return () => clearTimeout(timer);
        }
    }, [isModalOpen, selectedImage]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (cropperRef.current) {
                cropperRef.current.destroy();
            }
        };
    }, []);

    return (
        <>
            {/* Upload Area */}
            <div className="flex items-center justify-center">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={accept}
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                    {...props}
                />
                
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer group"
                >
                    {previewImage ? (
                        <div className="relative">
                            <img
                                src={previewImage}
                                alt="Preview"
                                className="h-20 w-auto max-w-[200px] rounded-lg border-2 border-gray-300 object-contain shadow-sm group-hover:border-blue-400 transition-colors"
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
                        className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors ml-2"
                        title="Remove image"
                    >
                        <FontAwesomeIcon icon="fas fa-times" className="text-xs" />
                    </button>
                )}
            </div>

            {/* Custom Full-Screen Cropping Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-hidden">
                    {/* Backdrop */}
                    <div 
                        className="absolute inset-0 bg-black bg-opacity-75 backdrop-blur-sm"
                        onClick={handleClose}
                    />
                    
                    {/* Modal Content */}
                    <div className="relative h-full w-full flex flex-col">
                        {/* Header */}
                        <div className="relative z-10 flex items-center justify-between bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                                    <FontAwesomeIcon icon="fas fa-crop" className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">{cropTitle}</h2>
                                    <p className="text-sm text-gray-500">Crop your image to the perfect size</p>
                                </div>
                            </div>
                            
                            <button
                                onClick={handleClose}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                            >
                                <FontAwesomeIcon icon="fas fa-times" className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Cropping Area - Full Screen */}
                        <div className="flex-1 relative overflow-hidden bg-gray-100">
                            {selectedImage && (
                                <div className="h-full w-full flex items-center justify-center p-4">
                                    <img
                                        ref={imageRef}
                                        src={selectedImage}
                                        alt="Crop"
                                        className="max-w-full max-h-full block"
                                        style={{ 
                                            maxWidth: 'calc(100vw - 2rem)',
                                            maxHeight: 'calc(100vh - 200px)',
                                            objectFit: 'contain'
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Footer Controls */}
                        <div className="relative z-10 flex items-center justify-between bg-white border-t border-gray-200 px-6 py-4 shadow-sm">
                            <div className="text-sm text-gray-600">
                                Drag to move • Corners to resize • Scroll to zoom
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleClose}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCrop}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                >
                                    <FontAwesomeIcon icon="fas fa-check" />
                                    Crop & Use Image
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}