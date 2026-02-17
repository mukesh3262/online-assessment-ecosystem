import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import TextInput from './TextInput';

export default function CustomDatePicker({
    selected,
    onChange,
    minDate = new Date(),
    maxDate = null,
    placeholder = "Select Date",
    disabled = false,
    error = null,
    className = "",
    ...props
}) {
    return (
        <div className={className}>
            <DatePicker
                selected={selected}
                onChange={onChange}
                minDate={minDate}
                maxDate={maxDate}
                placeholderText={placeholder}
                customInput={<TextInput />}
                dateFormat="dd/MM/yyyy"
                disabled={disabled}
                showPopperArrow={false}
                className="w-full"
                {...props}
            />
        </div>
    );
}