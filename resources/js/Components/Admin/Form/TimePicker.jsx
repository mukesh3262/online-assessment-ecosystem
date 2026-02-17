import { useState, useEffect } from 'react';

export default function TimePicker({
    value, // Should be in HH:MM format (24-hour)
    onChange,
    placeholder = "Select Time",
    disabled = false,
    className = "",
    ...props
}) {
    const [hour, setHour] = useState('12');
    const [minute, setMinute] = useState('00');
    const [period, setPeriod] = useState('AM');

    // Generate hour options (1-12)
    const hours = Array.from({ length: 12 }, (_, i) => {
        const hourVal = i === 0 ? 12 : i;
        return hourVal.toString().padStart(2, '0');
    });

    // Generate minute options (00-59 in 1-minute intervals for precision)
    const minutes = Array.from({ length: 60 }, (_, i) => {
        return i.toString().padStart(2, '0');
    });

    // Initialize from value prop (24-hour format)
    useEffect(() => {
        if (value && typeof value === 'string') {
            try {
                const [hoursStr, minutesStr] = value.split(':');
                const hour24 = parseInt(hoursStr, 10);
                const min = parseInt(minutesStr, 10);

                // Convert 24-hour to 12-hour format
                let hour12;
                let newPeriod;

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
                    hour12 = hour24;
                    newPeriod = 'AM';
                }

                setHour(hour12.toString().padStart(2, '0'));
                // Keep exact minutes - no rounding
                setMinute(min.toString().padStart(2, '0'));
                setPeriod(newPeriod);
            } catch (error) {
                console.error('Error parsing time value:', error);
                // Reset to defaults
                setHour('12');
                setMinute('00');
                setPeriod('AM');
            }
        }
    }, [value]);

    // Update the parent component with 24-hour format
    const updateTime = (newHour, newMinute, newPeriod) => {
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

            const time24 = `${hour24.toString().padStart(2, '0')}:${newMinute}`;
            onChange(time24);
        } catch (error) {
            console.error('Error converting time:', error);
        }
    };

    const handleHourChange = (e) => {
        const newHour = e.target.value;
        setHour(newHour);
        updateTime(newHour, minute, period);
    };

    const handleMinuteChange = (e) => {
        const newMinute = e.target.value;
        setMinute(newMinute);
        updateTime(hour, newMinute, period);
    };

    const handlePeriodChange = (e) => {
        const newPeriod = e.target.value;
        setPeriod(newPeriod);
        updateTime(hour, minute, newPeriod);
    };

    return (
        <div className={`flex gap-2 items-center ${className}`}>
            {/* Hour Dropdown */}
            <select
                value={hour}
                onChange={handleHourChange}
                disabled={disabled}
                className="block w-20 rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600 px-3 py-2"
                aria-label="Select hour"
            >
                {hours.map((h) => (
                    <option key={h} value={h}>
                        {h}
                    </option>
                ))}
            </select>

            <span className="text-gray-700 dark:text-gray-300 font-semibold">:</span>

            {/* Minute Dropdown */}
            <select
                value={minute}
                onChange={handleMinuteChange}
                disabled={disabled}
                className="block w-20 rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600 px-3 py-2"
                aria-label="Select minute"
            >
                {minutes.map((m) => (
                    <option key={m} value={m}>
                        {m}
                    </option>
                ))}
            </select>

            {/* AM/PM Dropdown */}
            <select
                value={period}
                onChange={handlePeriodChange}
                disabled={disabled}
                className="block w-20 rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600 px-3 py-2"
                aria-label="Select AM or PM"
            >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
            </select>
        </div>
    );
}