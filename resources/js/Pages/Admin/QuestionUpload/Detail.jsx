import Breadcrumb from '@/Components/Admin/Breadcrumb';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { processDate } from '@/utils/admin/dateUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, router } from '@inertiajs/react';

// Function to get detailed error explanation with acceptable formats
const getDetailedErrorExplanation = (errorMessage, attribute = '') => {
    const message = errorMessage.toLowerCase();
    
    const errorDetails = {
        problem: '',
        solution: '',
        example: '',
        acceptable: []
    };
    
    // Required field errors
    if (message.includes('required') || message.includes('field is required')) {
        errorDetails.problem = `Column "${attribute}" is required but is empty or missing`;
        errorDetails.solution = `Fill in this column with appropriate data - it cannot be left blank`;
        errorDetails.example = `${attribute === 'question' ? '"What is 2+2?"' : attribute === 'option_1' ? '"Option A text"' : '"Your content here"'}`;
        errorDetails.acceptable = ['Any non-empty text', 'Cannot be blank or contain only spaces'];
    }
    
    // File type errors
    else if (message.includes('mime') || message.includes('file type') || message.includes('invalid file')) {
        errorDetails.problem = `File format is not supported`;
        errorDetails.solution = `Save your file as CSV format (.csv) - Excel files (.xlsx) are not accepted`;
        errorDetails.example = `"questions.csv" (not "questions.xlsx")`;
        errorDetails.acceptable = ['CSV files (.csv)', 'Text files (.txt)', 'Comma-separated values only'];
    }
    
    // String length errors
    else if (message.includes('max') && (message.includes('characters') || message.includes('length'))) {
        const maxLength = message.match(/(\d+)/)?.[0] || '255';
        errorDetails.problem = `Text in column "${attribute}" is too long (over ${maxLength} characters)`;
        errorDetails.solution = `Shorten the text to ${maxLength} characters or less`;
        errorDetails.example = `"Shortened text under ${maxLength} characters"`;
        errorDetails.acceptable = [`Maximum ${maxLength} characters`, 'Remove extra text or break into multiple questions'];
    }
    
    // Numeric errors
    else if (message.includes('integer') || message.includes('numeric') || message.includes('number')) {
        errorDetails.problem = `Column "${attribute}" contains non-numeric data`;
        errorDetails.solution = `Enter numbers only - remove letters, symbols, and special characters`;
        errorDetails.example = `"5" or "10" or "0"`;
        errorDetails.acceptable = ['Whole numbers only (0, 1, 2, 3, etc.)', 'No letters or special characters', 'No decimal points unless specified'];
    }
    
    // Email errors
    else if (message.includes('email') || message.includes('invalid email')) {
        errorDetails.problem = `Column "${attribute}" contains invalid email format`;
        errorDetails.solution = `Use proper email format with @ symbol and domain`;
        errorDetails.example = `"user@example.com" or "student@school.edu"`;
        errorDetails.acceptable = ['Valid email format: username@domain.com', 'Must contain @ symbol', 'Must have valid domain'];
    }
    
    // Date errors (be more specific to avoid false matches)
    else if ((message.includes('date format') || message.includes('invalid date')) && (attribute.includes('date') || attribute.includes('time'))) {
        errorDetails.problem = `Column "${attribute}" has invalid date format`;
        errorDetails.solution = `Use YYYY-MM-DD format for dates`;
        errorDetails.example = `"2024-12-25" or "2025-01-15"`;
        errorDetails.acceptable = ['YYYY-MM-DD format only', 'Example: 2024-01-31', 'Use 4-digit year, 2-digit month and day'];
    }
    
    // Boolean field errors
    else if (message.includes('boolean') || (message.includes('must be') && (message.includes('true') || message.includes('false')))) {
        errorDetails.problem = `Column "${attribute}" has invalid true/false value`;
        errorDetails.solution = `Use only true/false or 1/0 values`;
        errorDetails.example = `"true" or "false" or "1" or "0"`;
        errorDetails.acceptable = ['true', 'false', '1', '0'];
    }
    
    // Duplicate/unique errors
    else if (message.includes('duplicate') || message.includes('unique')) {
        // Extract the duplicate value from database error messages
        const duplicateMatch = message.match(/duplicate entry '([^']+)'/i);
        const duplicateValue = duplicateMatch ? duplicateMatch[1] : 'unknown value';
        
        // Extract the key/column from database error messages  
        const keyMatch = message.match(/for key '([^']+)'/i);
        const keyName = keyMatch ? keyMatch[1].replace('_unique', '').replace('questions_', '') : (attribute || 'code');
        
        errorDetails.problem = `Question ${keyName} "${duplicateValue}" already exists in the database`;
        errorDetails.solution = `Change the ${keyName} to a unique value that hasn't been used before`;
        errorDetails.example = `Try "${duplicateValue}_v2" or "${duplicateValue}_new" or generate a new ${keyName}`;
        errorDetails.acceptable = [`Each ${keyName} must be unique`, 'Check existing questions before importing', 'Use a different identifier'];
    }
    
    // Option selection errors (specific to questions)
    else if (attribute.includes('option') && message.includes('required')) {
        errorDetails.problem = `Answer option "${attribute}" is missing`;
        errorDetails.solution = `Provide text for this answer option`;
        errorDetails.example = `"Option A: Correct answer text"`;
        errorDetails.acceptable = ['Clear answer option text', 'Brief but descriptive', 'Related to the question'];
    }
    
    // Question type errors
    else if (attribute === 'type' && message.includes('invalid')) {
        errorDetails.problem = `Question type is invalid`;
        errorDetails.solution = `Use only supported question types`;
        errorDetails.example = `"mcq" for multiple choice or "blanks" for fill-in-the-blanks`;
        errorDetails.acceptable = ['mcq (Multiple Choice Questions)', 'blanks (Fill in the Blanks)', 'Use lowercase only'];
    }
    
    // Default detailed explanation
    else {
        errorDetails.problem = `Issue with column "${attribute}": ${errorMessage}`;
        errorDetails.solution = `Check the data format and requirements for this column`;
        errorDetails.example = `Refer to the sample CSV file for correct format`;
        errorDetails.acceptable = ['Follow the sample CSV format', 'Check column requirements in documentation'];
    }
    
    return errorDetails;
};

export default function QuestionUploadDetail({
    auth,
    questionUpload: { data: questionUpload },
    success,
    error,
    uuid,
}) {
    const StatusClasses = {
        in_queue: 'bg-gray-100 text-gray-600',
        uploading: 'bg-amber-100 text-amber-600',
        uploaded: 'bg-green-100 text-green-600',
        failed: 'bg-red-100 text-red-600',
    };

    const handleRetry = () => {
        if (
            window.confirm(
                'Are you sure you want to retry this upload? This will restart the entire import process.',
            )
        ) {
            router.post(
                route('admin.uploads.retry', questionUpload.id),
                {},
                {
                    onSuccess: () => {
                        // Optionally reload the page or show a success message
                    },
                    onError: (error) => {
                        console.error('Retry failed:', error);
                    },
                },
            );
        }
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Upload Detail" />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.uploads.index'),
                        label: 'Uploads',
                    },
                    { label: 'Detail' },
                ]}
            />

            <div className="pt-5">
                <div className="grid grid-cols-1 gap-5 text-center md:grid-cols-1">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Upload Information
                            </h5>

                            <div className="flex items-center gap-2">
                                {questionUpload.status?.value === 'failed' && (
                                    <button
                                        onClick={handleRetry}
                                        className="btn btn-warning"
                                    >
                                        <FontAwesomeIcon
                                            icon="fas fa-rotate-right"
                                            className="mr-2 text-lg"
                                        />
                                        Retry Upload
                                    </button>
                                )}
                                <a
                                    href={questionUpload.file_url}
                                    className="btn btn-primary"
                                >
                                    <FontAwesomeIcon
                                        icon="fas fa-file-arrow-down"
                                        className="mr-2 text-lg text-white"
                                    />
                                    Download File
                                </a>
                            </div>
                        </div>

                        <div className="mb-5">
                            <div>
                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            File Name
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {questionUpload.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Uploaded By
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {
                                                    questionUpload.uploaded_by
                                                        ?.name
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Status
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p
                                                className={`rounded-full px-2 py-1 font-medium ${StatusClasses[questionUpload?.status?.value.toLowerCase()] || 'bg-gray-100 text-gray-600'}`}
                                            >
                                                {questionUpload?.status?.label}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {questionUpload.subject && (
                                    <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                        <div className="flex items-center justify-between py-2">
                                            <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                Subject
                                            </h6>
                                            <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                <p className="font-semibold">
                                                    {questionUpload.subject}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {(questionUpload.total_rows ||
                                    questionUpload.successful_rows ||
                                    questionUpload.failed_rows) && (
                                    <>
                                        <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                            <div className="flex items-center justify-between py-2">
                                                <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                    Total Rows
                                                </h6>
                                                <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                    <p className="font-semibold">
                                                        {questionUpload.total_rows ||
                                                            0}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                            <div className="flex items-center justify-between py-2">
                                                <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                    Successful Rows
                                                </h6>
                                                <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                    <p className="font-semibold text-green-600">
                                                        {questionUpload.successful_rows ||
                                                            0}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                            <div className="flex items-center justify-between py-2">
                                                <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                    Failed Rows
                                                </h6>
                                                <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                    <p className="font-semibold text-red-600">
                                                        {questionUpload.failed_rows ||
                                                            0}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {questionUpload.total_rows > 0 && (
                                            <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                                <div className="flex items-center justify-between py-2">
                                                    <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                        Success Rate
                                                    </h6>
                                                    <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                        <p className="font-semibold">
                                                            {Math.round(
                                                                ((questionUpload.successful_rows ||
                                                                    0) /
                                                                    questionUpload.total_rows) *
                                                                    100,
                                                            )}
                                                            %
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}

                                {questionUpload.started_at && (
                                    <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                        <div className="flex items-center justify-between py-2">
                                            <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                Processing Started
                                            </h6>
                                            <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                <p className="font-semibold">
                                                    {processDate(
                                                        questionUpload.started_at,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {questionUpload.completed_at && (
                                    <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                        <div className="flex items-center justify-between py-2">
                                            <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                Processing Completed
                                            </h6>
                                            <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                <p className="font-semibold">
                                                    {processDate(
                                                        questionUpload.completed_at,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Uploaded Date & Time
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {processDate(
                                                    questionUpload?.created_at,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {questionUpload.errors && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <div>
                                <h5 className="text-lg font-semibold text-[#dc3545] flex items-center gap-2">
                                    <FontAwesomeIcon icon="fas fa-exclamation-triangle" />
                                    Upload Issues Found
                                </h5>
                                <p className="text-sm text-gray-600 mt-1">
                                    Please review and correct these issues in your CSV file, then try uploading again.
                                </p>
                            </div>
                        </div>

                        {/* Help Section */}
                        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
                            <h6 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                                <FontAwesomeIcon icon="fas fa-info-circle" />
                                How to Fix These Errors
                            </h6>
                            <div className="text-sm text-blue-700 space-y-2">
                                <p><strong>1. Download your CSV file</strong> using the "Download File" button above</p>
                                <p><strong>2. Open it in Excel or Google Sheets</strong></p>
                                <p><strong>3. Fix the errors</strong> shown below (check row numbers and column names)</p>
                                <p><strong>4. Save and re-upload</strong> your corrected file</p>
                                <p><strong>💡 Tip:</strong> You can also download the sample CSV template for reference</p>
                            </div>
                        </div>

                        {Array.isArray(questionUpload.errors) && (
                            <div className="mb-5">
                                <div className="space-y-4">
                                    {questionUpload.errors.map((error, index) => (
                                        <div key={index} className="rounded-lg border border-red-200 bg-red-50 p-4">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 flex-shrink-0">
                                                    <span className="text-sm font-bold text-red-600">
                                                        {error.row}
                                                    </span>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="mb-4">
                                                        <div className="bg-red-600 text-white px-3 py-2 rounded-t-lg">
                                                            <h6 className="font-bold flex items-center gap-2">
                                                                📍 Row {error.row} - {(() => {
                                                                    // For database constraint errors, extract column from error message
                                                                    if (!error.attribute && error.errors && error.errors[0]) {
                                                                        const dbError = error.errors[0];
                                                                        const keyMatch = dbError.match(/for key '([^']+)'/i);
                                                                        if (keyMatch) {
                                                                            const columnName = keyMatch[1].replace('_unique', '').replace('questions_', '');
                                                                            return `Column "${columnName}"`;
                                                                        }
                                                                    }
                                                                    return `Column "${error.attribute || 'Unknown'}"`;
                                                                })()}
                                                            </h6>
                                                        </div>
                                                        
                                                        <div className="bg-white border-2 border-red-600 rounded-b-lg p-4">
                                                            {/* Process each error with detailed explanations */}
                                                            {Array.isArray(error.errors) ? (
                                                                error.errors.map((err, errIndex) => {
                                                                    const details = getDetailedErrorExplanation(err, error.attribute);
                                                                    return (
                                                                        <div key={errIndex} className="mb-4 last:mb-0">
                                                                            {/* Problem Statement */}
                                                                            <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded">
                                                                                <div className="font-bold text-red-800 mb-2">🚨 Problem:</div>
                                                                                <div className="text-red-700">{details.problem}</div>
                                                                            </div>
                                                                            
                                                                            {/* Solution */}
                                                                            <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded">
                                                                                <div className="font-bold text-blue-800 mb-2">💡 How to Fix:</div>
                                                                                <div className="text-blue-700">{details.solution}</div>
                                                                            </div>
                                                                            
                                                                            {/* Example */}
                                                                            <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded">
                                                                                <div className="font-bold text-green-800 mb-2">✅ Example:</div>
                                                                                <code className="text-green-700 bg-green-100 px-2 py-1 rounded">{details.example}</code>
                                                                            </div>
                                                                            
                                                                            {/* Acceptable Values */}
                                                                            <div className="mb-3 p-3 bg-gray-50 border border-gray-200 rounded">
                                                                                <div className="font-bold text-gray-800 mb-2">📋 Acceptable Values:</div>
                                                                                <ul className="list-disc list-inside text-gray-700 space-y-1">
                                                                                    {details.acceptable.map((item, idx) => (
                                                                                        <li key={idx}>{item}</li>
                                                                                    ))}
                                                                                </ul>
                                                                            </div>
                                                                            
                                                                            {/* Technical Details (Collapsed) */}
                                                                            <details className="mt-3">
                                                                                <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800 font-medium">
                                                                                    🔧 Technical Error Details
                                                                                </summary>
                                                                                <div className="mt-2 p-2 bg-gray-100 border rounded text-xs text-gray-700">
                                                                                    {err}
                                                                                </div>
                                                                            </details>
                                                                        </div>
                                                                    );
                                                                })
                                                            ) : (
                                                                (() => {
                                                                    const details = getDetailedErrorExplanation(error.message || 'Unknown error', error.attribute);
                                                                    return (
                                                                        <div>
                                                                            {/* Problem Statement */}
                                                                            <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded">
                                                                                <div className="font-bold text-red-800 mb-2">🚨 Problem:</div>
                                                                                <div className="text-red-700">{details.problem}</div>
                                                                            </div>
                                                                            
                                                                            {/* Solution */}
                                                                            <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded">
                                                                                <div className="font-bold text-blue-800 mb-2">💡 How to Fix:</div>
                                                                                <div className="text-blue-700">{details.solution}</div>
                                                                            </div>
                                                                            
                                                                            {/* Example */}
                                                                            <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded">
                                                                                <div className="font-bold text-green-800 mb-2">✅ Example:</div>
                                                                                <code className="text-green-700 bg-green-100 px-2 py-1 rounded">{details.example}</code>
                                                                            </div>
                                                                            
                                                                            {/* Acceptable Values */}
                                                                            <div className="mb-3 p-3 bg-gray-50 border border-gray-200 rounded">
                                                                                <div className="font-bold text-gray-800 mb-2">📋 Acceptable Values:</div>
                                                                                <ul className="list-disc list-inside text-gray-700 space-y-1">
                                                                                    {details.acceptable.map((item, idx) => (
                                                                                        <li key={idx}>{item}</li>
                                                                                    ))}
                                                                                </ul>
                                                                            </div>
                                                                            
                                                                            {/* Technical Details (Collapsed) */}
                                                                            <details className="mt-3">
                                                                                <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800 font-medium">
                                                                                    🔧 Technical Error Details
                                                                                </summary>
                                                                                <div className="mt-2 p-2 bg-gray-100 border rounded text-xs text-gray-700">
                                                                                    {error.message || 'Unknown error'}
                                                                                </div>
                                                                            </details>
                                                                        </div>
                                                                    );
                                                                })()
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Show current values for context */}
                                                    {error.values && (
                                                        <div className="rounded border border-red-300 bg-red-100 p-3">
                                                            <div className="text-sm font-medium text-red-800 mb-2">
                                                                Current data in row {error.row}:
                                                            </div>
                                                            <div className="text-xs text-red-700 font-mono bg-white p-3 rounded border border-red-200 max-h-40 min-h-[100px] overflow-auto">
                                                                {typeof error.values === 'object' 
                                                                    ? Object.entries(error.values).map(([key, value]) => (
                                                                        <div key={key} className="mb-1 last:mb-0 break-words">
                                                                            <strong className="text-red-800">{key}:</strong> 
                                                                            <span className="ml-2 break-all">
                                                                                "{String(value).length > 100 
                                                                                    ? `${String(value).substring(0, 100)}...` 
                                                                                    : String(value)}"
                                                                            </span>
                                                                        </div>
                                                                    ))
                                                                    : (
                                                                        <div className="break-words">
                                                                            {String(error.values).length > 500 
                                                                                ? `${String(error.values).substring(0, 500)}...`
                                                                                : String(error.values)
                                                                            }
                                                                        </div>
                                                                    )
                                                                }
                                                            </div>
                                                            {/* Show full data option for very long content */}
                                                            {(typeof error.values === 'object' && Object.values(error.values).some(val => String(val).length > 100)) ||
                                                             (typeof error.values === 'string' && error.values.length > 500) ? (
                                                                <details className="mt-2">
                                                                    <summary className="cursor-pointer text-xs text-red-700 hover:text-red-800 font-medium">
                                                                        👁️ Show complete data (may be very long)
                                                                    </summary>
                                                                    <div className="mt-2 text-xs text-red-700 font-mono bg-white p-3 rounded border border-red-200 max-h-60 overflow-auto">
                                                                        {typeof error.values === 'object' 
                                                                            ? Object.entries(error.values).map(([key, value]) => (
                                                                                <div key={key} className="mb-1 last:mb-0 break-all">
                                                                                    <strong className="text-red-800">{key}:</strong> 
                                                                                    <span className="ml-2">"{String(value)}"</span>
                                                                                </div>
                                                                            ))
                                                                            : (
                                                                                <div className="break-all">
                                                                                    {String(error.values)}
                                                                                </div>
                                                                            )
                                                                        }
                                                                    </div>
                                                                </details>
                                                            ) : null}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {typeof questionUpload.errors === 'string' && (
                            <div className="mb-5">
                                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                                    <h6 className="font-semibold text-red-800 mb-2">General Error</h6>
                                    <p className="text-red-700 mb-3">
                                        {(() => {
                                            const details = getDetailedErrorExplanation(questionUpload.errors);
                                            return details.problem;
                                        })()}
                                    </p>
                                    <div className="text-sm text-red-600">
                                        Original error: {questionUpload.errors}
                                    </div>
                                </div>
                            </div>
                        )}

                        {typeof questionUpload.errors === 'object' &&
                            !Array.isArray(questionUpload.errors) && (
                                <div className="mb-5">
                                    <div className="space-y-3">
                                        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                                            <h6 className="font-semibold text-red-800 mb-2">
                                                {questionUpload.errors.type === 'job_failed'
                                                    ? '🔄 Processing Failed'
                                                    : questionUpload.errors.type === 'system_error'
                                                    ? '⚠️ System Error'
                                                    : '❌ Import Error'}
                                            </h6>
                                            
                                            <div className="mb-4">
                                                <p className="text-red-700 font-medium mb-2">
                                                    {(() => {
                                                        const details = getDetailedErrorExplanation(questionUpload.errors.message || 'An error occurred during import');
                                                        return details.problem;
                                                    })()}
                                                </p>
                                                <div className="text-sm text-red-600">
                                                    Original error: {questionUpload.errors.message || 'An error occurred during import'}
                                                </div>
                                            </div>

                                            {questionUpload.errors.attempts && (
                                                <div className="mb-3 p-3 bg-orange-100 border border-orange-200 rounded">
                                                    <p className="text-sm text-orange-800">
                                                        <FontAwesomeIcon icon="fas fa-clock" className="mr-2" />
                                                        System attempted to process this file {questionUpload.errors.attempts} times but failed.
                                                        This usually indicates a serious file format or data issue.
                                                    </p>
                                                </div>
                                            )}

                                            {questionUpload.errors.trace && (
                                                <details className="mt-3">
                                                    <summary className="cursor-pointer text-sm font-medium text-red-700 hover:text-red-800 mb-2">
                                                        🔧 Technical Details (for developers)
                                                    </summary>
                                                    <pre className="mt-2 max-h-40 overflow-auto rounded bg-red-100 p-3 text-xs text-red-800 border">
                                                        {questionUpload.errors.trace}
                                                    </pre>
                                                </details>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                        {/* Common Solutions Section */}
                        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                            <h6 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                                <FontAwesomeIcon icon="fas fa-lightbulb" />
                                Common Solutions
                            </h6>
                            <div className="space-y-3 text-sm text-green-700">
                                <div className="flex items-start gap-2">
                                    <FontAwesomeIcon icon="fas fa-check-circle" className="text-green-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <strong>File Format:</strong> Ensure your file is saved as CSV (.csv) format, not Excel (.xlsx)
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <FontAwesomeIcon icon="fas fa-check-circle" className="text-green-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <strong>Column Headers:</strong> First row must contain exact column names as shown in sample file
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <FontAwesomeIcon icon="fas fa-check-circle" className="text-green-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <strong>Required Fields:</strong> Don't leave required columns empty (marked with * in sample)
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <FontAwesomeIcon icon="fas fa-check-circle" className="text-green-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <strong>Special Characters:</strong> Avoid special characters in question codes and option text
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <FontAwesomeIcon icon="fas fa-check-circle" className="text-green-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <strong>File Size:</strong> Keep CSV files under 50MB for best performance
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
