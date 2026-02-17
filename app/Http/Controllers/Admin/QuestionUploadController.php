<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enum\QuestionUploadStatusEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\QuestionUploadRequest;
use App\Http\Resources\Admin\QuestionUploadResource;
use App\Jobs\QuestionUploadJob;
use App\Models\QuestionUpload;
use App\Models\Subject;
use App\Pipelines\Admin\Common\SortPipeline;
use App\Services\CsvValidatorService;
use App\Pipelines\Admin\QuestionUpload\FilterPipeline;
use App\Exceptions\QuestionUpload\FileProcessingException;
use App\Services\QuestionUpload\ErrorSanitizer;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class QuestionUploadController extends Controller
{
    private ErrorSanitizer $errorSanitizer;

    public function __construct()
    {
        $this->errorSanitizer = new ErrorSanitizer();
    }

    public function index(Request $request): InertiaResponse
    {
        $this->authorize('question upload list');

        $questionUploads = app(Pipeline::class)
            ->send(QuestionUpload::query())
            ->through([
                new FilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        // filter options
        $filterOptions = [
            'uploadStatuses' => [
                ['value' => '', 'label' => 'All'],
                ...QuestionUploadStatusEnum::toArray(),
            ],
        ];

        return inertia('Admin/QuestionUpload/List', [
            'questionUploads' => QuestionUploadResource::collection($questionUploads),
            'pagination' => $questionUploads->toArray(),
            'filterOptions' => $filterOptions,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function create(): InertiaResponse
    {
        $this->authorize('question upload add');

        $subjects = Subject::pluck('name')->toArray();

        return inertia('Admin/QuestionUpload/Add', [
            'success' => session('success'),
            'subjects' => $subjects,
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function store(QuestionUploadRequest $request): RedirectResponse
    {
        $this->authorize('question upload add');

        try {
            $updateData = $request->validated();
            $updateData['uploaded_by_id'] = auth()->id();
            
            if ($request->hasFile('attachment')) {
                // Validate file before processing
                $file = $request->file('attachment');
                $maxSize = 10 * 1024 * 1024; // 10MB
                
                if ($file->getSize() > $maxSize) {
                    throw FileProcessingException::fileTooLarge($maxSize);
                }
                
                // Validate file extension
                $allowedExtensions = ['csv', 'xlsx', 'xls'];
                $extension = strtolower($file->getClientOriginalExtension());
                
                if (!in_array($extension, $allowedExtensions)) {
                    throw FileProcessingException::invalidFormat($extension, $allowedExtensions);
                }
                
                // Check if file is empty
                if ($file->getSize() === 0) {
                    throw FileProcessingException::emptyFile();
                }
                
                // Generate secure filename
                $filename = uniqid('questions_' . date('Ymd_His_')) . '.' . $extension;
                
                try {
                    Storage::put("question/uploads/{$filename}", $file->getContent());
                } catch (\Exception $e) {
                    Log::error('File upload failed', [
                        'error' => $e->getMessage(),
                        'filename' => $filename,
                        'user_id' => auth()->id(),
                    ]);
                    throw new FileProcessingException('Unable to save the uploaded file. Please try again.');
                }
                
                $updateData['file'] = $filename;
            } else {
                throw new FileProcessingException('No file was uploaded. Please select a file to upload.');
            }
            
            $questionUpload = QuestionUpload::create($updateData);

            // Dispatch job to queue for async processing
            dispatch(
                new QuestionUploadJob(
                    $questionUpload->getKey(),
                )
            )->onQueue('imports');

            return to_route('admin.uploads.show', $questionUpload->uuid)
                ->with([
                    'success' => [
                        'dialog_type' => 'info',
                        'message' => 'File uploaded successfully. Processing will begin shortly.',
                        'uuid' => Str::uuid(),
                    ],
                ]);
        } catch (FileProcessingException $e) {
            Log::warning('File processing error during upload', [
                'error' => $e->getMessage(),
                'user_id' => auth()->id(),
            ]);
            
            return back()->with([
                'error' => $e->getUserMessage(),
                'uuid' => Str::uuid(),
            ])->withInput();
        } catch (Throwable $th) {
            Log::error('Unexpected error during file upload', [
                'error' => $th->getMessage(),
                'trace' => $th->getTraceAsString(),
                'user_id' => auth()->id(),
            ]);
            
            return back()->with([
                'error' => $this->errorSanitizer->getUserFriendlyMessage($th),
                'uuid' => Str::uuid(),
            ])->withInput();
        }
    }

    public function show(QuestionUpload $upload): InertiaResponse
    {
        $this->authorize('question upload view');

        return inertia('Admin/QuestionUpload/Detail', [
            'questionUpload' => new QuestionUploadResource($upload),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function destroy(QuestionUpload $upload): RedirectResponse
    {
        $this->authorize('question upload delete');

        try {
            $upload->delete();

            return to_route('admin.uploads.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'confirm', // info | confirm
                        'message' => __('basecode/admin.deleted', ['entity' => 'Question upload']),
                    ],
                    'uuid' => Str::uuid(),
                ]);
        } catch (Throwable $th) {
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function download(): BinaryFileResponse
    {
        $sampleFile = public_path('sample/sample-questions.csv');

        return response()->download($sampleFile);
    }

    /**
     * Pre-validate CSV file before upload
     */
    public function preValidate(Request $request)
    {
        $this->authorize('question upload add');

        try {
            $request->validate([
                'file' => [
                    'required',
                    'file',
                    'max:10240', // 10MB
                    'mimetypes:text/csv,text/plain,application/csv,application/vnd.ms-excel'
                ]
            ]);

            $validator = new CsvValidatorService();
            $validationResult = $validator->validateCsvFile($request->file('file'));

            return response()->json([
                'success' => true,
                'validation' => $validationResult
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'validation' => [
                    'is_valid' => false,
                    'errors' => [
                        [
                            'type' => 'validation_error',
                            'message' => $e->validator->errors()->first()
                        ]
                    ],
                    'warnings' => [],
                    'info' => [],
                    'preview' => [],
                    'statistics' => []
                ]
            ], 422);
        } catch (Throwable $th) {
            Log::error('Pre-validation failed', [
                'error' => $th->getMessage(),
                'trace' => $th->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'validation' => [
                    'is_valid' => false,
                    'errors' => [
                        [
                            'type' => 'system_error',
                            'message' => 'Failed to validate file: ' . $th->getMessage()
                        ]
                    ],
                    'warnings' => [],
                    'info' => [],
                    'preview' => [],
                    'statistics' => []
                ]
            ], 500);
        }
    }

    /**
     * Fix common CSV issues and re-download
     */
    public function fixCsv(Request $request)
    {
        $this->authorize('question upload add');

        try {
            $request->validate([
                'file' => [
                    'required',
                    'file',
                    'max:10240',
                    'mimetypes:text/csv,text/plain,application/csv,application/vnd.ms-excel'
                ]
            ]);

            $validator = new CsvValidatorService();
            $content = file_get_contents($request->file('file')->getRealPath());
            $fixedContent = $validator->fixCommonIssues($content);

            $fileName = pathinfo($request->file('file')->getClientOriginalName(), PATHINFO_FILENAME);
            $fileName = $fileName . '_fixed.csv';

            return response($fixedContent, 200)
                ->header('Content-Type', 'text/csv')
                ->header('Content-Disposition', 'attachment; filename="' . $fileName . '"');

        } catch (Throwable $th) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to fix CSV file: ' . $th->getMessage()
            ], 500);
        }
    }

    public function progress(QuestionUpload $upload)
    {
        $this->authorize('question upload view');

        $progressKey = "question_upload_progress_{$upload->id}";
        $progress = cache($progressKey, [
            'status' => $upload->status,
            'progress' => 0,
            'message' => 'No progress data available',
            'processed_rows' => 0,
            'total_rows' => $upload->total_rows ?? 0,
            'errors' => [],
            'warnings' => [],
        ]);

        return response()->json([
            'upload_id' => $upload->id,
            'upload_status' => $upload->status,
            'progress_data' => $progress,
            'upload_info' => [
                'name' => $upload->name,
                'subject' => $upload->subject,
                'total_rows' => $upload->total_rows,
                'successful_rows' => $upload->successful_rows,
                'failed_rows' => $upload->failed_rows,
                'created_at' => $upload->created_at,
                'started_at' => $upload->started_at,
                'completed_at' => $upload->completed_at,
            ],
        ]);
    }

    public function retry(QuestionUpload $upload): RedirectResponse
    {
        $this->authorize('question upload add');

        try {
            if ($upload->status !== QuestionUpload::STATUS_FAILED) {
                throw new Exception('Only failed uploads can be retried.');
            }

            $upload->update([
                'status' => QuestionUpload::STATUS_IN_QUEUE,
                'started_at' => null,
                'completed_at' => null,
                'errors' => null,
                'total_rows' => 0,
                'successful_rows' => 0,
                'failed_rows' => 0,
            ]);

            // Dispatch job to queue for async processing
            dispatch(
                new QuestionUploadJob($upload->getKey())
            )->onQueue('imports');

            return to_route('admin.uploads.show', $upload->uuid)
                ->with([
                    'success' => [
                        'dialog_type' => 'info',
                        'message' => 'Upload has been queued for retry.',
                        'uuid' => Str::uuid(),
                    ],
                ]);
        } catch (Throwable $th) {
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }
}
