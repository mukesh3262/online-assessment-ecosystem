import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';

export default function ValidationChecklist({ file, validationResult }) {
    const [checklist, setChecklist] = useState([
        { id: 'file_selected', label: 'File selected', status: 'pending', icon: 'fa-file' },
        { id: 'file_size', label: 'File size under 10MB', status: 'pending', icon: 'fa-weight' },
        { id: 'file_format', label: 'CSV format (.csv or .txt)', status: 'pending', icon: 'fa-file-csv' },
        { id: 'encoding', label: 'Proper text encoding', status: 'pending', icon: 'fa-font' },
        { id: 'headers', label: 'Required headers present', status: 'pending', icon: 'fa-list' },
        { id: 'data_format', label: 'Data properly formatted', status: 'pending', icon: 'fa-check-square' },
        { id: 'question_types', label: 'Valid question types', status: 'pending', icon: 'fa-question' },
        { id: 'no_errors', label: 'No validation errors', status: 'pending', icon: 'fa-shield-alt' },
    ]);

    useEffect(() => {
        updateChecklist();
    }, [file, validationResult]);

    const updateChecklist = () => {
        const newChecklist = [...checklist];

        // File selected
        newChecklist[0].status = file ? 'success' : 'pending';

        if (file) {
            // File size
            newChecklist[1].status = file.size <= 10485760 ? 'success' : 'error';

            // File format
            const extension = file.name.split('.').pop().toLowerCase();
            newChecklist[2].status = ['csv', 'txt'].includes(extension) ? 'success' : 'error';
        }

        if (validationResult) {
            // Encoding
            if (validationResult.statistics?.encoding) {
                newChecklist[3].status = validationResult.statistics.encoding === 'UTF-8' ? 'success' : 'warning';
                newChecklist[3].label = `Text encoding: ${validationResult.statistics.encoding}`;
            }

            // Headers validation
            const hasHeaderErrors = validationResult.errors?.some(e => 
                e.type === 'missing_headers' || e.type === 'header_order'
            );
            const hasHeaderWarnings = validationResult.warnings?.some(w => 
                w.type === 'extra_headers' || w.type === 'header_order'
            );
            
            if (hasHeaderErrors) {
                newChecklist[4].status = 'error';
            } else if (hasHeaderWarnings) {
                newChecklist[4].status = 'warning';
            } else if (validationResult.preview?.headers) {
                newChecklist[4].status = 'success';
            }

            // Data format
            if (validationResult.statistics?.valid_rows !== undefined) {
                const validRatio = validationResult.statistics.valid_rows / validationResult.statistics.total_rows;
                if (validRatio === 1) {
                    newChecklist[5].status = 'success';
                    newChecklist[5].label = `All ${validationResult.statistics.total_rows} rows valid`;
                } else if (validRatio >= 0.9) {
                    newChecklist[5].status = 'warning';
                    newChecklist[5].label = `${validationResult.statistics.valid_rows}/${validationResult.statistics.total_rows} rows valid`;
                } else {
                    newChecklist[5].status = 'error';
                    newChecklist[5].label = `Only ${validationResult.statistics.valid_rows}/${validationResult.statistics.total_rows} rows valid`;
                }
            }

            // Question types
            if (validationResult.statistics?.mcq_count !== undefined || 
                validationResult.statistics?.blanks_count !== undefined) {
                const hasInvalidTypes = validationResult.errors?.some(e => 
                    e.type === 'invalid_question_type'
                );
                
                if (hasInvalidTypes) {
                    newChecklist[6].status = 'error';
                } else {
                    newChecklist[6].status = 'success';
                    newChecklist[6].label = `${validationResult.statistics.mcq_count} MCQ, ${validationResult.statistics.blanks_count} Fill-in-the-blank`;
                }
            }

            // Overall validation
            newChecklist[7].status = validationResult.is_valid ? 'success' : 'error';
            if (validationResult.errors?.length > 0) {
                newChecklist[7].label = `${validationResult.errors.length} validation error(s) found`;
            } else {
                newChecklist[7].label = 'No validation errors';
            }
        }

        setChecklist(newChecklist);
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'success':
                return { icon: 'fa-check-circle', color: 'text-green-600' };
            case 'warning':
                return { icon: 'fa-exclamation-circle', color: 'text-yellow-600' };
            case 'error':
                return { icon: 'fa-times-circle', color: 'text-red-600' };
            default:
                return { icon: 'fa-circle', color: 'text-gray-400' };
        }
    };

    const getOverallStatus = () => {
        const hasErrors = checklist.some(item => item.status === 'error');
        const hasWarnings = checklist.some(item => item.status === 'warning');
        const allSuccess = checklist.every(item => item.status === 'success');

        if (hasErrors) {
            return {
                message: 'File has errors that must be fixed',
                color: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
                textColor: 'text-red-800 dark:text-red-300',
                canProceed: false
            };
        } else if (hasWarnings) {
            return {
                message: 'File has warnings but can be uploaded',
                color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
                textColor: 'text-yellow-800 dark:text-yellow-300',
                canProceed: true
            };
        } else if (allSuccess) {
            return {
                message: 'File is ready for upload',
                color: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
                textColor: 'text-green-800 dark:text-green-300',
                canProceed: true
            };
        } else {
            return {
                message: 'Please select and validate a file',
                color: 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600',
                textColor: 'text-gray-600 dark:text-gray-400',
                canProceed: false
            };
        }
    };

    const overallStatus = getOverallStatus();

    return (
        <div className="space-y-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 p-4">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Validation Checklist
                </h4>
                
                <div className="space-y-2">
                    {checklist.map((item) => {
                        const statusIcon = getStatusIcon(item.status);
                        return (
                            <div key={item.id} className="flex items-center space-x-3">
                                <FontAwesomeIcon
                                    icon={`fas ${statusIcon.icon}`}
                                    className={`w-4 h-4 ${statusIcon.color}`}
                                />
                                <span className={`text-sm ${
                                    item.status === 'error' 
                                        ? 'text-red-600 dark:text-red-400' 
                                        : item.status === 'warning'
                                        ? 'text-yellow-600 dark:text-yellow-400'
                                        : item.status === 'success'
                                        ? 'text-green-600 dark:text-green-400'
                                        : 'text-gray-600 dark:text-gray-400'
                                }`}>
                                    {item.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Overall Status */}
            <div className={`rounded-lg border p-4 ${overallStatus.color}`}>
                <div className="flex items-center space-x-3">
                    <FontAwesomeIcon
                        icon={`fas ${overallStatus.canProceed ? 'fa-check-circle' : 'fa-info-circle'}`}
                        className={`text-xl ${overallStatus.textColor}`}
                    />
                    <div>
                        <p className={`font-medium ${overallStatus.textColor}`}>
                            {overallStatus.message}
                        </p>
                        {validationResult?.statistics && (
                            <p className={`text-sm mt-1 ${overallStatus.textColor} opacity-75`}>
                                {validationResult.statistics.total_rows} total rows • 
                                {validationResult.statistics.valid_rows} valid • 
                                {validationResult.errors?.length || 0} errors • 
                                {validationResult.warnings?.length || 0} warnings
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Tips */}
            {!overallStatus.canProceed && file && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <h5 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">
                        Quick Tips:
                    </h5>
                    <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc list-inside">
                        <li>Ensure your CSV follows the sample template exactly</li>
                        <li>Question types must be "mcq" or "blanks" (lowercase)</li>
                        <li>Remove all double quotes (") from your data</li>
                        <li>Save Excel files as CSV before uploading</li>
                        <li>Check that all required columns are present</li>
                    </ul>
                </div>
            )}
        </div>
    );
}