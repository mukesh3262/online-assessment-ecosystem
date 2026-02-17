# Cron Job Setup for Exam Status Management

## Problem
Exams remain in "scheduled" status even after completion because the status update command is not running automatically.

## Solution
Set up a cron job on your development/production server to run Laravel's task scheduler.

## Server Setup Instructions

### 1. Add Cron Job to Server
SSH into your development server and add this cron job:

```bash
# Edit cron jobs
crontab -e

# Add this line (replace with your actual project path)
* * * * * cd /var/www/html/project/online-assessment-ecosystem && /usr/bin/php8.2 artisan schedule:run >> /dev/null 2>&1
```

### 2. Verify Cron Job
```bash
# List current cron jobs to verify
crontab -l
```

### 3. Manual Testing
You can manually run the command to test:

```bash
cd /var/www/html/project/online-assessment-ecosystem
/usr/bin/php8.2 artisan command:exam-status-update
```

## What the Scheduler Does

- **Every minute**: Checks all approved exams and updates status:
  - `scheduled` → `active` (when current time >= start_date)
  - `active` → `completed` (when current time > end_date)
  - `scheduled` → `completed` (when current time > end_date and exam never became active)

- **Every 5 minutes**: Calculates ranks for completed exams

## Verification

After setting up the cron job:
1. Create a test exam with start/end time in the past
2. Check the exam status in Admin > Exams 
3. It should show "Completed" instead of "Scheduled"
4. Check server logs: `tail -f storage/logs/laravel.log`

## Jenkins Integration

Add to your Jenkins deployment script:
```bash
# Fix existing past exams with wrong status (one-time)
/usr/bin/php8.2 artisan command:fix-past-exam-statuses --force

# Ensure cron job exists (add after deployment)
(crontab -l 2>/dev/null; echo "* * * * * cd /var/www/html/project/online-assessment-ecosystem && /usr/bin/php8.2 artisan schedule:run >> /dev/null 2>&1") | crontab -
```

## Debugging Past Exam Issues

If past exams still don't show after deployment:

```bash
# Run the debug script to analyze exam statuses
cd /var/www/html/project/online-assessment-ecosystem
php debug_exam_statuses.php

# Manually fix past exams
/usr/bin/php8.2 artisan command:fix-past-exam-statuses

# Check logs
tail -f storage/logs/laravel.log | grep -i exam
```