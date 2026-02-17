import { useState, useEffect } from 'react';
import InputLabel from './InputLabel';
import InputError from './InputError';

export default function DurationInput({
    label = "Duration",
    value = '', // HH:MM format string like "02:30"
    onChange,
    required = false,
    error = null,
    className = "",
    maxHours = 24,
    ...props
}) {
    const [hours, setHours] = useState('0');
    const [minutes, setMinutes] = useState('00');

    // Generate hour options (0 to maxHours)
    const hourOptions = Array.from({ length: maxHours + 1 }, (_, i) =>
        i.toString()
    );

    // Generate minute options (00-59 in 5-minute intervals for duration)
    const minuteOptions = Array.from({ length: 12 }, (_, i) =>
        (i * 5).toString().padStart(2, '0')
    );

    // Initialize from value prop
    useEffect(() => {
        if (value && typeof value === 'string') {
            try {
                const parts = value.split(':');
                if (parts.length === 2) {
                    const h = parseInt(parts[0], 10);
                    const m = parseInt(parts[1], 10);

                    setHours(h.toString());
                    // Check if exact minute value exists in options, otherwise round
                    const minuteStr = m.toString().padStart(2, '0');
                    if (minuteOptions.includes(minuteStr)) {
                        setMinutes(minuteStr);
                    } else {
                        // Round to nearest available minute option
                        const roundedMin = minuteOptions.reduce((prev, curr) => {
                            const prevDiff = Math.abs(parseInt(prev) - m);
                            const currDiff = Math.abs(parseInt(curr) - m);
                            return currDiff < prevDiff ? curr : prev;
                        });
                        setMinutes(roundedMin);
                    }
                }
            } catch (error) {
                console.error('Error parsing duration:', error);
                setHours('0');
                setMinutes('00');
            }
        } else {
            setHours('0');
            setMinutes('00');
        }
    }, [value]);

    // Update parent component when duration changes
    const updateDuration = (newHours, newMinutes) => {
        if (onChange) {
            const duration = `${newHours.padStart(2, '0')}:${newMinutes}`;
            onChange(duration);
        }
    };

    const handleHoursChange = (e) => {
        const newHours = e.target.value;
        setHours(newHours);
        updateDuration(newHours, minutes);
    };

    const handleMinutesChange = (e) => {
        const newMinutes = e.target.value;
        setMinutes(newMinutes);
        updateDuration(hours, newMinutes);
    };

    return (
        <div className={className}>
            {label && (
                <InputLabel
                    value={label}
                    required={required}
                />
            )}

            <div className="flex gap-2 items-center">
                {/* Hours Dropdown */}
                <div className="flex items-center gap-2">
                    <select
                        value={hours}
                        onChange={handleHoursChange}
                        className="block w-20 rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600 px-3 py-2"
                        aria-label="Select hours"
                        {...props}
                    >
                        {hourOptions.map((h) => (
                            <option key={h} value={h}>
                                {h}
                            </option>
                        ))}
                    </select>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                        {parseInt(hours) === 1 ? 'hour' : 'hours'}
                    </span>
                </div>

                {/* Minutes Dropdown */}
                <div className="flex items-center gap-2">
                    <select
                        value={minutes}
                        onChange={handleMinutesChange}
                        className="block w-20 rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600 px-3 py-2"
                        aria-label="Select minutes"
                        {...props}
                    >
                        {minuteOptions.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                        minutes
                    </span>
                </div>
            </div>

            {error && <InputError message={error} className="mt-2" />}

            {/* Helper text */}
            <p className="mt-1 text-xs text-gray-500">
                Select exam duration (maximum: {maxHours} hours)
            </p>
        </div>
    );
}