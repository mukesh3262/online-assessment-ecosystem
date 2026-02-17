import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState, useEffect } from 'react';

export default function CsvPreview({ validationResult, onClose }) {
    const [activeTab, setActiveTab] = useState('preview');

    if (!validationResult) {
        return null;
    }

    const { preview, statistics, errors, warnings, info, is_valid } = validationResult;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        CSV File Validation Results
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <FontAwesomeIcon icon="fas fa-times" className="text-xl" />
                    </button>
                </div>

                {/* Status Banner */}
                <div className={`p-4 ${is_valid ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                    <div className="flex items-center">
                        <FontAwesomeIcon 
                            icon={is_valid ? "fas fa-check-circle" : "fas fa-times-circle"} 
                            className={`text-2xl mr-3 ${is_valid ? 'text-green-600' : 'text-red-600'}`}
                        />
                        <div>
                            <h4 className={`font-semibold ${is_valid ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>
                                {is_valid ? 'File is Valid' : 'File Validation Failed'}
                            </h4>
                            <p className={`text-sm mt-1 ${is_valid ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                {statistics && (
                                    <>
                                        {statistics.total_rows} rows • {statistics.valid_rows} valid • 
                                        {statistics.mcq_count} MCQ • {statistics.blanks_count} Fill-in-the-blank
                                    </>
                                )}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b dark:border-gray-700">
                    <button
                        onClick={() => setActiveTab('preview')}
                        className={`px-6 py-3 font-medium transition-colors ${
                            activeTab === 'preview'
                                ? 'text-primary border-b-2 border-primary'
                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                        }`}
                    >
                        <FontAwesomeIcon icon="fas fa-eye" className="mr-2" />
                        Preview ({preview?.rows?.length || 0} rows)
                    </button>
                    {errors && errors.length > 0 && (
                        <button
                            onClick={() => setActiveTab('errors')}
                            className={`px-6 py-3 font-medium transition-colors ${
                                activeTab === 'errors'
                                    ? 'text-primary border-b-2 border-primary'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                            }`}
                        >
                            <FontAwesomeIcon icon="fas fa-exclamation-triangle" className="mr-2" />
                            Errors ({errors.length})
                        </button>
                    )}
                    {warnings && warnings.length > 0 && (
                        <button
                            onClick={() => setActiveTab('warnings')}
                            className={`px-6 py-3 font-medium transition-colors ${
                                activeTab === 'warnings'
                                    ? 'text-primary border-b-2 border-primary'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                            }`}
                        >
                            <FontAwesomeIcon icon="fas fa-exclamation-circle" className="mr-2" />
                            Warnings ({warnings.length})
                        </button>
                    )}
                    <button
                        onClick={() => setActiveTab('statistics')}
                        className={`px-6 py-3 font-medium transition-colors ${
                            activeTab === 'statistics'
                                ? 'text-primary border-b-2 border-primary'
                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                        }`}
                    >
                        <FontAwesomeIcon icon="fas fa-chart-bar" className="mr-2" />
                        Statistics
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 overflow-auto" style={{ maxHeight: 'calc(90vh - 300px)' }}>
                    {/* Preview Tab */}
                    {activeTab === 'preview' && preview && (
                        <div>
                            {preview.rows && preview.rows.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700">
                                            <tr>
                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Row
                                                </th>
                                                {preview.headers && preview.headers.map((header, index) => (
                                                    <th
                                                        key={index}
                                                        className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                                    >
                                                        {header}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                            {preview.rows.map((row, rowIndex) => (
                                                <tr key={rowIndex} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                    <td className="px-3 py-2 text-sm text-gray-900 dark:text-gray-300">
                                                        {rowIndex + 2}
                                                    </td>
                                                    {preview.headers.map((header, colIndex) => (
                                                        <td
                                                            key={colIndex}
                                                            className="px-3 py-2 text-sm text-gray-900 dark:text-gray-300"
                                                        >
                                                            <div className="max-w-xs truncate" title={row[header]}>
                                                                {row[header] || '-'}
                                                            </div>
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    No preview data available
                                </div>
                            )}
                        </div>
                    )}

                    {/* Errors Tab */}
                    {activeTab === 'errors' && errors && (
                        <div className="space-y-3">
                            {errors.length > 0 ? (
                                errors.map((error, index) => (
                                    <div
                                        key={index}
                                        className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
                                    >
                                        <div className="flex items-start">
                                            <FontAwesomeIcon
                                                icon="fas fa-exclamation-triangle"
                                                className="text-red-600 mt-0.5 mr-3"
                                            />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-red-800 dark:text-red-300">
                                                    {error.row && `Row ${error.row}: `}
                                                    {error.message}
                                                </p>
                                                {error.details && (
                                                    <pre className="mt-2 text-xs text-red-600 dark:text-red-400 overflow-x-auto">
                                                        {JSON.stringify(error.details, null, 2)}
                                                    </pre>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    No errors found
                                </div>
                            )}
                        </div>
                    )}

                    {/* Warnings Tab */}
                    {activeTab === 'warnings' && warnings && (
                        <div className="space-y-3">
                            {warnings.length > 0 ? (
                                warnings.map((warning, index) => (
                                    <div
                                        key={index}
                                        className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg"
                                    >
                                        <div className="flex items-start">
                                            <FontAwesomeIcon
                                                icon="fas fa-exclamation-circle"
                                                className="text-yellow-600 mt-0.5 mr-3"
                                            />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                                                    {warning.message}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    No warnings found
                                </div>
                            )}
                        </div>
                    )}

                    {/* Statistics Tab */}
                    {activeTab === 'statistics' && statistics && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total Rows</p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                                    {statistics.total_rows}
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Valid Rows</p>
                                <p className="text-2xl font-semibold text-green-600">
                                    {statistics.valid_rows}
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">MCQ Questions</p>
                                <p className="text-2xl font-semibold text-blue-600">
                                    {statistics.mcq_count}
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Fill-in-the-blank</p>
                                <p className="text-2xl font-semibold text-purple-600">
                                    {statistics.blanks_count}
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">File Encoding</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {statistics.encoding}
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">File Size</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {(statistics.file_size / 1024).toFixed(2)} KB
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Has Images</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {statistics.has_images ? 'Yes' : 'No'}
                                </p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Est. Processing Time</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                    ~{statistics.estimated_processing_time}s
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Info Messages */}
                    {info && info.length > 0 && activeTab === 'preview' && (
                        <div className="mt-4 space-y-2">
                            {info.map((infoItem, index) => (
                                <div
                                    key={index}
                                    className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg"
                                >
                                    <div className="flex items-center">
                                        <FontAwesomeIcon
                                            icon="fas fa-info-circle"
                                            className="text-blue-600 mr-2"
                                        />
                                        <p className="text-sm text-blue-800 dark:text-blue-300">
                                            {infoItem.message}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}