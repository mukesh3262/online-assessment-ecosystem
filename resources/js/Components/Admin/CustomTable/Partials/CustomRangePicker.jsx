import { endOfDay, format, startOfDay } from 'date-fns';
import { useEffect, useState } from 'react';
import { DateRange } from 'react-date-range';
import 'react-date-range/dist/styles.css'; // main style file
import 'react-date-range/dist/theme/default.css'; // theme css file
import { usePopper } from 'react-popper';

const CustomRangePicker = ({
    fromDate = new Date(),
    toDate = new Date(),
    handleRangeChange,
}) => {
    const initialRange = {
        startDate: fromDate,
        endDate: toDate,
        key: 'selection',
    };

    // States for the date picker
    const [range, setRange] = useState([initialRange]);
    const [selectedRange, setSelectedRange] = useState(null);

    // States for the popper
    const [showPopper, setShowPopper] = useState(false);
    const [referenceElement, setReferenceElement] = useState(null);
    const [popperElement, setPopperElement] = useState(null);

    // Popper Hook
    const { styles, attributes } = usePopper(referenceElement, popperElement, {
        placement: 'bottom',
        modifiers: [
            { name: 'preventOverflow', options: { boundary: 'viewport' } },
        ],
    });

    useEffect(() => {
        // Function to handle outside click
        const handleOutsideClick = (e) => {
            if (
                !popperElement?.contains(e.target) &&
                !referenceElement?.contains(e.target)
            ) {
                setShowPopper(false);
            }
        };

        // Function to handle escape key
        const handleEscapeKey = (e) => {
            if (e.key === 'Escape') {
                setShowPopper(false);
            }
        };

        // Add event listeners
        document.addEventListener('keydown', handleEscapeKey, true);
        document.addEventListener('click', handleOutsideClick, true);

        // Remove event listeners
        return () => {
            document.removeEventListener('keydown', handleEscapeKey, true);
            document.removeEventListener('click', handleOutsideClick, true);
        };
    }, [popperElement, referenceElement]);

    // Reset the date range
    const handleReset = () => {
        setRange([initialRange]);
        setSelectedRange(null);
        handleRangeChange(null);
        setShowPopper(false);
    };

    // Apply the date range
    const handleApply = () => {
        setSelectedRange(range);
        handleRangeChange([
            format(startOfDay(range[0].startDate), 'yyyy-MM-dd HH:mm:ss'),
            format(endOfDay(range[0].endDate), 'yyyy-MM-dd HH:mm:ss'),
        ]);
        setShowPopper(false);
    };

    return (
        <div className="inline-block">
            <input
                type="text"
                className="form-input w-auto"
                value={
                    selectedRange
                        ? `${format(selectedRange[0].startDate, 'dd/MM/yyyy')} - ${format(selectedRange[0].endDate, 'dd/MM/yyyy')}`
                        : ''
                }
                placeholder="Select date range"
                readOnly
                onClick={() => setShowPopper(!showPopper)}
                ref={setReferenceElement}
            />

            {showPopper && (
                <div
                    ref={setPopperElement}
                    style={styles.popper}
                    {...attributes.popper}
                    className="z-[999] border-[1px] border-solid border-[#ccc] bg-white"
                >
                    <DateRange
                        onChange={(item) => setRange([item.selection])}
                        editableDateInputs={true}
                        moveRangeOnFirstSelection={false}
                        ranges={range}
                        months={2}
                        direction="horizontal"
                        className=""
                    />
                    <div className="mb-2 mr-2 flex justify-end gap-2">
                        <button
                            className="rounded-md bg-gray-200 px-4 py-2 font-semibold uppercase transition duration-150 ease-in-out hover:bg-gray-300"
                            onClick={handleReset}
                        >
                            Reset
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={handleApply}
                        >
                            Apply
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomRangePicker;
