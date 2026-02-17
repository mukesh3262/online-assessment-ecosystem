export default function Dropdown({ className = '', options = [], ...props }) {
    return (
        <select
            {...props}
            className={
                'h-[42px] rounded-md border-gray-50 bg-white px-3 shadow-none !ring-0 placeholder:text-gray-300 focus:border-gray-50 disabled:border-gray-300 disabled:bg-gray-200 disabled:text-gray-600 dark:border-gray-700 md:h-[48px] md:!rounded-xl md:rounded-xl ' +
                className
            }
        >
            {options.map((option, index) => (
                <option key={index} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}
