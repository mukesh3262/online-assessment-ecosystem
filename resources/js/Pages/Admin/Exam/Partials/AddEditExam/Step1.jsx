import { useState, useEffect } from 'react';
import { addMinutes, addHours, format, isValid } from 'date-fns';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import CKEditor5 from '@/Components/Admin/CKEditor5/Index';
import ImageUploader from '@/Components/Admin/Form/ImageUploader';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import DateTimeInput from '@/Components/Admin/Form/DateTimeInput';
import DurationInput from '@/Components/Admin/Form/DurationInput';
import EndDateTimeDisplay from '@/Components/Admin/Form/EndDateTimeDisplay';
import Select from 'react-select';

export default function Step1({
    data,
    setData,
    errors,
    fieldRefs,
    selectedType,
    setSelectedType,
    examTypes,
    exam,
}) {
    const [duration, setDuration] = useState(''); // HH:MM format
    const [calculatedEndTime, setCalculatedEndTime] = useState(null);

    // Initialize duration from form data or existing exam data
    useEffect(() => {
        if (data.duration) {
            // Use form data duration if available (preserves on validation errors)
            setDuration(data.duration);
        } else if (exam?.start_date && exam?.end_date) {
            // Calculate from existing exam data
            // Ensure proper date parsing to avoid 1970 issue
            let start, end;

            // Handle backend date format (yyyy-MM-dd HH:mm:ss)
            if (typeof exam.start_date === 'string' && exam.start_date.includes(' ')) {
                start = new Date(exam.start_date.replace(' ', 'T'));
            } else {
                start = new Date(exam.start_date);
            }

            if (typeof exam.end_date === 'string' && exam.end_date.includes(' ')) {
                end = new Date(exam.end_date.replace(' ', 'T'));
            } else {
                end = new Date(exam.end_date);
            }

            // Only calculate if dates are valid and not 1970
            if (isValid(start) && isValid(end) && start.getFullYear() > 1971) {
                const diffMinutes = Math.round((end - start) / (1000 * 60));

                const hours = Math.floor(diffMinutes / 60);
                const minutes = diffMinutes % 60;
                const formattedDuration = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
                setDuration(formattedDuration);
                setData('duration', formattedDuration); // Save to form data
            }
        }
    }, [exam, data.duration]);

    // Convert HH:MM duration to total minutes
    const getDurationInMinutes = (durationHHMM) => {
        if (!durationHHMM) return 0;
        const [hours, minutes] = durationHHMM.split(':').map(Number);
        return (hours || 0) * 60 + (minutes || 0);
    };

    // Calculate end date/time whenever start date or duration changes
    useEffect(() => {
        if (data.start_date && duration) {
            const startDate = new Date(data.start_date);
            if (isValid(startDate)) {
                const totalMinutes = getDurationInMinutes(duration);
                const endDate = addMinutes(startDate, totalMinutes);

                setCalculatedEndTime(endDate);
                // Update the form data with calculated end time in correct format
                setData('end_date', format(endDate, 'yyyy-MM-dd HH:mm:ss'));
            }
        } else {
            setCalculatedEndTime(null);
            if (data.end_date) {
                setData('end_date', '');
            }
        }
    }, [data.start_date, duration]);

    const handleDurationChange = (newDuration) => {
        setDuration(newDuration);
        // Save duration to form data so it persists
        setData('duration', newDuration);
    };

    return (
        <>
            <div
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                ref={(el) => (fieldRefs.current['name'] = el)}
            >
                {/* Exam Name */}
                <div className="mb-3">
                    <InputLabel htmlFor="name" value="Exam Name" required />

                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        placeholder="Enter Exam Name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                    />

                    <InputError message={errors.name} className="mt-2" />
                </div>

                {/* Exam Type */}
                <div className="mb-3">
                    <InputLabel
                        htmlFor="exam_type"
                        value="Exam Type"
                        required
                    />

                    <Select
                        id="exam_type"
                        defaultValue={selectedType}
                        value={selectedType}
                        options={examTypes}
                        isDisabled={exam?.id ? true : false}
                        placeholder={'Select Exam Type'}
                        onChange={(selected) => {
                            setData('exam_type', selected?.value);
                            setSelectedType(selected);
                        }}
                        noOptionsMessage={() => 'No Exam Type Found'}
                        isSearchable={false}
                    />

                    <InputError message={errors.exam_type} className="mt-2" />
                </div>
            </div>
            {/* Exam Scheduling Section */}
            <div className="mb-6" ref={(el) => (fieldRefs.current['start_date'] = el)}>
                <h6 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Exam Schedule
                </h6>

                {/* IST Timezone Indicator - Single location */}
                <div className="mb-4 flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-3 rounded-md">
                    <FontAwesomeIcon icon="fas fa-globe" className="text-blue-500" />
                    <span>All times are in IST (Indian Standard Time)</span>
                </div>

                {/* Row 1: Start Date & Time */}
                <div className="grid grid-cols-1 gap-6 mb-6">
                    <div className="space-y-1">
                        <DateTimeInput
                            label="Exam Start Date & Time"
                            value={data.start_date}
                            onChange={(dateTime) => {
                                // Only format and set if we have a valid dateTime
                                if (dateTime && dateTime instanceof Date && isValid(dateTime)) {
                                    // Convert Date object to Y-m-d H:i:s format for backend
                                    const formattedDateTime = format(dateTime, 'yyyy-MM-dd HH:mm:ss');
                                    setData('start_date', formattedDateTime);
                                } else {
                                    // Clear the value if dateTime is null or invalid
                                    setData('start_date', '');
                                }
                            }}
                            minDate={new Date()}
                            required
                            error={errors.start_date}
                            placeholder="Select start date and time"
                        />
                    </div>
                </div>

                {/* Row 2: Duration & Calculated End Time */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Duration */}
                    <div className="space-y-1">
                        <DurationInput
                            label="Exam Duration"
                            value={duration}
                            onChange={handleDurationChange}
                            required
                            error={errors.duration}
                        />
                    </div>

                    {/* Calculated End Date & Time */}
                    <div className="space-y-1" ref={(el) => (fieldRefs.current['end_date'] = el)}>
                        <EndDateTimeDisplay
                            label="Exam End Date & Time"
                            endDateTime={calculatedEndTime}
                            startDateTime={data.start_date ? new Date(data.start_date) : null}
                            duration={duration}
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Profile Photo */}
                <div className="mb-3">
                    <InputLabel
                        htmlFor="attachment"
                        value="Image/Logo"
                        required={!exam?.id}
                    />

                    <ImageUploader
                        id="attachment"
                        prevImage={exam?.attachment_url}
                        onImageChange={(file) => setData('attachment', file)}
                        uploadImgClass="!w-[300px] !h-[150px] !border-solid rounded-none"
                        prevImgClass="!w-[300px] !h-[150px] !border-solid rounded-none"
                        containerClass="w-[300px] !h-[150px]"
                    />
                    <InputError message={errors.attachment} className="mt-2" />
                </div>
            </div>

            {/* Exam Overview */}
            <div
                className="mb-3"
                ref={(el) => (fieldRefs.current['overview'] = el)}
            >
                <InputLabel
                    htmlFor="exam_overview"
                    value="Exam Overview"
                    required
                />

                <CKEditor5
                    value={data?.overview}
                    onEditorChange={(value) => setData('overview', value)}
                />

                <InputError message={errors.overview} className="mt-2" />
            </div>

            {/* Exam Instructions */}
            <div
                className="mb-3"
                ref={(el) => (fieldRefs.current['instructions'] = el)}
            >
                <InputLabel
                    htmlFor="exam_instructions"
                    value="Exam Instructions"
                    required
                />

                <CKEditor5
                    value={data?.instructions}
                    onEditorChange={(value) => setData('instructions', value)}
                />

                <InputError message={errors.instructions} className="mt-2" />
            </div>

            {/* Exam Format */}
            {/* <div
                className="mb-3"
                ref={(el) =>
                    (fieldRefs.current['question_format'] = el)
                }
            >
                <InputLabel
                    htmlFor="question_format"
                    value="Question Format"
                    required
                />

                <CKEditor5
                    value={data?.question_format}
                    onEditorChange={(value) =>
                        setData('question_format', value)
                    }
                />

                <InputError
                    message={errors.question_format}
                    className="mt-2"
                />
            </div> */}
        </>
    );
}
