import { format, isValid } from 'date-fns';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import InputLabel from './InputLabel';

export default function EndDateTimeDisplay({
    label = "Exam End Date & Time",
    endDateTime, // Date object
    startDateTime, // Date object for reference
    duration, // { amount: number, unit: 'hours'|'minutes' }
    className = "",
}) {
    const formatDateTime = (date) => {
        if (!date || !isValid(date)) return 'Not calculated';

        return format(date, 'dd/MM/yyyy, h:mm aa');
    };

    const getDurationText = () => {
        if (!duration) return '';

        const [hours, minutes] = duration.split(':').map(Number);
        const hourText = hours ? (hours === 1 ? '1 hour' : `${hours} hours`) : '';
        const minuteText = minutes ? (minutes === 1 ? '1 minute' : `${minutes} minutes`) : '';

        if (hourText && minuteText) {
            return `${hourText} ${minuteText}`;
        } else if (hourText) {
            return hourText;
        } else if (minuteText) {
            return minuteText;
        }

        return '';
    };

    const isCalculated = endDateTime && isValid(endDateTime) && startDateTime && isValid(startDateTime);

    return (
        <div className={className}>
            <InputLabel value={label} />

            <div className="mt-1 p-3 bg-gray-50 border border-gray-300 rounded-md">
                {isCalculated ? (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <FontAwesomeIcon icon="fas fa-calendar-check" className="text-green-500" />
                            <span className="font-medium text-gray-900">
                                {formatDateTime(endDateTime)}
                            </span>
                        </div>

                        {duration && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <FontAwesomeIcon icon="fas fa-clock" className="text-blue-500" />
                                <span>
                                    Duration: {getDurationText()}
                                </span>
                            </div>
                        )}

                        <div className="text-xs text-gray-500">
                            <FontAwesomeIcon icon="fas fa-info-circle" className="mr-1" />
                            Automatically calculated based on start time + duration
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 text-gray-500">
                        <FontAwesomeIcon icon="fas fa-clock" className="text-gray-400" />
                        <span>End time will be calculated automatically</span>
                    </div>
                )}
            </div>

        </div>
    );
}