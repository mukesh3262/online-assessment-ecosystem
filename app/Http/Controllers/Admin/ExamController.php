<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enum\AssessmentClassEnum;
use App\Enum\ExamFieldEnum;
use App\Enum\ExamStatusEnum;
use App\Enum\ExamTypeEnum;
use App\Enum\QuestionTypeEnum;
use App\Enum\QuestionVerificationStatusEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ExamRequest;
use App\Http\Requests\Admin\ExamVerificationRequest;
use App\Http\Resources\Admin\ExamHistoryResource;
use App\Http\Resources\Admin\ExamResource;
use App\Http\Resources\Admin\QuestionResource;
use App\Http\Resources\Admin\UserResource;
use App\Models\Exam;
use App\Models\ExamHistory;
use App\Models\ExamLock;
use App\Models\Notification;
use App\Models\Question;
use App\Models\QuestionTag;
use App\Models\Subject;
use App\Models\User;
use App\Notifications\ExamDateChangedNotification;
use App\Pipelines\Admin\Common\SortPipeline;
use App\Pipelines\Admin\Exam\FilterPipeline;
use App\Pipelines\Admin\ExamHistory\FilterPipeline as ExamHistoryFilterPipeline;
use App\Pipelines\Admin\Question\FilterPipeline as QuestionFilterPipeline;
use App\Pipelines\Admin\User\FilterPipeline as UserFilterPipeline;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Throwable;

class ExamController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('exam list');
        $exams = app(Pipeline::class)
            ->send(Exam::query())
            ->through([
                new FilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        // filter options
        $filterOptions = [
            'examTypes' => [
                ['value' => '', 'label' => 'All'],
                ...ExamTypeEnum::toArray(),
            ],
            'examStatuses' => [
                ['value' => '', 'label' => 'All'],
                ...ExamStatusEnum::toArray(),
            ],
            'verificationStatuses' => [
                ['value' => '', 'label' => 'All'],
                ...QuestionVerificationStatusEnum::toArray(),
            ],
            'examVerificationStatuses' => [
                ...QuestionVerificationStatusEnum::toArray(),
            ]
        ];
        
        return inertia('Admin/Exam/List', [
            'exams' => ExamResource::collection($exams),
            'pagination' => $exams->toArray(),
            'filterOptions' => $filterOptions,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function getQuestions(Request $request): JsonResponse
    {
        $questions = app(Pipeline::class)
            ->send(Question::query())
            ->through([
                new QuestionFilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        // filter options
        $filterOptions = [
            'questionTypes' => [
                ['value' => '', 'label' => 'All'],
                ...QuestionTypeEnum::toArray(),
            ],
        ];

        return response()->json([
            'questions' => QuestionResource::collection($questions),
            'pagination' => $questions->toArray(),
            'filterOptions' => $filterOptions,
        ]);
    }

    public function getStudents(Request $request): JsonResponse
    {
        $students = app(Pipeline::class)
            ->send(User::query()->withCount('examAttendees'))
            ->through([
                new UserFilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        // filter options
        $filterOptions = [
            'assessmentTypes' => [
                ['value' => '', 'label' => 'All'],
                ...AssessmentClassEnum::toArray(),
            ],
        ];

        return response()->json([
            'students' => UserResource::collection($students),
            'pagination' => $students->toArray(),
            'filterOptions' => $filterOptions,
        ]);
    }

    public function getExamHistories(Request $request, Exam $exam): JsonResponse
    {
        $histories = app(Pipeline::class)
            ->send(ExamHistory::query()->where('exam_id', $exam->id)->with(['changeBy']))
            ->through([
                new ExamHistoryFilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

            // filter options
        $filterOptions = [
            'examFieldEnum' => [
                ['value' => '', 'label' => 'All'],
                ...ExamFieldEnum::toArray(),
            ],
        ];

        return response()->json([
            'histories' => ExamHistoryResource::collection($histories),
            'pagination' => $histories->toArray(),
            'examFieldEnum' => ExamFieldEnum::toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function create(): InertiaResponse
    {
        $this->authorize('exam add');

        return inertia('Admin/Exam/AddEdit', [
            'examTypes' => ExamTypeEnum::toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function store(ExamRequest $request): RedirectResponse
    {
        $this->authorize('exam add');

        try {
            DB::beginTransaction();

            // Exam image/logo upload
            $examImage = null;
            if ($request->hasFile('attachment')) {
                $examImage = uniqid('exam') . '.' . $request->attachment->getClientOriginalExtension();
                Storage::put("exam/{$examImage}", $request->attachment->getContent());
            }
            // Determine exam status based on dates
            $startDate = $request->validated('start_date');
            $endDate = $request->validated('end_date');
            $currentDateTime = now('Asia/Kolkata');
            
            $examStatus = Exam::EXAM_STATUS_SCHEDULED; // Default
            if ($currentDateTime >= $startDate && $currentDateTime <= $endDate) {
                $examStatus = Exam::EXAM_STATUS_ACTIVE;
            } elseif ($currentDateTime > $endDate) {
                $examStatus = Exam::EXAM_STATUS_COMPLETED;
            }

            // Exam create
            $exam = Exam::create([
                'name' => $request->validated('name'),
                'start_date' => $startDate,
                'end_date' => $endDate,
                'duration' => strtotime($endDate) - strtotime($startDate),
                'type' => $request->validated('exam_type'),
                'attachment' => $examImage,
                'overview' => $request->validated('overview'),
                'instructions' => $request->validated('instructions'),
                // 'question_format' => $request->validated('question_format'),
                'exam_status' => $examStatus,
                'is_marking_by_exam' => $request->validated('is_marking_by_exam'),
                'is_partial_marks' => $request->validated('is_partial_marks'),
                'positive_marks' => $request->validated('positive_marks'),
                'negative_marks' => $request->validated('negative_marks'),
                'not_attempted_marks' => $request->validated('not_attempted_marks'),
                'passing_marks' => $request->validated('passing_marks'),
            ]);

            // create exam questions
            $questionUuids = $request->validated('exam_questions'); 
            $questions = Question::query()
                ->whereIn('uuid', $questionUuids)
                ->pluck('id', 'uuid');

            $examQuestionData = [];
            foreach ($request->validated('exam_questions_marks') as $item) {
                $uuid = $item['id'];

                if (isset($questions[$uuid])) {
                    $examQuestionData[] = [
                        'question_id'          => $questions[$uuid],
                        'positive_marks'       => $item['positive_marks'] ?? 0,
                        'negative_marks'       => $item['negative_marks'] ?? 0,
                        'not_attempted_marks'  => $item['not_attempted_marks'] ?? 0,
                    ];
                }
            }

            // Create the exam questions with marks
            $exam->examQuestions()->createMany($examQuestionData);

            // create exam students
            $students = User::query()
                ->whereIn('uuid', $request->validated('exam_students'))
                ->pluck('id')
                ->toArray();

            $exam->examAttendees()->createMany(array_map(fn($item) => ["user_id" => $item], $students));

            DB::commit();

            return to_route('admin.exams.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.created', ['entity' => 'Exam']),
                        'uuid' => Str::uuid(),
                    ],
                ]);
        } catch (Throwable $th) {
            DB::rollBack();
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }   


    public function show(Exam $exam): InertiaResponse
    {
        $this->authorize('exam view');
        // dd($exam->questions()->sum('positive_marks'));
        $examTakers = $exam->attendees()->paginate(config('utility.pagination.per_page'));
        $isLock = $exam->start_date <= now()->addDay();
        $examUnlocked = $exam->getExamLocks()->exists();
        $totalPositiveMarks = $exam->is_marking_by_exam
                ? $exam->questions()->count() * $exam->positive_marks
                : $exam->questions()->sum('exam_questions.positive_marks');
                
        return inertia('Admin/Exam/Detail', [
            'examTakers' => $examTakers,
            'exam' => new ExamResource($exam),
            'isLock' => $isLock,
            'examUnlocked' => $examUnlocked,
            'totalPositiveMarks' => (int)$totalPositiveMarks,
            'changeHistoryMode' => !$exam->isEditable(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function edit(Exam $exam)
    {
        $this->authorize('exam edit');
        $exam->loadMissing(['questions', 'attendees', 'histories']);

        try {
            $hasExamLocks = $exam->getExamLocks()->exists();
            if($hasExamLocks){
                abort_unless(
                    $exam->getExamLocks()->whereIn('locked_by',[auth()->user()->id])->exists(),
                    400,
                    __('This exam cannot be edited. It is either locked or too close to the scheduled time.')
                );

                $this->authorize('exam lock');
            }

            // Allow editing if exam is not ongoing, not completed, and not locked
            // COMMENTED OUT: Restriction removed to allow editing ongoing exams
            // $now = now();
            // $isOngoing = $exam->start_date <= $now && $exam->end_date >= $now;
            // $isCompleted = $exam->end_date < $now;

            // if (($isOngoing || $isCompleted) && !$hasExamLocks) {
            //     $status = $isOngoing ? 'ongoing' : 'completed';
            //     return back()->with([
            //         'error' => "This exam cannot be edited because it is currently {$status}. Only future exams can be modified.",
            //         'uuid' => Str::uuid(),
            //     ]);
            // }

            return inertia('Admin/Exam/AddEdit', [
                'exam' => new ExamResource($exam),
                'examTypes' => ExamTypeEnum::toArray(),
                'selectedExamType' => ExamTypeEnum::getValue($exam->type),
                'success' => session('success'),
                'error' => session('error'),
                'uuid' => session('uuid'),
            ]);

        } catch (Throwable $th) {
            DB::rollBack();
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }

    }

    public function update(ExamRequest $request, Exam $exam): RedirectResponse
    {
        $this->authorize('exam edit');
        $originalData = $exam->getOriginal();
        
        // Store original dates for notification (ensure they are Carbon instances)
        $oldStartDate = \Carbon\Carbon::parse($exam->start_date);
        $oldEndDate = \Carbon\Carbon::parse($exam->end_date);
        
        try {
            $exam->loadMissing(['examQuestions', 'examAttendees']);

            DB::beginTransaction();

            // Exam image/logo upload
            $examImage = $exam->attachment;
            if ($request->hasFile('attachment')) {
                $examImage = uniqid('exam') . '.' . $request->attachment->getClientOriginalExtension();
                Storage::put("exam/{$examImage}", $request->attachment->getContent());
            }
            // Exam create
            $exam->update([
                'name' => $request->validated('name'),
                'start_date' => $request->validated('start_date'),
                'end_date' => $request->validated('end_date'),
                'duration' => strtotime($request->validated('end_date')) - strtotime($request->validated('start_date')),
                'attachment' => $examImage,
                'overview' => $request->validated('overview'),
                'instructions' => $request->validated('instructions'),
                // 'question_format' => $request->validated('question_format'),
                'positive_marks' => $request->validated('positive_marks'),
                'negative_marks' => $request->validated('negative_marks'),
                'is_marking_by_exam' => $request->validated('is_marking_by_exam'),
                'is_partial_marks' => $request->validated('is_partial_marks'),
                'verification_status' => Exam::STATUS_PENDING,
                'not_attempted_marks' => $request->validated('not_attempted_marks'),
                'passing_marks' => $request->validated('passing_marks'),
            ]);

          
            // create exam questions
            $questionUuids = $request->validated('exam_questions');
            $questions = Question::query()
                ->whereIn('uuid', $questionUuids)
                ->pluck('id', 'uuid')->toArray(); 
            
            $removeQue = $exam->examQuestions()->whereNotIn('question_id', $questions)->pluck('question_id')->toArray();

            $incomingData = collect($request->validated('exam_questions_marks'));

            // Step 4: Determine which questions to delete
            $incomingQuestionIds = $incomingData->pluck('id')->map(fn($uuid) => $questions[$uuid] ?? null)->filter()->toArray();

            $exam->examQuestions()
                ->whereNotIn('question_id', $incomingQuestionIds)
                ->delete();
            // Step 3: Find which questions are new
            $questionsToAdd = array_diff(array_values($questions), $exam->examQuestions()->pluck('question_id')->toArray());

            // Step 5: Update existing records or create new ones
            foreach ($incomingData as $item) {
                $uuid = $item['id'];
                if (!isset($questions[$uuid])) {
                    continue; // Skip if the question UUID is not found
                }

                $questionId = $questions[$uuid];

                $exam->examQuestions()->updateOrCreate(
                    ['question_id' => $questionId],
                    [
                        'positive_marks' => $item['positive_marks'] ?? 0,
                        'negative_marks' => $item['negative_marks'] ?? 0,
                        'not_attempted_marks' => $item['not_attempted_marks'] ?? 0,
                    ]
                );
            }
            // create exam students
            $students = User::query()
                ->whereIn('uuid', $request->validated('exam_students'))
                ->pluck('id')
                ->toArray();

                
            // Remove attendees if not in request
            $removeStud = $exam->examAttendees()->whereNotIn('user_id', $students)->pluck('user_id')->toArray();
            $exam->examAttendees()->whereNotIn('user_id', $students)->delete();
            // Add questions if missing
            $attendeesToAdd = array_diff($students, $exam->examAttendees()->pluck('user_id')->toArray());
            $exam->examAttendees()->createMany(array_map(fn($item) => ["user_id" => $item], $attendeesToAdd));

            $questionsToRemove = array_diff($questions, $questionsToAdd);
            $attendeesToRemove = array_diff($students, $attendeesToAdd);

            // Create history of changes
            if (!$exam->isEditable()) {
                $changedFields = $exam->getChanges();
                unset($changedFields['duration'], $changedFields['updated_at']);

                if ($exam->wasChanged('is_marking_by_exam')) {
                    if($exam->is_marking_by_exam == 0){
                        unset($changedFields['positive_marks'], $changedFields['negative_marks'], $changedFields['not_attempted_marks']);                    
                    }
                    else {
                        foreach (['positive_marks', 'negative_marks', 'not_attempted_marks'] as $field) {
                            if (isset($changedFields[$field])) {
                                $changedFields[$field] = floatval($changedFields[$field]);
                                $changedFields[$field] = sprintf('%.2f', $changedFields[$field]);
                            }
                        }
                    }
                } else {
                    unset($changedFields['positive_marks'], $changedFields['negative_marks'], $changedFields['not_attempted_marks']);
                }

                // Store the change in the history table
                foreach ($changedFields as $field => $newValue) { 
                    if($originalData[$field] != $newValue){ 
                        ExamHistory::create([
                            'exam_id' => $exam->id,
                            'change_by' => auth()->id(),
                            'field_changed' => $field,
                            'old_value' => $originalData[$field] ?? null,
                            'new_value' => $newValue,
                        ]);
                    }
                }

                // Questions
                $examQuestions = $exam->examQuestions()->pluck('question_id')->toArray();
                $oldQuestionIds = array_merge($questionsToRemove, $removeQue);
                $oldQuestions = Question::whereIn('id', $oldQuestionIds)->pluck('code', 'id')->toArray();
                $newQuestions = Question::whereIn('id', $examQuestions)->pluck('code', 'id')->toArray();

                if(!empty($oldQuestions) && !empty($newQuestions)) {
                    $oldValue = implode(',', $oldQuestions);
                    $newValue = implode(',', $newQuestions);
                    if ($oldValue !== $newValue) {;
                        ExamHistory::create([
                            'exam_id' => $exam->id,
                            'change_by' => auth()->id(),
                            'field_changed' => 'questions',
                            'old_value' => $oldValue,
                            'new_value' => $newValue,
                        ]);
                    }
                }

                // Students
                $examAttendees = $exam->examAttendees()->pluck('user_id')->toArray();
                $oldStudentIds = array_merge($attendeesToRemove, $removeStud);
                $oldStudents = User::whereIn('id', $oldStudentIds)->pluck('first_name', 'id')->toArray();
                $newStudents = User::whereIn('id', $examAttendees)->pluck('first_name', 'id')->toArray();

                if(!empty($oldStudents) && !empty($newStudents)) {
                    $oldValue = implode(',', $oldStudents);
                    $newValue = implode(',', $newStudents);
                    if ($oldValue !== $newValue) {
                        ExamHistory::create([
                            'exam_id' => $exam->id,
                            'change_by' => auth()->id(),
                            'field_changed' => 'exam_taker',
                            'old_value' => $oldValue,
                            'new_value' => $newValue,
                        ]);
                    }
                }
            }
            
            // Check if dates were changed and send notifications
            $datesChanged = ($oldStartDate != $exam->start_date || $oldEndDate != $exam->end_date);
            
            if ($datesChanged) {
                // Update exam status based on new dates
                $currentDateTime = now('Asia/Kolkata');
                if ($currentDateTime < $exam->start_date) {
                    $exam->exam_status = Exam::EXAM_STATUS_SCHEDULED;
                } elseif ($currentDateTime >= $exam->start_date && $currentDateTime <= $exam->end_date) {
                    $exam->exam_status = Exam::EXAM_STATUS_ACTIVE;
                } else {
                    $exam->exam_status = Exam::EXAM_STATUS_COMPLETED;
                }
                $exam->save();
                
                // Send notifications to all enrolled students
                $students = User::whereIn('id', $exam->examAttendees()->pluck('user_id'))->get();
                
                foreach ($students as $student) {
                    $student->notify(new ExamDateChangedNotification(
                        $exam,
                        $oldStartDate->format('Y-m-d H:i:s'),
                        $oldEndDate->format('Y-m-d H:i:s'),
                        $exam->start_date->format('Y-m-d H:i:s'),
                        $exam->end_date->format('Y-m-d H:i:s')
                    ));
                }
            }

            DB::commit();
            
            $successMessage = $datesChanged 
                ? 'Exam updated and students have been notified about the date change.'
                : __('basecode/admin.updated', ['entity' => 'Exam']);
            
            return to_route('admin.exams.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => $successMessage,
                    ],
                    'uuid' => Str::uuid(),
                ]);
        } catch (Throwable $th) {
            DB::rollBack();
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function destroy(Exam $exam): RedirectResponse
    {
        $this->authorize('exam delete');

        try {
            $exam->delete();

            return to_route('admin.exams.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'confirm', // info | confirm
                        'message' => __('basecode/admin.deleted', ['entity' => 'Exam']),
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

    public function duplicate(Exam $exam): RedirectResponse
    {
        $this->authorize('exam add');

        try {
            DB::beginTransaction();

            // Load relationships
            $exam->loadMissing(['examQuestions', 'examAttendees']);

            // Clone the exam
            $newExam = $exam->replicate(['uuid', 'code', 'created_at', 'updated_at']);

            // Generate new UUID
            $newExam->uuid = Str::uuid()->toString();

            // Update name to indicate it's a copy
            $newExam->name = $exam->name . ' (Copy)';

            // Reset verification status
            $newExam->verification_status = Exam::STATUS_PENDING;
            $newExam->rejection_reason = null;

            // Reset exam status to scheduled
            $newExam->exam_status = Exam::EXAM_STATUS_SCHEDULED;

            // Adjust dates to future (7 days from now by default)
            $daysDiff = 7;
            $newExam->start_date = now()->addDays($daysDiff)->setTimeFromTimeString($exam->start_date->format('H:i:s'));
            $newExam->end_date = now()->addDays($daysDiff)->setTimeFromTimeString($exam->end_date->format('H:i:s'));

            // Reset rank calculation flag
            $newExam->is_rank_calculated = false;

            // Save the new exam
            $newExam->save();

            // Duplicate exam questions with their marks
            foreach ($exam->examQuestions as $examQuestion) {
                $newExam->examQuestions()->create([
                    'question_id' => $examQuestion->question_id,
                    'positive_marks' => $examQuestion->positive_marks,
                    'negative_marks' => $examQuestion->negative_marks,
                    'not_attempted_marks' => $examQuestion->not_attempted_marks,
                ]);
            }

            // Note: We don't duplicate attendees as this is a new exam instance
            // Attendees will need to register/be assigned separately

            DB::commit();

            return to_route('admin.exams.edit', $newExam->uuid)
                ->with([
                    'success' => [
                        'dialog_type' => 'info',
                        'message' => __('Exam duplicated successfully! You can now edit the details.'),
                    ],
                    'uuid' => Str::uuid(),
                ]);
        } catch (Throwable $th) {
            DB::rollBack();
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function changeVerificationStatus(ExamVerificationRequest $request, Exam $exam): RedirectResponse
    {
        $this->authorize('exam edit');

        try {
            $exam->update($request->validated());
            
             // Send notification
             if($request->verification_status === "approved"){
                $attendeeIds = $exam->attendees()->pluck('user_id')->toArray();
                $notifications = collect($attendeeIds)->map(function ($userId) use ($exam) {
                    return [
                        'uuid' => Str::uuid(),
                        'receiver_type' => Notification::STUDENT,
                        'receiver_id' => $userId,
                        'target_type' => Notification::NEW_EXAM,
                        'target_id' => $exam->id,
                        'title' => "Upcoming Exam Alert!",
                        'message' => "A new {$exam->name} full-length test is scheduled on " . \Carbon\Carbon::parse($exam->start_date)->format('d, M y') . ".",
                        'is_read' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                })->toArray();
                
                Notification::upsert(
                    $notifications,
                    ['receiver_type', 'receiver_id', 'target_type', 'target_id'], // Unique keys
                    ['title', 'message', 'is_read', 'updated_at'] // Columns to update if matched
                );
            }

            return back()
                ->with([
                    'success' => [
                        'dialog_type' => 'confirm', // info | confirm
                        'message' => __('basecode/admin.updated', ['entity' => 'Verification Status']),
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

    public function viewQuestionPaper(Exam $exam): InertiaResponse
    {
        $this->authorize('exam view');
        $questions = $exam->questions()->get();
        $examTakers = $exam->attendees()->paginate(config('utility.pagination.per_page'));
        return inertia('Admin/Exam/QuestionPaper', [
            'examTakers' => $examTakers,
            'questions' => QuestionResource::collection($questions),
            'exam' => new ExamResource($exam),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function unlock(Exam $exam)
    {
        $this->authorize('exam lock');

        try {
            ExamLock::create([
                'exam_id' => $exam->id,
                'locked_by' => auth()->id(),
                'action' => 'unlocked',
            ]);

            return back()
                ->with([
                    'success' => [
                        'dialog_type' => 'confirm', // info | confirm
                        'message' => __('basecode/admin.updated', ['entity' => 'Exam Unlocked']),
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

    public function changeAllExamsStatus(Request $request): JsonResponse
    {
        $this->authorize('exam edit');
        try {
            $examIds = $request->input('exam_ids');
            $status = $request->input('verification_status');
            $rejectionReason = $request->input('rejection_reason');

            if (!$examIds || !is_array($examIds)) {
                return response()->json(['error' => 'No exams selected'], 400);
            }
            $exams = Exam::whereIn('uuid', $examIds);
            
            if ($status === 'rejected') {
                $exams->update(['verification_status' => $status, 'rejection_reason' => $rejectionReason]);
            } else {
                $exams->update(['verification_status' => $status]);
            }

            return response()->json([
                'success' => [
                    'dialog_type' => 'info', // info | confirm
                    'message' => __('basecode/admin.changed', ['Entity' => 'Exam Status']),
                ],
                'uuid' => Str::uuid(),
            ]);
        } catch (Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function deleteAllExams(Request $request): JsonResponse
    {
        $this->authorize('exam delete');
        try {
            $examIds = $request->input('exam_ids');
            if (!$examIds || !is_array($examIds)) {
                return response()->json(['error' => 'No exams selected'], 400);
            }
            Exam::whereIn('uuid', $examIds)->delete();
            
            return response()->json([
                'success' => [
                    'dialog_type' => 'info', // info | confirm
                    'message' => __('basecode/admin.deleted', ['Entity' => 'Exams']),
                ],
                'uuid' => Str::uuid(),
            ]);
        } catch (Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

}
