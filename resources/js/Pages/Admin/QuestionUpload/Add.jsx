import Breadcrumb from '@/Components/Admin/Breadcrumb';
import DownloadButton from '@/Components/Admin/Buttons/DownloadButton';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import SimpleTour, { TourButton } from '@/Components/Admin/GuidedTour/SimpleTour';
import FileUploadZone from '@/Components/Admin/FileUpload/FileUploadZone';
import UploadProgress from '@/Components/Admin/FileUpload/UploadProgress';
import UploadChecklist from '@/Components/Admin/FileUpload/UploadChecklist';
import { InlineHelp, QuickTips, ValidationMessage } from '@/Components/Admin/FileUpload/HelpTooltips';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, useForm, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function QuestionUploadAdd({
    auth,
    success,
    error,
    uuid,
    subjects,
}) {
    const [startTourFunction, setStartTourFunction] = useState(null);

    // Tour steps for CSV Upload
    const csvUploadTourSteps = [
        {
            selector: '[data-tour="upload-welcome"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Welcome to Bulk Question Import!</h3>
                    <p>Import multiple questions at once using CSV files. This is perfect for:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>Adding questions in bulk from existing question banks</li>
                        <li>Importing questions created in spreadsheet software</li>
                        <li>Migrating questions from other systems</li>
                    </ul>
                </div>
            ),
        },
        {
            selector: '[data-tour="download-sample"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Download Sample CSV</h3>
                    <p>Start by downloading the sample CSV template:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>Shows exactly how to format your questions</li>
                        <li>Includes examples for MCQ and Fill-in-the-blank questions</li>
                        <li>Demonstrates proper column structure and data types</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600">Always use this template as your starting point!</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="upload-name"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Upload Name</h3>
                    <p>Give your upload a descriptive name for tracking:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>Use clear names like "Physics Chapter 1 Questions"</li>
                        <li>Include subject and topic for easy identification</li>
                        <li>This helps with upload management and organization</li>
                    </ul>
                </div>
            ),
        },
        {
            selector: '[data-tour="file-selection"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Select Your CSV File</h3>
                    <p>Upload your prepared CSV file:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>File must be in .csv format</li>
                        <li>Must follow the exact column structure from sample</li>
                        <li>Check file size limits (usually under 10MB)</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600">Double-check your CSV format before uploading!</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="format-requirements"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Format Requirements</h3>
                    <p>Pay attention to these critical formatting rules:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li><strong>Question Types:</strong> Must be "mcq" or "blanks" exactly</li>
                        <li><strong>Subjects:</strong> Must match existing subjects in system</li>
                        <li><strong>No Quotes:</strong> Remove all double quotes (") from content</li>
                        <li><strong>Images:</strong> Include file extensions (.jpg, .png, etc.)</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600">Most upload errors come from format issues!</p>
                </div>
            ),
        },
    ];

    // state for form
    const { data, setData, post, errors, processing, progress, reset } = useForm({
        name: '',
        attachment: null,
    });

    // Upload states
    const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, processing, success, error
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadError, setUploadError] = useState(null);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    // Quick tips for users
    const quickTips = [
        'Ensure your CSV file follows the exact format shown in the sample template',
        'Question types must be either "mcq" or "blanks" - no other values are accepted',
        'Remove all double quotes (") from your content before uploading',
        'For images, include the complete URL with file extension (e.g., .jpg, .png)',
        'Save your Excel file as CSV format before uploading - .xlsx files are not supported',
        'Check that all required columns are filled - empty required fields will cause errors',
        'Subject names must match exactly with the available options',
        'You can upload multiple questions at once - up to 1000 rows per file',
    ];

    // Handle file selection
    const handleFileSelect = (file) => {
        setData('attachment', file);
        setUploadError(null);
        if (file) {
            // Auto-generate name if empty
            if (!data.name) {
                const fileName = file.name.replace('.csv', '');
                setData('name', `Upload - ${fileName} - ${new Date().toLocaleDateString()}`);
            }
        }
    };

    // Handle download sample
    const handleDownloadSample = () => {
        window.location.href = route('admin.uploads.download');
    };

    // Handle form submit with progress tracking
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!data.attachment) {
            setUploadError('Please select a CSV file to upload');
            return;
        }

        if (!data.name || data.name.trim() === '') {
            setUploadError('Please provide a name for this upload');
            return;
        }

        setUploadStatus('uploading');
        setUploadError(null);
        setUploadProgress(0);

        // Simulate progress updates
        const progressInterval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 90) {
                    clearInterval(progressInterval);
                    return 90;
                }
                return prev + 10;
            });
        }, 500);

        post(route('admin.uploads.store'), {
            forceFormData: true,
            preserveScroll: true,
            onProgress: (progress) => {
                const percent = Math.round(progress.percentage);
                setUploadProgress(percent);
                if (percent > 50) {
                    setUploadStatus('processing');
                }
            },
            onSuccess: () => {
                clearInterval(progressInterval);
                setUploadProgress(100);
                setUploadStatus('success');
                // Server automatically redirects to detail page via Inertia
                // No manual redirect needed here
            },
            onError: (errors) => {
                clearInterval(progressInterval);
                setUploadStatus('error');
                setUploadError(errors.attachment || 'Upload failed. Please check your file and try again.');
            },
        });
    };

    // Handle retry
    const handleRetry = () => {
        setUploadStatus('idle');
        setUploadProgress(0);
        setUploadError(null);
    };

    // Effect to handle responsive design
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) {
                setShowMobileMenu(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title={`Import`} />

            <div className="flex items-center justify-between">
                <Breadcrumb
                    breadcrumbs={[
                        {
                            to: route('admin.uploads.index'),
                            label: 'Uploads',
                        },
                        { label: 'Import' },
                    ]}
                />
                
                <div className="ml-auto">
                    {startTourFunction ? (
                        <TourButton onStartTour={startTourFunction} tourKey="csv-upload" />
                    ) : (
                        <button 
                            className="btn btn-outline-info btn-sm" 
                            disabled 
                            title="Tour is loading..."
                        >
                            <FontAwesomeIcon icon="fas fa-question-circle" className="mr-2" />
                            Help Tour (Loading...)
                        </button>
                    )}
                </div>
            </div>

            <SimpleTour 
                tourKey="csv-upload" 
                steps={csvUploadTourSteps}
                onTourControlReady={(tourFunction) => {
                    console.log('QuestionUploadAdd: Received function from SimpleTour');
                    setStartTourFunction(() => tourFunction);
                    console.log('QuestionUploadAdd: Function stored using functional update');
                }}
            >
                {/* Main Content */}
                <div className="pt-5" data-tour="upload-welcome">
                    {/* Mobile responsive header */}
                    <div className="mb-4 md:hidden">
                        <button
                            onClick={() => setShowMobileMenu(!showMobileMenu)}
                            className="btn btn-sm btn-outline-primary w-full"
                        >
                            <FontAwesomeIcon icon="fas fa-bars" className="mr-2" />
                            Quick Actions
                        </button>
                        {showMobileMenu && (
                            <div className="mt-2 space-y-2 animate-slide-down">
                                <DownloadButton
                                    routeUrl={route('admin.uploads.download')}
                                    className="w-full"
                                >
                                    <FontAwesomeIcon icon="fas fa-file-arrow-down" className="mr-2" />
                                    Download Sample CSV
                                </DownloadButton>
                            </div>
                        )}
                    </div>

                    {/* Quick Tips */}
                    <div className="mb-6">
                        <QuickTips tips={quickTips} />
                    </div>

                    {/* Main Upload Interface */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Left Column - Upload Form */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Upload Panel */}
                            <div className="panel">
                                <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                                    <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                                        CSV Question Import
                                    </h5>
                                    <div className="hidden md:flex items-center gap-2" data-tour="download-sample">
                                        <DownloadButton
                                            routeUrl={route('admin.uploads.download')}
                                        >
                                            <FontAwesomeIcon
                                                icon="fas fa-file-arrow-down"
                                                className="mr-2 text-lg text-white"
                                            />
                                            Download Sample CSV
                                        </DownloadButton>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit}>
                                    <div className="space-y-6">
                                        {/* Upload Name Field */}
                                        <div data-tour="upload-name">
                                            <InputLabel
                                                htmlFor="name"
                                                value="Upload Name"
                                                required
                                            />
                                            <TextInput
                                                id="name"
                                                name="name"
                                                value={data.name}
                                                placeholder="e.g., Physics Chapter 1 Questions"
                                                isFocused={true}
                                                onChange={(e) => setData('name', e.target.value)}
                                                disabled={processing}
                                            />
                                            <ValidationMessage
                                                error={errors.name}
                                                success={data.name && !errors.name ? 'Good upload name!' : null}
                                            />
                                        </div>

                                        {/* File Upload Zone */}
                                        <div data-tour="file-selection">
                                            <InputLabel
                                                htmlFor="file-upload"
                                                value="CSV File"
                                                required
                                            />
                                            <FileUploadZone
                                                onFileSelect={handleFileSelect}
                                                acceptedFormats=".csv"
                                                maxFileSize={10}
                                                currentFile={data.attachment}
                                                errors={uploadError}
                                                disabled={processing}
                                            />
                                            <ValidationMessage error={errors.attachment} />
                                        </div>

                                        {/* Inline Help */}
                                        <InlineHelp
                                            title="File Format Requirements"
                                            type="info"
                                            content={
                                                <ul className="list-disc list-inside space-y-1">
                                                    <li>File must be in CSV format (.csv extension)</li>
                                                    <li>Maximum file size: 10MB</li>
                                                    <li>UTF-8 encoding is recommended</li>
                                                    <li>First row must contain column headers</li>
                                                </ul>
                                            }
                                        />
                                    </div>

                                    {/* Form Actions */}
                                    <div className="!mt-6 flex flex-col sm:flex-row items-center justify-end gap-3">
                                        <LinkButton 
                                            href={route('admin.uploads.index')}
                                            className="w-full sm:w-auto"
                                        >
                                            Cancel
                                        </LinkButton>
                                        <PrimaryButton 
                                            disabled={processing || !data.attachment || !data.name}
                                            className="w-full sm:w-auto"
                                        >
                                            {processing ? (
                                                <>
                                                    <FontAwesomeIcon icon="fas fa-spinner" className="mr-2 animate-spin" />
                                                    Uploading...
                                                </>
                                            ) : (
                                                <>
                                                    <FontAwesomeIcon icon="fas fa-upload" className="mr-2" />
                                                    Import Questions
                                                </>
                                            )}
                                        </PrimaryButton>
                                    </div>
                                </form>
                            </div>

                            {/* Upload Progress */}
                            {uploadStatus !== 'idle' && (
                                <UploadProgress
                                    isUploading={uploadStatus === 'uploading' || uploadStatus === 'processing'}
                                    progress={uploadProgress}
                                    uploadStatus={uploadStatus}
                                    fileName={data.attachment?.name}
                                    error={uploadError}
                                    onRetry={handleRetry}
                                    estimatedTime={Math.round((100 - uploadProgress) * 0.5)}
                                />
                            )}

                            {/* Format Requirements Panel - Mobile */}
                            <div className="panel lg:hidden" data-tour="format-requirements">
                                <h3 className="text-lg font-semibold mb-4 text-dark dark:text-white-light">
                                    Format Requirements
                                </h3>
                                <div className="space-y-3">
                                    <InlineHelp
                                        title="Question Types"
                                        type="warning"
                                        content={`Must be exactly "mcq" or "blanks" (lowercase)`}
                                    />
                                    <InlineHelp
                                        title="Subjects"
                                        type="warning"
                                        content={`Must be one of: ${subjects.join(', ')}`}
                                    />
                                    <InlineHelp
                                        title="Special Characters"
                                        type="error"
                                        content='Remove all double quotes (") from your content'
                                    />
                                    <InlineHelp
                                        title="Image URLs"
                                        type="info"
                                        content="Include complete URLs with file extensions (.jpg, .png, etc.)"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Checklist and Help */}
                        <div className="space-y-6">
                            {/* Upload Checklist */}
                            <UploadChecklist
                                fileName={data.attachment?.name}
                                fileSize={data.attachment?.size}
                                subjects={subjects}
                                onDownloadSample={handleDownloadSample}
                            />

                            {/* Format Requirements - Desktop */}
                            <div className="hidden lg:block panel" data-tour="format-requirements">
                                <h3 className="text-lg font-semibold mb-4 text-dark dark:text-white-light">
                                    Format Requirements
                                </h3>
                                <div className="space-y-3">
                                    <InlineHelp
                                        title="Question Types"
                                        type="warning"
                                        content={`Must be exactly "mcq" or "blanks" (lowercase)`}
                                    />
                                    <InlineHelp
                                        title="Subjects"
                                        type="warning"
                                        content={`Must be one of: ${subjects.join(', ')}`}
                                    />
                                    <InlineHelp
                                        title="Special Characters"
                                        type="error"
                                        content='Remove all double quotes (") from your content'
                                    />
                                    <InlineHelp
                                        title="Image URLs"
                                        type="info"
                                        content="Include complete URLs with file extensions (.jpg, .png, etc.)"
                                    />
                                </div>
                            </div>

                            {/* Common Issues Help */}
                            <div className="panel">
                                <h3 className="text-lg font-semibold mb-4 text-dark dark:text-white-light">
                                    Common Issues & Solutions
                                </h3>
                                <div className="space-y-3 text-sm">
                                    <details className="border border-gray-200 dark:border-gray-700 rounded-lg">
                                        <summary className="px-4 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 font-medium">
                                            File not uploading?
                                        </summary>
                                        <div className="px-4 pb-3 pt-2 text-gray-600 dark:text-gray-400">
                                            <ul className="list-disc list-inside space-y-1">
                                                <li>Check file is .csv format (not .xlsx)</li>
                                                <li>Ensure file size is under 10MB</li>
                                                <li>Try saving with UTF-8 encoding</li>
                                            </ul>
                                        </div>
                                    </details>
                                    <details className="border border-gray-200 dark:border-gray-700 rounded-lg">
                                        <summary className="px-4 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 font-medium">
                                            Validation errors?
                                        </summary>
                                        <div className="px-4 pb-3 pt-2 text-gray-600 dark:text-gray-400">
                                            <ul className="list-disc list-inside space-y-1">
                                                <li>Download sample CSV for correct format</li>
                                                <li>Check all required fields are filled</li>
                                                <li>Verify question types are correct</li>
                                            </ul>
                                        </div>
                                    </details>
                                    <details className="border border-gray-200 dark:border-gray-700 rounded-lg">
                                        <summary className="px-4 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 font-medium">
                                            Import failing?
                                        </summary>
                                        <div className="px-4 pb-3 pt-2 text-gray-600 dark:text-gray-400">
                                            <ul className="list-disc list-inside space-y-1">
                                                <li>Remove all double quotes from content</li>
                                                <li>Check subject names match exactly</li>
                                                <li>Ensure no special characters in IDs</li>
                                            </ul>
                                        </div>
                                    </details>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </SimpleTour>
        </AuthenticatedLayout>
    );
}
