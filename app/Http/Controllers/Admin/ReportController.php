<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enum\AssessmentClassEnum;
use App\Enum\ExamStatusEnum;
use App\Enum\ExamTypeEnum;
use App\Enum\QuestionVerificationStatusEnum;
use App\Exports\ExcelExport;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\ExamAttendeeResource;
use App\Http\Resources\Admin\ExamResource;
use App\Models\Exam;
use App\Models\ExamAttendee;
use App\Models\User;
use App\Pipelines\Admin\Common\SortPipeline;
use App\Pipelines\Admin\Exam\FilterPipeline;
use App\Pipelines\Admin\User\FilterPipeline as UserFilterPipeline;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class ReportController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('report list');
        $examsCount = Exam::where('exam_status', Exam::EXAM_STATUS_COMPLETED)->count();
        $attendeesCount = ExamAttendee::where('exam_submitted', 1)->count();
        $totalScore = ExamAttendee::where('exam_submitted', 1)->sum('score');
        $examScore = 0;
        if($attendeesCount > 0) {
            $examScore = $totalScore / $attendeesCount;
        }
        
        $attendees = app(Pipeline::class)
            ->send(ExamAttendee::query()
                ->where('exam_submitted', ExamAttendee::EXAM_SUBMITTED)
            )
            ->through([
                new UserFilterPipeline($request?->student_filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));
        

        $exams = app(Pipeline::class)
            ->send(Exam::query())
            ->through([
                new FilterPipeline($request?->exam_filters),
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
            ]
        ];

        return inertia('Admin/Reports/List', [
            'exams' => ExamResource::collection($exams),
            'students' => ExamAttendeeResource::collection($attendees),
            'examsCount' => $examsCount,
            'examScore' => number_format($examScore, 2),
            'attendeesCount' => $attendeesCount,
            'examPagination' => $exams->toArray(),
            'studentPagination' => $attendees->toArray(),
            'filterOptions' => $filterOptions,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
        try {

        } catch (Throwable $th) {
            return inertia('Admin/Dashboard', [
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function exportExams(Request $request): JsonResponse|BinaryFileResponse
    {   
        $this->authorize('report list');

        try {
            $exams = app(Pipeline::class)
                ->send(Exam::query()->with('examAttendees'))
                ->through([
                    new FilterPipeline($request?->filters),
                ])
                ->thenReturn()
                ->get();

            // Prepare heading columns
            $examData['headings'] = array(
                'Sr. No.',
                'ID',
                'Exam Name',
                'Scheduled Date & Time',
                'Duration',
                'Type',
                'Exam Status',
                'Verification Status',
                'No. of Participants',
                'Average Score',
            );

            // Prepare data
            $examData['data'] = [];
            foreach ($exams as $key => $exam) {

                // Calculate hours and minutes
                $hours = floor($exam['duration'] / 3600);
                $minutes = floor(($exam['duration'] % 3600) / 60);
                $duration = "{$hours}hours {$minutes}minutes";

                $startDateCarbon = Carbon::parse($exam['start_date']);
                $startDate = $startDateCarbon->format('j F Y H:i:s') . ' (GMT' . $startDateCarbon->format('P') . ')';
                
                $examData['data'][] = [
                    $key + 1,
                    $exam['code'],
                    $exam['name'],
                    $startDate,
                    $duration,
                    ExamTypeEnum::getLabel($exam['type']),
                    ExamStatusEnum::getLabel($exam['exam_status']),
                    QuestionVerificationStatusEnum::getLabel($exam['verification_status']),
                    $exam->getTotalStudentsAttribute(),
                    $exam->getExamScoreAttribute(),
                ];
            }

            return (new ExcelExport($examData))->download('exams.csv', \Maatwebsite\Excel\Excel::CSV, [
                'Content-Type' => 'text/csv',
            ]);
        } catch (Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 500);
        }
    }

    public function exportStudents(Request $request): JsonResponse|BinaryFileResponse
    {
        $this->authorize('report list');
        
        try {
            $attendees = app(Pipeline::class)
                ->send(ExamAttendee::query()->with(['exam.examAttendees', 'user'])
                    ->where('exam_submitted', ExamAttendee::EXAM_SUBMITTED)
                )
                ->through([
                    new UserFilterPipeline($request?->filters),
                ])
                ->thenReturn()
                ->get();

            // Prepare heading columns
            $studentData['headings'] = array(
                'Sr. No.',
                'Student Name',
                'Grade/Class',
                'Exam Name',
                'Total Score',
                'Percentage',
                'Rank',
                'Time Taken',
                'Result'
            );
            
            // Prepare data
            $studentData['data'] = [];
            foreach ($attendees as $key => $student) {
                // Skip if no user or exam relationship
                if (!$student->user || !$student->exam) {
                    continue;
                }
                
                $minutes = floor($student['time_taken'] / 60);
                $seconds = $student['time_taken'] % 60;
                $time_taken = "{$minutes}m {$seconds}s";

                // Determine pass/fail based on passing marks
                $result = ($student['score'] >= $student->exam->passing_marks) ? 'Pass' : 'Fail';
                
                // Get total attendees count (more efficient than querying in loop)
                $totalAttendees = $student->exam->examAttendees ? $student->exam->examAttendees->count() : 0;
                
                $studentData['data'][] = [
                    $key + 1,
                    $student->user->full_name ?? 'N/A',
                    AssessmentClassEnum::getLabel($student->user->assessment_class ?? ''),
                    $student->exam->name ?? 'N/A',
                    $student['score'] . '/' . $student['total_score'],
                    $student['percentage'] . '%',
                    ($student['rank'] ?? 0) . '/' . $totalAttendees,
                    $time_taken,
                    $result,
                ];
            }

            return (new ExcelExport($studentData))->download('students.csv', \Maatwebsite\Excel\Excel::CSV, [
                'Content-Type' => 'text/csv',
            ]);
        } catch (Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 500);
        }
    }
}
