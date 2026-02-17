<?php

namespace App\Http\Resources\Frontend;

use App\Enum\ExamTypeEnum;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExamAttendeeResource extends JsonResource
{
    public static $wrap = null;
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */

     
    public function toArray(Request $request): array
    {
        $durationInSeconds = $this->exam ? $this->exam->duration : 0; // 1745245800 - 1745236800 = 9000 seconds
        $hours = floor($durationInSeconds / 3600);
        $minutes = floor(($durationInSeconds % 3600) / 60);
        $formattedDuration = "{$hours}h {$minutes}m";
        $totalRanks = $this->exam ? $this->exam->attendees()->count() : 0;

        return [
            'id' => $this->uuid,
            'user_name' => $this->user()->withTrashed()->first()->first_name . ' ' . $this->user()->withTrashed()->first()->last_name,
            'exam_type' => $this->exam ? ExamTypeEnum::getValue($this->exam->type) : null,
            'exam_name' => $this->exam->name ?? null,
            'exam_duration' => $formattedDuration,
            'exam_date' => ($this->exam && $this->exam->start_date) ? $this->exam->start_date->format('d M, Y, h:i A') : null,
            'exam_image' => $this->exam ? $this->exam->attachment_url : null,
            'exam_passing_marks'=> $this->exam->passing_marks ?? 0,
            'questions' => $this->questions,
            'attempted'=> $this->attempted ?? 0,
            'not_attempted'=> $this->questions - $this->attempted ?? 0,
            'answered'=> $this->answered ?? 0,
            'not_answered'=> $this->not_answered ?? 0,
            'marked_for_review'=> $this->marked_for_review ?? 0,
            'correct_answers'=> $this->correct_answers ?? 0,
            'incorrect_answers'=> $this->incorrect_answers ?? 0,
            'positive_marks'=> $this->positive_marks ?? 0,
            'negative_marks'=> $this->negative_marks ?? 0,
            'not_attempted_marks'=>$this->not_attempted_marks ?? 0,
            'rank'=> $this->rank,
            'total_ranks'=> $totalRanks,
            'score'=> (float) $this->score,
            'total_score'=> (float) $this->total_score,
            'percentage'=> number_format((float) $this->percentage, 2),
            'answered_percentage' => $this->questions ? number_format((float) (($this->answered / $this->questions) * 100), 2) : 0,
            'time_taken'=> $this->time_taken,
        ];
    }
}
