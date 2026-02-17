import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const UploadProgress = ({
    isUploading = false,
    progress = 0,
    uploadStatus = 'idle', // idle, uploading, processing, success, error
    fileName = '',
    error = null,
    onRetry = null,
    estimatedTime = 0
}) => {
    const getStatusIcon = () => {
        switch (uploadStatus) {
            case 'uploading':
                return <FontAwesomeIcon icon="fas fa-cloud-upload-alt" className="text-blue-500 animate-pulse" />;
            case 'processing':
                return <FontAwesomeIcon icon="fas fa-cog" className="text-yellow-500 animate-spin" />;
            case 'success':
                return <FontAwesomeIcon icon="fas fa-check-circle" className="text-green-500" />;
            case 'error':
                return <FontAwesomeIcon icon="fas fa-exclamation-circle" className="text-red-500" />;
            default:
                return null;
        }
    };

    const getStatusMessage = () => {
        switch (uploadStatus) {
            case 'uploading':
                return 'Uploading file...';
            case 'processing':
                return 'Processing questions...';
            case 'success':
                return 'Upload completed successfully!';
            case 'error':
                return 'Upload failed';
            default:
                return 'Preparing upload...';
        }
    };

    const getProgressColor = () => {
        switch (uploadStatus) {
            case 'success':
                return 'bg-green-500';
            case 'error':
                return 'bg-red-500';
            case 'processing':
                return 'bg-yellow-500';
            default:
                return 'bg-blue-500';
        }
    };

    return (
        <div className="panel">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="text-2xl">
                        {getStatusIcon()}
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                            {getStatusMessage()}
                        </h4>
                        {fileName && (
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {fileName}
                            </p>
                        )}
                    </div>
                </div>
                {estimatedTime > 0 && uploadStatus === 'uploading' && (
                    <div className="text-sm text-gray-500">
                        Est. time: {estimatedTime}s
                    </div>
                )}
            </div>

            {/* Progress Bar */}
            {(isUploading || uploadStatus === 'success') && (
                <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                        <span>Progress</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-500 ${getProgressColor()}`}
                            style={{ width: `${progress}%` }}
                        >
                            <div className="h-full bg-white/20 animate-pulse"></div>
                        </div>
                    </div>
                </div>
            )}

            {/* Status Details */}
            {uploadStatus === 'processing' && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3 mb-4">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        <FontAwesomeIcon icon="fas fa-info-circle" className="mr-2" />
                        Processing your CSV file and validating questions. This may take a few moments...
                    </p>
                </div>
            )}

            {uploadStatus === 'success' && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 mb-4">
                    <p className="text-sm text-green-800 dark:text-green-200">
                        <FontAwesomeIcon icon="fas fa-check" className="mr-2" />
                        Your questions have been queued for import. You'll be redirected to the upload details page.
                    </p>
                </div>
            )}

            {/* Error Handling */}
            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                    <div className="flex items-start">
                        <FontAwesomeIcon icon="fas fa-exclamation-triangle" className="text-red-500 mt-0.5 mr-3" />
                        <div className="flex-1">
                            <h5 className="font-semibold text-red-800 dark:text-red-200 mb-1">
                                Upload Error
                            </h5>
                            <p className="text-sm text-red-700 dark:text-red-300 mb-3">
                                {error}
                            </p>
                            {onRetry && (
                                <button 
                                    onClick={onRetry}
                                    className="btn btn-sm btn-danger"
                                >
                                    <FontAwesomeIcon icon="fas fa-redo" className="mr-2" />
                                    Retry Upload
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Tips */}
            {uploadStatus === 'uploading' && (
                <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                    <p className="flex items-center">
                        <FontAwesomeIcon icon="fas fa-lightbulb" className="mr-2 text-yellow-500" />
                        Tip: Large files may take longer to process. Please don't close this page.
                    </p>
                </div>
            )}
        </div>
    );
};

export default UploadProgress;