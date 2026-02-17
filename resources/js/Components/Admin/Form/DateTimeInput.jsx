import { useState, useEffect } from 'react';
import { format, parse, isValid } from 'date-fns';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import DatePicker from './DatePicker';
import TimePicker from './TimePicker';
import InputLabel from './InputLabel';
import InputError from './InputError';

export default function DateTimeInput({
    label,
    value, // Should be a Date object or datetime string
    onChange,
    minDate = new Date(),
    maxDate = null,
    placeholder = "Select Date & Time",
    disabled = false,
    required = false,
    error = null,
    className = "",
    ...props
}) {
    // Initialize state from value if available
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState('');

    // Initialize from value prop
    useEffect(() => {
        if (value) {
            let date;

            // Handle different input formats more carefully
            if (value instanceof Date) {
                date = value;
            } else if (typeof value === 'string' && value.trim() !== '') {
                // Try to parse the string more carefully
                // Handle yyyy-MM-dd HH:mm:ss format from backend
                if (value.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)) {
                    // Replace space with 'T' for proper ISO format
                    const isoString = value.replace(' ', 'T');
                    date = new Date(isoString);
                } else {
                    // Try direct parsing as last resort
                    date = new Date(value);
                }
            }

            // Only set if we have a valid date and it's not 1970
            if (date && isValid(date) && date.getFullYear() > 1971) {
                setSelectedDate(date);
                setSelectedTime(format(date, 'HH:mm'));
            } else {
                // Clear on invalid date
                setSelectedDate(null);
                setSelectedTime('');
            }
        } else {
            // Clear if no value
            setSelectedDate(null);
            setSelectedTime('');
        }
    }, [value]);

    const handleDateChange = (date) => {
        setSelectedDate(date);

        if (date) {
            // Only update if we already have a time selected
            if (selectedTime) {
                updateDateTime(date, selectedTime);
            }
            // Don't auto-fill time - let user select it manually
        } else if (onChange) {
            // Clear the value if date is cleared
            onChange(null);
            setSelectedTime('');
        }
    };

    const handleTimeChange = (time) => {
        setSelectedTime(time);
        // Only update if we have both date and time
        if (selectedDate && time) {
            updateDateTime(selectedDate, time);
        }
        // If time is selected but no date yet, don't call onChange
    };

    const updateDateTime = (date, time) => {
        if (date && time && onChange) {
            try {
                // Ensure we have a valid date object
                const dateObj = date instanceof Date ? date : new Date(date);

                // Check if the date is valid and not from 1970
                if (!isValid(dateObj) || dateObj.getFullYear() <= 1971) {
                    console.error('Invalid date detected:', dateObj);
                    return;
                }

                // Combine date and time
                const [hours, minutes] = time.split(':');
                const combinedDateTime = new Date(dateObj);
                combinedDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

                // Final validation before calling onChange
                if (isValid(combinedDateTime) && combinedDateTime.getFullYear() > 1971) {
                    onChange(combinedDateTime);
                } else {
                    console.error('Combined date-time is invalid:', combinedDateTime);
                }
            } catch (error) {
                console.error('Error combining date and time:', error);
            }
        }
        // Don't call onChange(null) automatically - let parent handle missing values
    };

    return (
        <div className={className}>
            {label && (
                <InputLabel
                    value={label}
                    required={required}
                />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Date Picker */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Date
                    </label>
                    <DatePicker
                        selected={selectedDate}
                        onChange={handleDateChange}
                        minDate={minDate}
                        maxDate={maxDate}
                        placeholder="Select Date"
                        disabled={disabled}
                    />
                </div>

                {/* Time Picker */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Time
                    </label>
                    <TimePicker
                        value={selectedTime}
                        onChange={handleTimeChange}
                        placeholder="Select Time"
                        disabled={disabled}
                    />
                </div>
            </div>

            {error && <InputError message={error} className="mt-2" />}
        </div>
    );
}