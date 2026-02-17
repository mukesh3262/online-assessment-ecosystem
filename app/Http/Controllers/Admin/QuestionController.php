<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enum\QuestionTypeEnum;
use App\Enum\QuestionVerificationStatusEnum;
use App\Exports\ExcelExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\QuestionRequest;
use App\Http\Requests\Admin\QuestionVerificationRequest;
use App\Http\Resources\Admin\QuestionResource;
use App\Models\Chapter;
use App\Models\Question;
use App\Models\QuestionTag;
use App\Models\Subject;
use App\Pipelines\Admin\Common\SortPipeline;
use App\Pipelines\Admin\Question\FilterPipeline;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class QuestionController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('question list');

        $questions = app(Pipeline::class)
            ->send(Question::query())
            ->through([
                new FilterPipeline($request?->filters),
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
            'verificationStatuses' => [
                ['value' => '', 'label' => 'All'],
                ...QuestionVerificationStatusEnum::toArray(),
            ],
            'questionVerificationStatuses' => [
                ...QuestionVerificationStatusEnum::toArray(),
            ],
        ];

        return inertia('Admin/Question/List', [
            'questions' => QuestionResource::collection($questions),
            'pagination' => $questions->toArray(),
            'filterOptions' => $filterOptions,
            'questionVerificationStatuses' => QuestionVerificationStatusEnum::toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function create(): InertiaResponse
    {
        $this->authorize('question add');
        $suggestedTags = QuestionTag::query()
            ->groupBy('tag')
            ->pluck('tag')
            ->toArray();

        $subjects = Subject::all(['id', 'name'])
            ->map(fn ($subject) => ['label' => $subject->name, 'value' => $subject->id])
            ->toArray();

        $chapters = Chapter::all(['id', 'name'])
            ->map(fn ($chapter) => ['label' => $chapter->name, 'value' => $chapter->id])
            ->toArray();

        return inertia('Admin/Question/AddEdit', [
            'suggestedTags' => $suggestedTags,
            'questionTypes' => QuestionTypeEnum::toArray(),
            'subjects' => $subjects,
            'chapters' => $chapters,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function store(QuestionRequest $request): RedirectResponse
    {
        $this->authorize('question add');
        try {
            DB::beginTransaction();
            $question = Question::create([
                'type' => $request->validated('question_type'),
                'question' => $request->validated('question'),
                'solution' => $request->validated('solution'),
                'subject_id' => $request->validated('subject'),
                'sub_topic' => $request->validated('sub_topic'),
                'complexity' => $request->validated('complexity'),
                'chapter_id' => $request->validated('chapter'),
            ]);

            // create tags
            $question->tags()->createMany(array_map(fn ($item) => ['tag' => $item], $request->validated('tags')));

            if ($request->validated('question_type') === QuestionTypeEnum::valueByName('BLANKS')['value']) {
                $question->answer()->create([
                    'answer' => $request->validated('answer.correct_answer'),
                    'is_case_sensitive' => $request->validated('answer.case_sensitive'),
                    'alternative_answer' => $request->validated('answer.alternative_answer'),
                ]);
            } else {
                // upload attachment for options
                $questionOptions = [];
                foreach ($request->validated('options') as $index => $option) {

                    $optionValue = $option['value'];

                    $questionOptions[] = [
                        'option' => $optionValue,
                        'order' => $index + 1,
                        'is_correct' => $option['is_correct'],
                    ];
                }
                $question->options()->createMany($questionOptions);
            }

            DB::commit();

            return to_route('admin.questions.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.created', ['entity' => 'Question']),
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

    public function show(Question $question): InertiaResponse
    {
        $this->authorize('question view');

        // Get navigation data for previous/next questions
        $previousQuestion = Question::where('id', '<', $question->id)
            ->orderBy('id', 'desc')
            ->first();
            
        $nextQuestion = Question::where('id', '>', $question->id)
            ->orderBy('id', 'asc')
            ->first();

        return inertia('Admin/Question/DetailNew', [
            'question' => new QuestionResource($question),
            'navigation' => [
                'previous' => $previousQuestion ? [
                    'id' => $previousQuestion->id,
                    'uuid' => $previousQuestion->uuid,
                    'code' => $previousQuestion->code,
                    'question' => substr(strip_tags($previousQuestion->question), 0, 100) . '...'
                ] : null,
                'next' => $nextQuestion ? [
                    'id' => $nextQuestion->id,
                    'uuid' => $nextQuestion->uuid,
                    'code' => $nextQuestion->code,
                    'question' => substr(strip_tags($nextQuestion->question), 0, 100) . '...'
                ] : null,
            ],
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function edit(Question $question): InertiaResponse
    {
        $this->authorize('question edit');

        $question->loadMissing(['options', 'answer', 'tags']);

        $suggestedTags = QuestionTag::query()
            ->groupBy('tag')
            ->pluck('tag')
            ->toArray();
        $selectedTags = $question->tags->pluck('tag')->toArray();

        $subjects = Subject::all(['id', 'name'])
            ->map(fn ($subject) => ['label' => $subject->name, 'value' => $subject->id])
            ->toArray();

        $chapters = Chapter::all(['id', 'name'])
            ->map(fn ($chapter) => ['label' => $chapter->name, 'value' => $chapter->id])
            ->toArray();

        return inertia('Admin/Question/AddEdit', [
            'question' => new QuestionResource($question),
            'suggestedTags' => $suggestedTags,
            'selectedTags' => $selectedTags,
            'questionTypes' => QuestionTypeEnum::toArray(),
            'selectedQuestionType' => QuestionTypeEnum::getValue($question->type),
            'subjects' => $subjects,
            'chapters' => $chapters,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function update(QuestionRequest $request, Question $question): RedirectResponse
    {
        $this->authorize('question edit');

        try {
            $question->loadMissing(['options', 'answer', 'tags']);

            // Update question and options/answer
            DB::beginTransaction();
            $question->update([
                'question' => $request->validated('question'),
                'solution' => $request->validated('solution'),
                'subject_id' => $request->validated('subject'),
                'chapter_id' => $request->validated('chapter'),
                'sub_topic' => $request->validated('sub_topic'),
                'complexity' => $request->validated('complexity'),
            ]);

            // update tags
            $question->tags()->delete();
            $question->tags()->createMany(array_map(fn ($item) => ['tag' => $item], $request->validated('tags')));

            if ($question->type === QuestionTypeEnum::valueByName('BLANKS')['value']) {
                $question->answer()->update([
                    'answer' => $request->validated('answer.correct_answer'),
                    'is_case_sensitive' => $request->validated('answer.case_sensitive'),
                    'alternative_answer' => $request->validated('answer.alternative_answer'),
                ]);
            } else {
                $submittedOptions = collect($request->validated('options'));
                // 1. Update existing options
                foreach ($question->options as $option) {
                    $matched = $submittedOptions->firstWhere('id', $option->uuid);

                    if ($matched) {
                        $option->update([
                            'option' => $matched['value'],
                            'is_correct' => $matched['is_correct'],
                        ]);
                    } else {
                        $option->delete();
                    }
                }

                // 2. Add new options (those without ID)
                $newOptions = $submittedOptions->filter(fn ($opt) => empty($opt['id']));
                foreach ($newOptions as $key => $newOption) {
                    $question->options()->create([
                        'option' => $newOption['value'],
                        'order' => $key + 1,
                        'is_correct' => $newOption['is_correct'],
                    ]);
                }

                $hasCorrect = $question->options()->where('is_correct', true)->exists();
                if (! $hasCorrect) {
                    DB::rollBack();

                    return back()->with([
                        'error' => 'Please select another correct option before removing this one.',
                        'uuid' => Str::uuid(),
                    ]);
                }
            }

            DB::commit();

            return to_route('admin.questions.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.updated', ['entity' => 'Question']),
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

    public function destroy(Question $question): RedirectResponse
    {
        $this->authorize('question delete');

        try {
            $question->delete();

            return to_route('admin.questions.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'confirm', // info | confirm
                        'message' => __('basecode/admin.deleted', ['entity' => 'Question']),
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

    public function changeStatus(Question $question): RedirectResponse
    {
        $this->authorize('question edit');

        $question->update(['is_active' => ! $question->is_active]);

        return back()
            ->with([
                'success' => [
                    'dialog_type' => 'confirm', // info | confirm
                    'message' => __('basecode/admin.updated', ['entity' => 'Status']),
                ],
                'uuid' => Str::uuid(),
            ]);
    }

    public function changeVerificationStatus(QuestionVerificationRequest $request, Question $question): RedirectResponse
    {
        $this->authorize('question edit');

        try {
            $question->update($request->validated());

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

    public function export(Request $request): JsonResponse|BinaryFileResponse
    {

        try {
            $questionIds = $request->input('question_ids');
            $query = Question::query()->with(['options', 'answer', 'tags', 'subject']);

            if (! empty($questionIds) && is_array($questionIds)) {
                $query->whereIn('uuid', $questionIds);
            }

            $questions = app(Pipeline::class)
                ->send($query)
                ->through([
                    new FilterPipeline($request?->filters),
                ])
                ->thenReturn()
                ->get();

            // Prepare heading columns
            $questionData['headings'] = [
                'Code',
                'Type',
                'Tags',
                'Subject',
                'Question',
                'Solution',
                'Option 1',
                'Option 2',
                'Option 3',
                'Option 4',
                'Option Is Correct',
                'Answer',
                'Answer Case Sensitive',
                'Answer Alternative',
            ];

            // Prepare data
            $questionData['data'] = [];

            foreach ($questions as $question) {

                // Process Question
                $questionNew = $this->processHtmlContent($question['question']);

                // Process Solution
                $solutionNew = $this->processHtmlContent($question['solution'] ?? '');
                // Process Options
                $optionArr = [];
                foreach ($question->options()->get() as $option) {
                    $optionArr[] = $this->processHtmlContent($option['option']);
                }
                $correctOption = $question->options()->where('is_correct', 1)->pluck('order')->toArray();
                $correctOptionNew = $correctOption && ! empty($correctOption[0]) ? 'Option '.$correctOption[0] : '';

                // $correctOptionNew = $correctOption ? 'Option '.$correctOption[0] : '';
                // Process Correct Answer
                $answer = $question->answer()->first();
                $answerNew = $answer ? $this->processHtmlContent($answer['answer']) : '';

                // Process Alternative Answer
                $alertnativeAnswerNew = $answer ? $this->processHtmlContent($answer['alternative_answer'] ?? '') : '';

                $questionData['data'][] = [
                    $question['code'],
                    $question['type'],
                    $question->tags ? $question->tags->pluck('tag')->implode(', ') : '',
                    $question->subject->name ?? '',
                    $questionNew,
                    $solutionNew,
                    $optionArr[0] ?? '',
                    $optionArr[1] ?? '',
                    $optionArr[2] ?? '',
                    $optionArr[3] ?? '',
                    $correctOptionNew,
                    $answerNew,
                    isset($answer['is_case_sensitive']) ? ($answer['is_case_sensitive'] ? 'Yes' : 'No') : '',
                    $alertnativeAnswerNew,
                ];
            }

            return (new ExcelExport($questionData))->download('questions.csv', \Maatwebsite\Excel\Excel::CSV, [
                'Content-Type' => 'text/csv',
            ]);
        } catch (Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 500);
        }
    }

    public function processHtmlContent($html)
    {
        $textContent = strip_tags($html ?? ''); // Extract plain text
        $equationContent = '';
        $imageSrc = '';

        // Detect and preserve MathML content
        if (preg_match('/<math.*?>.*?<\/math>/s', $html, $matches)) {
            $equationContent = $matches[0]; // Extract MathML block
        }

        // Detect and preserve LaTeX content (e.g., \( ... \) or \[ ... \])
        elseif (preg_match('/\\((.*?)\\)|\\[(.*?)\\]/s', $html, $matches)) {
            $equationContent = $matches[0]; // Extract LaTeX equation
        }

        // Extract image URL if present
        if (preg_match('/<img[^>]+src="([^">]+)"/', $html ?? '', $matches)) {
            $imageSrc = $matches[1];
        }

        // Combine text, equation, and image URL
        $result = trim($textContent);
        if (! empty($equationContent)) {
            $result .= $equationContent;
        }
        if (! empty($imageSrc)) {
            $result .= $imageSrc;
        }

        return $result;
    }

    public function changeAllQuestionsStatus(Request $request): JsonResponse
    {
        $this->authorize('question edit');
        try {
            $questionIds = $request->input('question_ids');
            $status = $request->input('verification_status');
            $rejectionReason = $request->input('rejection_reason');

            if (! $questionIds || ! is_array($questionIds)) {
                return response()->json(['error' => 'No questions selected'], 400);
            }
            $questions = Question::whereIn('uuid', $questionIds);

            if ($status === 'rejected') {
                $questions->update(['status' => $status, 'rejection_reason' => $rejectionReason]);
            } else {
                $questions->update(['status' => $status]);
            }

            return response()->json([
                'success' => [
                    'dialog_type' => 'info', // info | confirm
                    'message' => __('basecode/admin.changed', ['Entity' => 'Question Status']),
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

    public function deleteAllQuestions(Request $request): JsonResponse
    {
        $this->authorize('question delete');
        try {
            $questionIds = $request->input('question_ids');
            if (! $questionIds || ! is_array($questionIds)) {
                return response()->json(['error' => 'No questions selected'], 400);
            }

            Question::whereIn('uuid', $questionIds)->delete();

            return response()->json([
                'success' => [
                    'dialog_type' => 'info', // info | confirm
                    'message' => __('basecode/admin.deleted', ['Entity' => 'Questions']),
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

    public function duplicate(Question $question): RedirectResponse
    {
        $this->authorize('question duplicate');

        try {
            DB::beginTransaction();

            // Duplicate the question
            $newQuestion = $question->replicate();
            $newQuestion->code = Question::generateSerialNumber();
            $newQuestion->save();

            // Duplicate the answer (if exists)
            if ($question->answer) {
                $newAnswer = $question->answer->replicate();
                $newAnswer->question_id = $newQuestion->id;
                $newAnswer->save();
            }

            // Duplicate tags
            $tags = $question->tags->map(fn ($tag) => [
                'tag' => $tag->tag,
            ])->toArray();
            $newQuestion->tags()->createMany($tags);

            // Duplicate options
            $options = $question->options->map(fn ($option) => [
                'option' => $option->option,
                'type' => $option->type,
                'order' => $option->order,
                'is_correct' => $option->is_correct,
            ])->toArray();
            $newQuestion->options()->createMany($options);

            DB::commit();

            return to_route('admin.questions.index')->with([
                'success' => [
                    'dialog_type' => 'info',
                    'message' => __('basecode/admin.duplicated', ['entity' => 'Question']),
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

    public function testEnhancedEditor(): InertiaResponse
    {
        // This is a test route for the enhanced equation editor
        // Can be accessed at /admin/questions/test-enhanced-editor

        return inertia('Admin/Question/TestEnhancedEditor', [
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function testAdvancedEditor(): InertiaResponse
    {
        // This is a test route for the advanced equation editor with Phase 2 & 3 features
        // Can be accessed at /admin/questions/test-advanced-editor

        return inertia('Admin/Question/TestAdvancedEditor', [
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function simpleTest(): InertiaResponse
    {
        // Simple test route to verify basic functionality
        return inertia('Admin/Question/SimpleTest', [
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }
}
