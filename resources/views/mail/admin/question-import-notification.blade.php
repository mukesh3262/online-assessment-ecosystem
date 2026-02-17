<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Question Import {{ $isSuccess ? 'Success' : 'Error' }} Notification</title>
    <style>
        body { font-family: Arial, sans-serif; background-color: #f8f9fa; padding: 20px; }
        .container { background: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0px 0px 10px rgba(0,0,0,0.1); }
        .success-header { color: #28a745; border-left: 4px solid #28a745; padding-left: 10px; }
        .warning-header { color: #ffc107; border-left: 4px solid #ffc107; padding-left: 10px; }
        .error-header { color: #dc3545; border-left: 4px solid #dc3545; padding-left: 10px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
        .stat-card { background: #f8f9fa; padding: 15px; border-radius: 6px; text-align: center; }
        .stat-number { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
        .stat-label { font-size: 14px; color: #6c757d; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #dee2e6; padding: 10px; text-align: left; }
        th { background-color: #f1f1f1; }
        .error-message { color: #dc3545; font-weight: bold; }
        .success-number { color: #28a745; }
        .warning-number { color: #ffc107; }
        .error-number { color: #dc3545; }
        .info-section { background: #e9ecef; padding: 15px; border-radius: 6px; margin: 15px 0; }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header Section -->
        @if ($isSuccess && !$isPartialSuccess)
            <div class="success-header">
                <h2>✅ Import Completed Successfully</h2>
            </div>
        @elseif ($isPartialSuccess)
            <div class="warning-header">
                <h2>⚠️ Import Completed with Warnings</h2>
            </div>
        @else
            <div class="error-header">
                <h2>❌ Import Failed</h2>
            </div>
        @endif

        <p>Dear Admin,</p>
        <p>Please review the question CSV import report for <strong>{{ $questionUpload->name }}</strong>:</p>

        <!-- File Information Section -->
        <div class="info-section">
            <h3>File Information</h3>
            <ul>
                <li><strong>File Name:</strong> {{ $questionUpload->name }}</li>
                <li><strong>Subject:</strong> {{ $questionUpload->subject }}</li>
                <li><strong>Uploaded By:</strong> {{ $questionUpload->uploadedBy->name ?? 'Unknown' }}</li>
                <li><strong>Upload Time:</strong> {{ $questionUpload->created_at?->format('Y-m-d H:i:s') }}</li>
                <li><strong>Processing Started:</strong> {{ $questionUpload->started_at?->format('Y-m-d H:i:s') ?? 'Not started' }}</li>
                <li><strong>Processing Completed:</strong> {{ $questionUpload->completed_at?->format('Y-m-d H:i:s') ?? 'Not completed' }}</li>
            </ul>
        </div>

        <!-- Statistics Section -->
        @if ($questionUpload->total_rows > 0)
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-number">{{ $questionUpload->total_rows }}</div>
                    <div class="stat-label">Total Rows</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number success-number">{{ $questionUpload->successful_rows ?? 0 }}</div>
                    <div class="stat-label">Successfully Imported</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number error-number">{{ $questionUpload->failed_rows ?? 0 }}</div>
                    <div class="stat-label">Failed Rows</div>
                </div>
                @if ($questionUpload->successful_rows > 0 && $questionUpload->total_rows > 0)
                    <div class="stat-card">
                        <div class="stat-number">{{ round(($questionUpload->successful_rows / $questionUpload->total_rows) * 100, 1) }}%</div>
                        <div class="stat-label">Success Rate</div>
                    </div>
                @endif
            </div>
        @endif

        <!-- Success Message -->
        @if ($isSuccess && !$isPartialSuccess)
            <div style="background: #d4edda; color: #155724; padding: 15px; border-radius: 6px; margin: 15px 0;">
                <strong>Great!</strong> All {{ $questionUpload->successful_rows ?? 0 }} questions were imported successfully without any errors.
            </div>
        @endif

        <!-- Partial Success Message -->
        @if ($isPartialSuccess)
            <div style="background: #fff3cd; color: #856404; padding: 15px; border-radius: 6px; margin: 15px 0;">
                <strong>Partial Success:</strong> {{ $questionUpload->successful_rows ?? 0 }} questions were imported successfully, but {{ $questionUpload->failed_rows ?? 0 }} rows had errors.
            </div>
        @endif

        <!-- Error Details Section -->
        @if ($hasErrors && $questionUpload->errors)
            @php
                $errors = is_string($questionUpload->errors) ? json_decode($questionUpload->errors, true) : $questionUpload->errors;
            @endphp
            
            @if (is_array($errors) && isset($errors[0]['row']))
                <!-- Validation Errors -->
                <div id="validation-errors">
                    <h3 style="color: #dc3545;">🔍 Validation Errors Details</h3>
                    <p>The following rows had validation issues:</p>
                    <table>
                        <thead>
                            <tr>
                                <th>Row #</th>
                                <th>Field</th>
                                <th>Error Message</th>
                                <th>Provided Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($errors as $error)
                                <tr>
                                    <td><strong>{{ $error['row'] ?? 'N/A' }}</strong></td>
                                    <td>{{ $error['attribute'] ?? 'N/A' }}</td>
                                    <td class="error-message">
                                        @if (isset($error['errors']) && is_array($error['errors']))
                                            <ul style="margin: 0; padding-left: 20px;">
                                                @foreach ($error['errors'] as $errorMsg)
                                                    <li>{{ $errorMsg }}</li>
                                                @endforeach
                                            </ul>
                                        @else
                                            {{ $error['message'] ?? 'Unknown error' }}
                                        @endif
                                    </td>
                                    <td style="max-width: 300px; word-break: break-word; font-family: monospace; font-size: 12px;">
                                        @if (isset($error['values']))
                                            {{ is_array($error['values']) ? json_encode($error['values'], JSON_PRETTY_PRINT) : $error['values'] }}
                                        @else
                                            N/A
                                        @endif
                                    </td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @else
                <!-- System/Job Errors -->
                <div id="system-error">
                    <h3 style="color: #dc3545;">🚨 System Error Details</h3>
                    <div style="background: #f8d7da; color: #721c24; padding: 15px; border-radius: 6px;">
                        @if (is_array($errors))
                            <p><strong>Error Type:</strong> {{ $errors['type'] ?? 'Unknown' }}</p>
                            <p><strong>Message:</strong> {{ $errors['message'] ?? 'No message available' }}</p>
                            @if (isset($errors['attempts']))
                                <p><strong>Attempts Made:</strong> {{ $errors['attempts'] }}</p>
                            @endif
                            @if (isset($errors['trace']))
                                <details>
                                    <summary>Technical Details (for developers)</summary>
                                    <pre style="background: #ffffff; padding: 10px; margin-top: 10px; border-radius: 4px; overflow-x: auto; font-size: 11px;">{{ $errors['trace'] }}</pre>
                                </details>
                            @endif
                        @else
                            <p>{{ $errors }}</p>
                        @endif
                    </div>
                </div>
            @endif
        @endif

        <!-- Recommendations Section -->
        @if ($hasErrors)
            <div style="background: #cce5ff; color: #004085; padding: 15px; border-radius: 6px; margin: 15px 0;">
                <h4>💡 Recommendations:</h4>
                <ul>
                    @if ($notificationType === 'validation_failed')
                        <li>Review the validation errors above and correct the data in your CSV file</li>
                        <li>Ensure all required fields are provided</li>
                        <li>Check data formats (dates, numbers, text lengths)</li>
                        <li>Verify that referenced subjects and categories exist</li>
                    @elseif ($notificationType === 'system_error')
                        <li>This appears to be a technical issue - please contact the development team</li>
                        <li>The file will be automatically retried based on system configuration</li>
                    @elseif ($notificationType === 'job_failed')
                        <li>The import job failed after multiple attempts</li>
                        <li>Please check system resources and try again later</li>
                    @endif
                    <li>You can retry the upload from the admin panel if needed</li>
                    <li>Contact support if the issue persists</li>
                </ul>
            </div>
        @endif

        <!-- Footer -->
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #dee2e6;">
        <p style="font-size: 14px; color: #6c757d;">
            This is an automated notification from the Question Import System.<br>
            <strong>{{ config('app.name') }}</strong> - Admin Team
        </p>
    </div>
</body>
</html>
