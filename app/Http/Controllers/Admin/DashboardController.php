<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enum\ExamSortByFilterEnum;
use App\Enum\ExamStatusEnum;
use App\Enum\ExamTypeEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\ActivityLogResource;
use App\Http\Resources\Frontend\ExamResource;
use App\Models\Admin;
use App\Models\ContentPage;
use App\Models\Exam;
use App\Models\Question;
use App\Models\User;
use App\Pipelines\Admin\RecentActivity\FilterPipeline as RecentActivityFilterPipeline;
use App\Pipelines\Frontend\Common\SortPipeline;
use App\Pipelines\Frontend\Exam\FilterPipeline;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Throwable;
use Spatie\Activitylog\Models\Activity;

class DashboardController extends Controller
{
    public function __invoke(Request $request): InertiaResponse
    {
        try {

            $totalStudents = User::count();
            $totalScheduledExams = Exam::where('verification_status', Exam::STATUS_APPROVED)->where('exam_status', Exam::EXAM_STATUS_SCHEDULED)->count();
            $totalActiveExams = Exam::where('verification_status', Exam::STATUS_APPROVED)->where('exam_status', Exam::EXAM_STATUS_ACTIVE)->count();
            $totalCompletedExams = Exam::where('verification_status', Exam::STATUS_APPROVED)->where('exam_status', Exam::EXAM_STATUS_COMPLETED)->count();
            $totalQuestionRepositories = Question::count();
            $totalIncompleteQuestionPapers = Question::where('status', Question::STATUS_PENDING)->count();
            
            $defaultFilters = [
                ['column' => 'exam_status', 'value' => Exam::EXAM_STATUS_SCHEDULED],
                ['column' => 'verification_status', 'value' => Exam::STATUS_APPROVED],
            ];

            $exams = app(Pipeline::class)
                ->send(Exam::query())
                ->through([
                    new FilterPipeline($defaultFilters),
                ])
                ->thenReturn()
                ->paginate(config('utility.pagination.per_page'));

            $now = now();
            $totalActiveUsers = User::where('is_active', 1)->count();
            $recentRegistrations = User::whereDate('created_at', '>', now()->subDays(7))->count();
            $totalStudents = User::count();
            $totalQuestionSetters = Admin::excludeDefaultAdmins()->count();

            $dateFilter = [
                ['value' => 'today', 'label' => 'Today'],
                ['value' => 'seven_days', 'label' => 'Last 7 Days'],
                ['value' => 'one_months', 'label' => 'Last 1 Months'],
                ['value' => 'one_year', 'label' => 'Last 1 Year'],
            ];
            
            $today = User::where('created_at', '>', $now->subDays(1))->count();
            $fifteenDays = User::where('created_at', '>', $now->subDays(7))->count();
            $oneMonth = User::where('created_at', '>', $now->subDays(30))->count();
            $twoMonths = User::whereDate('created_at', '>', now()->subMonths(2))->count();
            $oneYear = User::whereDate('created_at', '>', now()->subYear())->count();

            return inertia('Admin/Dashboard', [
                'widgetData' => compact('totalStudents','totalScheduledExams','totalActiveExams','totalCompletedExams','totalQuestionRepositories','totalIncompleteQuestionPapers'),
                'exams' => ExamResource::collection($exams),
                'pagination' => $exams->toArray(),
                'examStatus' => ExamStatusEnum::toArray(),
                'userStats' => compact('totalActiveUsers','totalStudents','totalQuestionSetters'),
                'recentRegistrations' => $recentRegistrations,
                'dateFilter' => $dateFilter,
                'success' => __('basecode/admin.retrieved', ['Entity' => 'Dashboard Data']),
                'uuid' => Str::uuid(),
            ]);
        } catch (Throwable $th) {
            return inertia('Admin/Dashboard', [
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function fetchExams(Request $request)
    {
        $examStatus = $request->get('exam_status');
        $defaultFilters = [
            ['column' => 'exam_status', 'value' => $examStatus],
            ['column' => 'verification_status', 'value' => Exam::STATUS_APPROVED],
        ];

        $mergedFilters = collect($defaultFilters)
            ->merge($request->filters ?? [])
            ->filter(fn($filter) => is_array($filter) && isset($filter['column']))
            ->unique(fn($filter) => $filter['column'])
            ->values()
            ->toArray();


        $exams = app(Pipeline::class)
            ->send(Exam::query())
            ->through([
                new FilterPipeline($mergedFilters),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        return response()->json([
            'success' => true,
            'exams' => ExamResource::collection($exams),
            'pagination' => $exams->toArray(),
        ]);
    }

    public function getUserStats(Request $request)
    {
        $filter = $request->get('date_filter');

        switch ($filter) {
            case 'seven_days':
                $recentRegistrations = User::whereDate('created_at', '>', now()->subDays(7))->count();
                break;

            case 'two_months':
                $recentRegistrations = User::whereDate('created_at', '>', now()->subMonths(2))->count();
                break;
            
            case 'one_months':
                $recentRegistrations = User::whereDate('created_at', '>', now()->subMonths(1))->count();
                break;

            case 'one_year':
                $recentRegistrations = User::whereDate('created_at', '>', now()->subYear())->count();
                break;

            case 'today':
            default:
                $recentRegistrations = User::whereDate('created_at', '>', now()->subDays(1))->count();
                break;
        }

        // Return the statistics as a response
        return response()->json([
            'success' => true,
            'recentRegistrations' => $recentRegistrations,
        ]);
    }

    public function getRecentActivities(Request $request)
    {
        $activities = app(Pipeline::class)
        ->send(Activity::with(['causer', 'subject' => function ($query) {
            $query->withTrashed();
        }])->latest())
        ->through([
            new RecentActivityFilterPipeline($request?->filters),
            new SortPipeline($request?->sort),
        ])
        ->thenReturn()
        ->paginate(config('utility.pagination.per_page'));
        
        return response()->json([
            'activities' => ActivityLogResource::collection($activities),
            'pagination' => $activities->toArray(),
        ]);
    }

}
