<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Resources\Frontend\ExamResource;
use App\Models\Exam;
use App\Models\SearchHistory;
use App\Helpers\SiteSettingHelper;
use Illuminate\Http\Request;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;

class HomeController extends Controller
{
    public function index()
    {
        $exams = Exam::with('examAttendees')
            ->whereHas('examAttendees', function ($query) {
                $query->where('user_id', auth()->id()); // Filter by logged-in user ID
            })->where('verification_status', Exam::STATUS_APPROVED)
            ->where(function ($query) {
                $query->where(function ($q) {
                    // Show scheduled exams that haven't started yet
                    $q->where('exam_status', Exam::EXAM_STATUS_SCHEDULED)
                      ->where('start_date', '>=', now('Asia/Kolkata'));
                })->orWhere(function ($q) {
                    // Also show scheduled/active exams that should be available now (in case cron hasn't updated status)
                    $q->whereIn('exam_status', [Exam::EXAM_STATUS_SCHEDULED, Exam::EXAM_STATUS_ACTIVE])
                      ->where('start_date', '<=', now('Asia/Kolkata'))
                      ->where('end_date', '>=', now('Asia/Kolkata'));
                });
            })->limit(10)->get();

        return inertia('Welcome', [
            'exams' => ExamResource::collection($exams),
            'siteTitle' => SiteSettingHelper::getSiteTitle(),
            'siteDescription' => SiteSettingHelper::getSiteDescription(),
        ]);
    }

    public function globalSearch(Request $request)
    {
        $searchTerm = $request->input('search');
        $exams = Exam::with('examAttendees')
            ->whereHas('examAttendees', function ($query) {
                $query->where('user_id', auth()->id()); // Filter by logged-in user ID
            })->where('name', 'like', '%' . $searchTerm . '%')
            ->where('verification_status', Exam::STATUS_APPROVED)
            ->paginate(config('utility.pagination.front_exam_per_page')-1);

        return inertia('Frontend/GlobalSearch', [
            'search' => $searchTerm,
            'exams' => ExamResource::collection($exams),
            'pagination' => $exams->toArray(),
        ]);
    }
}
