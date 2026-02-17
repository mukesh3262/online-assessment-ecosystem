import Breadcrumb from '@/Components/Admin/Breadcrumb';
import DownloadButton from '@/Components/Admin/Buttons/DownloadButton';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import SimpleTour, { TourButton } from '@/Components/Admin/GuidedTour/SimpleTour';
import CsvPreview from '@/Components/Admin/CsvPreview';
import ValidationChecklist from '@/Components/Admin/ValidationChecklist';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import axios from 'axios';

export default function QuestionUploadAddEnhanced({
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
            selector: '[data-tour="validation-checklist"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Validation Checklist</h3>
                    <p>Real-time validation ensures your file is ready:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>Automatic encoding detection and conversion</li>
                        <li>Header validation and column checking</li>
                        <li>Data format verification</li>
                        <li>Instant feedback on any issues</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600">Fix any errors before uploading!</p>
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
    const { data, setData, post, errors, processing } = useForm({
        name: '',
        attachment: null,
    });
    
    // Validation states
    const [isValidating, setIsValidating] = useState(false);
    const [validationResult, setValidationResult] = useState(null);
    const [showPreview, setShowPreview] = useState(false);
    const [fileError, setFileError] = useState(null);

    // Handle file input change with validation
    const handleOptionValueChange = async (e) => {
        if (e.target.files?.length > 0) {
            const file = e.target.files[0];
            setData('attachment', file);
            setFileError(null);
            
            // Client-side validation
            const extension = file.name.split('.').pop().toLowerCase();
            if (!['csv', 'txt'].includes(extension)) {
                setFileError('Please upload a CSV file (.csv or .txt format)');
                setValidationResult(null);
                return;
            }
            
            if (file.size > 10485760) { // 10MB
                setFileError('File size exceeds 10MB limit');
                setValidationResult(null);
                return;
            }
            
            // Server-side pre-validation
            await validateFile(file);
        } else {
            setData('attachment', null);
            setValidationResult(null);
        }
    };
    
    // Validate file on server
    const validateFile = async (file) => {
        setIsValidating(true);
        setValidationResult(null);
        
        const formData = new FormData();
        formData.append('file', file);
        
        try {
            const response = await axios.post(route('admin.uploads.pre-validate'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            
            if (response.data.success) {
                setValidationResult(response.data.validation);
                
                // Show preview automatically if there are errors
                if (!response.data.validation.is_valid && response.data.validation.errors?.length > 0) {
                    // Auto-show preview for files with errors
                    // setShowPreview(true);
                }
            }
        } catch (error) {
            console.error('Validation error:', error);
            if (error.response?.data?.validation) {
                setValidationResult(error.response.data.validation);
            } else {
                setFileError('Failed to validate file. Please try again.');
            }
        } finally {
            setIsValidating(false);
        }
    };
    
    // Download fixed CSV
    const handleDownloadFixed = async () => {
        if (!data.attachment) return;
        
        const formData = new FormData();
        formData.append('file', data.attachment);
        
        try {
            const response = await axios.post(route('admin.uploads.fix-csv'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                responseType: 'blob',
            });
            
            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', data.attachment.name.replace('.csv', '_fixed.csv'));
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Fix CSV error:', error);
            setFileError('Failed to fix CSV file.');
        }
    };

    // handle form submit
    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Check validation result before submitting
        if (validationResult && !validationResult.is_valid) {
            setFileError('Please fix validation errors before uploading');
            return;
        }

        post(route('admin.uploads.store'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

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
                    <div className="panel space-y-8">
                        <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                            <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                                Import Questions with Validation
                            </h5>

                            <div className="flex items-center gap-2" data-tour="download-sample">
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
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <div data-tour="upload-name">
                                        {/* Upload Name */}
                                        <div className="mb-3">
                                            <InputLabel
                                                htmlFor="name"
                                                value="Upload Name"
                                                required
                                            />

                                            <TextInput
                                                id="name"
                                                name="name"
                                                value={data.name}
                                                placeholder="Enter Upload Name"
                                                isFocused={true}
                                                onChange={(e) =>
                                                    setData('name', e.target.value)
                                                }
                                            />

                                            <InputError
                                                message={errors.name}
                                                className="mt-2"
                                            />
                                        </div>
                                    </div>

                                    {/* CSV file */}
                                    <div className="mb-3" data-tour="file-selection">
                                        <InputLabel
                                            htmlFor="attachment_file"
                                            value="File"
                                            required
                                        />

                                        <div className="space-y-2">
                                            <input
                                                type="file"
                                                name="attachment"
                                                className="form-input"
                                                onChange={handleOptionValueChange}
                                                accept=".csv,.txt"
                                                disabled={isValidating}
                                            />
                                            
                                            {isValidating && (
                                                <div className="flex items-center text-sm text-blue-600">
                                                    <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                    </svg>
                                                    Validating file...
                                                </div>
                                            )}
                                            
                                            {/* Validation Actions */}
                                            {validationResult && data.attachment && (
                                                <div className="flex gap-2 mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPreview(true)}
                                                        className="btn btn-sm btn-outline-primary"
                                                    >
                                                        <FontAwesomeIcon icon="fas fa-eye" className="mr-1" />
                                                        Preview Data
                                                    </button>
                                                    
                                                    {!validationResult.is_valid && (
                                                        <button
                                                            type="button"
                                                            onClick={handleDownloadFixed}
                                                            className="btn btn-sm btn-outline-warning"
                                                        >
                                                            <FontAwesomeIcon icon="fas fa-wrench" className="mr-1" />
                                                            Download Fixed CSV
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <InputError
                                            message={fileError || errors.attachment}
                                            className="mt-2"
                                        />
                                    </div>
                                    
                                    {/* Validation Checklist */}
                                    <div data-tour="validation-checklist">
                                        <ValidationChecklist 
                                            file={data.attachment}
                                            validationResult={validationResult}
                                        />
                                    </div>
                                </div>
                                
                                <div data-tour="format-requirements">
                                    {/* CSV info */}
                                    <div className="break-words rounded-lg bg-blue-500 p-6 text-white">
                                        <h2 className="text-lg font-bold">
                                            Important notes:
                                        </h2>
                                        <ul className="mt-2 list-inside list-disc space-y-2">
                                            <li>
                                                Question types must be {''}
                                                <span className="font-bold">
                                                    mcq or blanks
                                                </span>
                                            </li>
                                            <li>
                                                Subject must be {''}
                                                <span className="font-bold">
                                                    {subjects.join(', ')}
                                                </span>
                                            </li>
                                            <li>
                                                All column data must be {''}
                                                <span className="font-bold">
                                                    without double quotes (")
                                                </span>
                                            </li>
                                            <li>
                                                Image related link must include file
                                                name with extentions. ex. {''}
                                                <span className="font-bold">
                                                    https://res.cloudinary.com/demo/basketball_shot.jpg
                                                </span>
                                            </li>
                                        </ul>
                                    </div>
                                    
                                    {/* Enhanced validation features */}
                                    <div className="mt-4 break-words rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6">
                                        <h2 className="text-lg font-bold text-green-800 dark:text-green-300">
                                            Enhanced Validation Features:
                                        </h2>
                                        <ul className="mt-2 list-inside list-disc space-y-2 text-green-700 dark:text-green-400">
                                            <li>
                                                <strong>Automatic encoding detection</strong> - Handles UTF-8, ISO-8859-1, Windows-1252
                                            </li>
                                            <li>
                                                <strong>BOM removal</strong> - Automatically removes byte order marks
                                            </li>
                                            <li>
                                                <strong>Real-time preview</strong> - See first 10 rows before uploading
                                            </li>
                                            <li>
                                                <strong>Detailed error reporting</strong> - Know exactly which rows have issues
                                            </li>
                                            <li>
                                                <strong>Fix common issues</strong> - Download auto-corrected CSV file
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="!mt-6 flex items-center justify-end gap-3">
                                <LinkButton href={route('admin.uploads.index')}>
                                    Cancel
                                </LinkButton>

                                <PrimaryButton 
                                    disabled={
                                        processing || 
                                        isValidating || 
                                        !data.attachment || 
                                        !data.name ||
                                        (validationResult && !validationResult.is_valid)
                                    }
                                >
                                    {processing ? 'Importing...' : 'Import'}
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </SimpleTour>
            
            {/* CSV Preview Modal */}
            {showPreview && validationResult && (
                <CsvPreview
                    validationResult={validationResult}
                    onClose={() => setShowPreview(false)}
                />
            )}
        </AuthenticatedLayout>
    );
}