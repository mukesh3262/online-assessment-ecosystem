import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const UploadChecklist = ({
    fileName = null,
    fileSize = null,
    subjects = [],
    onDownloadSample = null
}) => {
    const [checkedItems, setCheckedItems] = useState({});

    // Checklist items with categories
    const checklistCategories = {
        "Before You Start": [
            {
                id: 'download_template',
                label: 'Downloaded the sample CSV template',
                icon: 'fas fa-download',
                action: onDownloadSample,
                actionLabel: 'Download Now'
            },
            {
                id: 'check_subjects',
                label: `Verified subjects match: ${subjects.slice(0, 3).join(', ')}${subjects.length > 3 ? '...' : ''}`,
                icon: 'fas fa-book',
                tooltip: `Available subjects: ${subjects.join(', ')}`
            },
            {
                id: 'remove_quotes',
                label: 'Removed all double quotes (") from content',
                icon: 'fas fa-quote-right'
            }
        ],
        "File Preparation": [
            {
                id: 'save_as_csv',
                label: 'Saved file as CSV format (not Excel .xlsx)',
                icon: 'fas fa-file-csv'
            },
            {
                id: 'check_encoding',
                label: 'Used UTF-8 encoding (recommended)',
                icon: 'fas fa-code'
            },
            {
                id: 'check_size',
                label: 'File size is under 10MB',
                icon: 'fas fa-weight',
                status: fileSize ? (fileSize < 10 * 1024 * 1024 ? 'success' : 'error') : null
            }
        ],
        "Content Validation": [
            {
                id: 'question_types',
                label: 'Question types are "mcq" or "blanks" only',
                icon: 'fas fa-list-ul'
            },
            {
                id: 'required_fields',
                label: 'All required fields are filled',
                icon: 'fas fa-check-square'
            },
            {
                id: 'correct_options',
                label: 'MCQ questions have correct options specified',
                icon: 'fas fa-check-circle'
            },
            {
                id: 'image_urls',
                label: 'Image URLs include file extensions',
                icon: 'fas fa-image'
            }
        ]
    };

    // Auto-check file-related items
    useEffect(() => {
        if (fileName) {
            const isCSV = fileName.toLowerCase().endsWith('.csv');
            setCheckedItems(prev => ({
                ...prev,
                'save_as_csv': isCSV
            }));
        }
        if (fileSize) {
            setCheckedItems(prev => ({
                ...prev,
                'check_size': fileSize < 10 * 1024 * 1024
            }));
        }
    }, [fileName, fileSize]);

    const handleCheck = (itemId) => {
        setCheckedItems(prev => ({
            ...prev,
            [itemId]: !prev[itemId]
        }));
    };

    const getProgress = () => {
        const totalItems = Object.values(checklistCategories).flat().length;
        const checkedCount = Object.values(checkedItems).filter(Boolean).length;
        return Math.round((checkedCount / totalItems) * 100);
    };

    const progress = getProgress();

    return (
        <div className="panel">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-dark dark:text-white-light mb-2">
                    Upload Checklist
                </h3>
                
                {/* Progress Bar */}
                <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                        <span>Readiness</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                                progress === 100 ? 'bg-green-500' : 
                                progress >= 70 ? 'bg-yellow-500' : 
                                'bg-gray-400'
                            }`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Checklist Categories */}
                <div className="space-y-4">
                    {Object.entries(checklistCategories).map(([category, items]) => (
                        <div key={category}>
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                {category}
                            </h4>
                            <div className="space-y-2">
                                {items.map(item => (
                                    <div key={item.id} className="flex items-start">
                                        <label className="flex items-start cursor-pointer flex-1">
                                            <input
                                                type="checkbox"
                                                checked={checkedItems[item.id] || false}
                                                onChange={() => handleCheck(item.id)}
                                                className="mt-0.5 mr-2"
                                                disabled={item.status !== undefined}
                                            />
                                            <div className="flex-1">
                                                <span className={`text-sm ${
                                                    checkedItems[item.id] ? 'text-gray-600 line-through' : 'text-gray-800 dark:text-gray-200'
                                                }`}>
                                                    <FontAwesomeIcon icon={item.icon} className="mr-2 text-xs" />
                                                    {item.label}
                                                </span>
                                                {item.tooltip && (
                                                    <p className="text-xs text-gray-500 mt-0.5 ml-5">
                                                        {item.tooltip}
                                                    </p>
                                                )}
                                                {item.action && !checkedItems[item.id] && (
                                                    <button
                                                        type="button"
                                                        onClick={item.action}
                                                        className="text-xs text-blue-600 hover:text-blue-700 mt-1 ml-5"
                                                    >
                                                        {item.actionLabel}
                                                    </button>
                                                )}
                                            </div>
                                        </label>
                                        {item.status === 'success' && (
                                            <FontAwesomeIcon icon="fas fa-check-circle" className="text-green-500 ml-2" />
                                        )}
                                        {item.status === 'error' && (
                                            <FontAwesomeIcon icon="fas fa-times-circle" className="text-red-500 ml-2" />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Readiness Status */}
                <div className={`mt-4 p-3 rounded-lg ${
                    progress === 100 ? 'bg-green-50 dark:bg-green-900/20' :
                    progress >= 70 ? 'bg-yellow-50 dark:bg-yellow-900/20' :
                    'bg-gray-50 dark:bg-gray-900/20'
                }`}>
                    <p className={`text-sm font-medium ${
                        progress === 100 ? 'text-green-800 dark:text-green-200' :
                        progress >= 70 ? 'text-yellow-800 dark:text-yellow-200' :
                        'text-gray-800 dark:text-gray-200'
                    }`}>
                        <FontAwesomeIcon icon={
                            progress === 100 ? 'fas fa-check-circle' :
                            progress >= 70 ? 'fas fa-exclamation-triangle' :
                            'fas fa-info-circle'
                        } className="mr-2" />
                        {progress === 100 ? 'Ready to upload!' :
                         progress >= 70 ? 'Almost ready. Complete remaining items.' :
                         'Please complete the checklist before uploading.'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default UploadChecklist;