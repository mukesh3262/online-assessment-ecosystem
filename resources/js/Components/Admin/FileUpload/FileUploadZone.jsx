import { useCallback, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const FileUploadZone = ({
    onFileSelect,
    acceptedFormats = '.csv',
    maxFileSize = 10, // in MB
    currentFile = null,
    errors = null,
    disabled = false
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [fileInfo, setFileInfo] = useState(null);

    const handleDragEnter = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const validateFile = (file) => {
        // Check file extension
        const fileExtension = file.name.split('.').pop().toLowerCase();
        const acceptedExtensions = acceptedFormats.replace(/\./g, '').split(',');
        
        if (!acceptedExtensions.includes(fileExtension)) {
            return `Invalid file type. Please upload a ${acceptedFormats} file.`;
        }

        // Check file size
        const fileSizeInMB = file.size / (1024 * 1024);
        if (fileSizeInMB > maxFileSize) {
            return `File size (${fileSizeInMB.toFixed(2)}MB) exceeds maximum limit of ${maxFileSize}MB.`;
        }

        return null;
    };

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (disabled) return;

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            const file = files[0];
            const error = validateFile(file);
            
            if (error) {
                alert(error);
                return;
            }

            setFileInfo({
                name: file.name,
                size: (file.size / 1024).toFixed(2) + ' KB',
                type: file.type || 'text/csv'
            });
            onFileSelect(file);
        }
    }, [onFileSelect, acceptedFormats, maxFileSize, disabled]);

    const handleFileInput = (e) => {
        if (disabled) return;

        const file = e.target.files[0];
        if (file) {
            const error = validateFile(file);
            
            if (error) {
                alert(error);
                e.target.value = ''; // Reset input
                return;
            }

            setFileInfo({
                name: file.name,
                size: (file.size / 1024).toFixed(2) + ' KB',
                type: file.type || 'text/csv'
            });
            onFileSelect(file);
        }
    };

    const removeFile = () => {
        setFileInfo(null);
        onFileSelect(null);
        // Reset file input
        const fileInput = document.getElementById('csv-file-input');
        if (fileInput) fileInput.value = '';
    };

    const displayFile = currentFile || fileInfo;

    return (
        <div
            className={`
                relative border-2 border-dashed rounded-lg p-6 transition-all
                ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600'}
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-400'}
                ${errors ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}
            `}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <input
                id="csv-file-input"
                type="file"
                accept={acceptedFormats}
                onChange={handleFileInput}
                className="hidden"
                disabled={disabled}
            />

            {displayFile ? (
                <div className="text-center">
                    <FontAwesomeIcon 
                        icon="fas fa-file-csv" 
                        className="text-4xl text-green-500 mb-3"
                    />
                    <div className="space-y-2">
                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            {displayFile.name}
                        </p>
                        <p className="text-xs text-gray-500">
                            Size: {displayFile.size}
                        </p>
                        {!disabled && (
                            <div className="flex justify-center gap-3 mt-3">
                                <label
                                    htmlFor="csv-file-input"
                                    className="btn btn-sm btn-outline-primary"
                                >
                                    <FontAwesomeIcon icon="fas fa-exchange-alt" className="mr-2" />
                                    Change File
                                </label>
                                <button
                                    type="button"
                                    onClick={removeFile}
                                    className="btn btn-sm btn-outline-danger"
                                >
                                    <FontAwesomeIcon icon="fas fa-times" className="mr-2" />
                                    Remove
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <label htmlFor="csv-file-input" className="block text-center cursor-pointer">
                    <FontAwesomeIcon 
                        icon="fas fa-cloud-upload-alt" 
                        className={`text-5xl mb-3 ${isDragging ? 'text-blue-500' : 'text-gray-400'}`}
                    />
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {isDragging ? 'Drop your file here' : 'Drag and drop your CSV file here'}
                    </p>
                    <p className="text-xs text-gray-500 mb-3">or</p>
                    <span className="btn btn-sm btn-primary">
                        <FontAwesomeIcon icon="fas fa-folder-open" className="mr-2" />
                        Browse Files
                    </span>
                    <p className="text-xs text-gray-500 mt-3">
                        Accepted format: {acceptedFormats} (Max size: {maxFileSize}MB)
                    </p>
                </label>
            )}

            {errors && (
                <div className="absolute -bottom-6 left-0 right-0">
                    <p className="text-xs text-red-600 dark:text-red-400">
                        {errors}
                    </p>
                </div>
            )}
        </div>
    );
};

export default FileUploadZone;