import { useState, useEffect } from 'react';
import InputLabel from './InputLabel';
import InputError from './InputError';

export default function TimePickerDropdown({
    value, // Should be in HH:MM format (24-hour)
    onChange,
    label = null,
    placeholder = "Select Time",
    disabled = false,
    required = false,
    error = null,
    className = "",
    showSeconds = false,
    ...props
}) {
    const [hour, setHour] = useState('12');
    const [minute, setMinute] = useState('00');
    const [second, setSecond] = useState('00');
    const [period, setPeriod] = useState('AM');

    // Generate hour options (1-12 for 12-hour format)
    const hours = Array.from({ length: 12 }, (_, i) => {
        const hourVal = i === 0 ? 12 : i;
        return { value: hourVal.toString(), label: hourVal.toString().padStart(2, '0') };
    });

    // Generate minute options (0-59)
    const minutes = Array.from({ length: 60 }, (_, i) => ({
        value: i.toString(),
        label: i.toString().padStart(2, '0')
    }));

    // Generate second options if needed
    const seconds = showSeconds ? Array.from({ length: 60 }, (_, i) => ({
        value: i.toString(),
        label: i.toString().padStart(2, '0')
    })) : [];

    // Parse 24-hour time to component state
    useEffect(() => {
        if (value) {
            try {
                const parts = value.split(':');
                const hour24 = parseInt(parts[0] || '0', 10);
                const min = parseInt(parts[1] || '0', 10);
                const sec = parseInt(parts[2] || '0', 10);

                // Convert 24-hour to 12-hour format
                let hour12 = hour24;
                let newPeriod = 'AM';

                if (hour24 === 0) {
                    hour12 = 12;
                    newPeriod = 'AM';
                } else if (hour24 === 12) {
                    hour12 = 12;
                    newPeriod = 'PM';
                } else if (hour24 > 12) {
                    hour12 = hour24 - 12;
                    newPeriod = 'PM';
                } else {
                    newPeriod = 'AM';
                }

                setHour(hour12.toString());
                setMinute(min.toString());
                setSecond(sec.toString());
                setPeriod(newPeriod);
            } catch (error) {
                console.error('Error parsing time:', error);
                // Reset to defaults on error
                setHour('12');
                setMinute('00');
                setSecond('00');
                setPeriod('AM');
            }
        } else {
            // Reset to defaults when no value
            setHour('12');
            setMinute('00');
            setSecond('00');
            setPeriod('AM');
        }
    }, [value]);

    // Convert component state to 24-hour format and trigger onChange
    const updateTime = (newHour, newMinute, newSecond, newPeriod) => {
        if (!onChange) return;

        try {
            let hour24 = parseInt(newHour, 10);

            // Convert 12-hour to 24-hour format
            if (newPeriod === 'AM') {
                if (hour24 === 12) {
                    hour24 = 0;
                }
            } else { // PM
                if (hour24 !== 12) {
                    hour24 += 12;
                }
            }

            const formattedTime = showSeconds
                ? `${hour24.toString().padStart(2, '0')}:${newMinute.padStart(2, '0')}:${newSecond.padStart(2, '0')}`
                : `${hour24.toString().padStart(2, '0')}:${newMinute.padStart(2, '0')}`;

            onChange(formattedTime);
        } catch (error) {
            console.error('Error updating time:', error);
        }
    };

    const handleHourChange = (e) => {
        const newHour = e.target.value;
        setHour(newHour);
        updateTime(newHour, minute, second, period);
    };

    const handleMinuteChange = (e) => {
        const newMinute = e.target.value;
        setMinute(newMinute);
        updateTime(hour, newMinute, second, period);
    };

    const handleSecondChange = (e) => {
        const newSecond = e.target.value;
        setSecond(newSecond);
        updateTime(hour, minute, newSecond, period);
    };

    const handlePeriodChange = (e) => {
        const newPeriod = e.target.value;
        setPeriod(newPeriod);
        updateTime(hour, minute, second, newPeriod);
    };

    return (
        <div className={className}>
            {label && (
                <InputLabel
                    value={label}
                    required={required}
                    className="mb-1"
                />
            )}

            <div className="flex items-center gap-1">
                {/* Hour Dropdown */}
                <select
                    value={hour}
                    onChange={handleHourChange}
                    disabled={disabled}
                    className="block rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 text-sm"
                    aria-label="Hour"
                >
                    {hours.map(h => (
                        <option key={h.value} value={h.value}>
                            {h.label}
                        </option>
                    ))}
                </select>

                <span className="text-gray-700 dark:text-gray-300 font-semibold">:</span>

                {/* Minute Dropdown */}
                <select
                    value={minute}
                    onChange={handleMinuteChange}
                    disabled={disabled}
                    className="block rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 text-sm"
                    aria-label="Minute"
                >
                    {minutes.map(m => (
                        <option key={m.value} value={m.value}>
                            {m.label}
                        </option>
                    ))}
                </select>

                {/* Second Dropdown (optional) */}
                {showSeconds && (
                    <>
                        <span className="text-gray-700 dark:text-gray-300 font-semibold">:</span>
                        <select
                            value={second}
                            onChange={handleSecondChange}
                            disabled={disabled}
                            className="block rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 text-sm"
                            aria-label="Second"
                        >
                            {seconds.map(s => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </>
                )}

                {/* AM/PM Dropdown */}
                <select
                    value={period}
                    onChange={handlePeriodChange}
                    disabled={disabled}
                    className="block rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 text-sm ml-1"
                    aria-label="AM/PM"
                >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                </select>
            </div>

            {error && <InputError message={error} className="mt-2" />}
        </div>
    );
}