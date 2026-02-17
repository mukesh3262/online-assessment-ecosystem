<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>{{ $result['exam_name'] }} Score Card</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            border: 1px solid #ececec;
            padding: 10px;
        }

        /* Header Table */
        .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }

        .header-table td {
            max-width: 30px;
            padding: 10px;
            border: none; /* No border for header */
        }

        .header-logo img {
            max-width: 160px;
        }

        .header-title {
            text-align: center;
        }

        .header-title h1 {
            font-size: 24px;
            margin: 5px 0;
            color: #0a0717;
        }

        .header-badge img {
            margin-top: 6px;
            max-width: 110px;
            float: right;
            border-radius: 12px;
        }

        /* Meta Section with Photo */
        .meta-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }

        .meta-table td {
            padding: 10px;
            border: 1px solid #ececec;
        }

        .photo-container img {
            width: 140px;
            height: 140px;
            object-fit: cover;
            border-radius: 12px;
        }

        /* General tables */
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            font-size: 14px;
        }

        td {
            padding: 10px;
            border: 1px solid #ececec;
        }

        .signature {
            text-align: right;
            margin-top: 30px;
        }

        .signature img {
            width: 150px;
            height: auto;
        }

        h3 {
            margin-top: 20px;
            margin-bottom: 10px;
            font-size: 18px;
            color: #333;
        }
    </style>
</head>
<body>
<div class="pdf-wrap">
    <!-- Header Section -->
    <table class="header-table">
        <tr>
            <td class="header-logo">
                <img src="{{ asset('images/logo.svg') }}" alt="Logo">
            </td>
            <td class="header-title">
                <div class="subtitle">{{ $result['exam_type']['label'] }}</div>
                <h1>{{ $result['exam_name'] }}</h1>
                <div class="subtitle">Score Card</div>
            </td>
            <td class="header-badge">
                <img src="{{ $result['exam_image'] }}" alt="Exam Badge">
            </td>
        </tr>
    </table>

    <!-- Meta Section -->
    <table class="meta-table">
        <tr>
            <td>Exam Type</td>
            <td>{{ $result['exam_type']['label'] }}</td>
            <td>Type of Questions</td>
            <td>MCQs / Blanks</td>
            <td class="photo-container" rowspan="3">
                <img src="{{ \Auth::user()->profile_photo_url }}" alt="Candidate Photo">
            </td>
        </tr>
        <tr>
            <td>Date & Time</td>
            <td>{{ $result['exam_date'] }}</td>
            <td>Duration</td>
            <td>{{ $result['exam_duration'] }}</td>
        </tr>
        <tr>
            <td>Candidate's Name</td>
            <td>{{ $result['user_name'] }}</td>
            <td>Application No.</td>
            <td>N/A</td>
        </tr>
    </table>

    <!-- Scores Section -->
    <div class="scores">
        <h3>Marks Breakdown</h3>
        <table>
            @foreach ($subjectMarks as $subject)
                <tr>
                    <td>{{ $subject['subject_name'] }}</td>
                    <td>{{ $subject['total_marks'] }}</td>
                </tr>
            @endforeach
        </table>

        <table>
            <tr>
                <td>Positive Marks</td>
                <td>{{ $result['positive_marks'] }}</td>
                <td>Negative Marks</td>
                <td>{{ $result['negative_marks'] }}</td>
            </tr>
            <tr>
                <td>Not Attempted Marks</td>
                <td>{{ $result['not_attempted_marks'] }}</td>
                <td>Total Marks</td>
                <td>{{ $result['score'] }}</td>
            </tr>
        </table>
    </div>

    <!-- Breakdown Section -->
    <div class="breakdown">
        <h3>Question Breakdown</h3>
        <table>
            <tr>
                <td>Correct</td>
                <td>{{ $result['correct_answers'] }}</td>
                <td>Incorrect</td>
                <td>{{ $result['incorrect_answers'] }}</td>
            </tr>
            <tr>
                <td>Not Attempted</td>
                <td>{{ $result['not_answered'] }}</td>
                <td>Total Questions</td>
                <td>{{ $result['questions'] }}</td>
            </tr>
        </table>

        <table>
            <tr>
                <td>Total Time Taken</td>
                <td>Total Score</td>
                <td>Percentage</td>
                <td>Rank</td>
            </tr>
            <tr>
                <td>
                    @if ($result['time_taken'] < 60)
                        {{ $result['time_taken'] }}s
                    @else
                        {{ floor($result['time_taken'] / 60) }}m {{ $result['time_taken'] % 60 }}s
                    @endif
                </td>
                <td>{{ $result['score'] }}/{{ $result['total_score'] }}</td>
                <td>{{ $result['percentage'] }}%</td>
                <td>{{ $result['rank'] ? $result['rank'] . '/' . $result['total_ranks'] : '---' }}</td>
            </tr>
        </table>

        <table style="table-layout: fixed; width: 100%">
            <colgroup>
                <col style="width: 30%">
                <col style="width: 30%">
                <col style="width: 20%">
                <col style="width: 20%">
            </colgroup>
            <tr>
                <td>Performance Remarks</td>
                <td>{{ $result['performance_remark'] }}</td>
                <td>Result</td>
                <td>{{ $result['passing_result'] }}</td>
            </tr>
        </table>
    </div>
    <div class="signature">
        <img src="{{ asset('images/signature.png') }}" alt="Signature" />
    </div>
</div>
</body>
</html>
