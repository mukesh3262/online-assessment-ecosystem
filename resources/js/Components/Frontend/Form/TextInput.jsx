import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export default forwardRef(function TextInput(
    { type = 'text', className = '', isFocused = false, ...props },
    ref,
) {
    const localRef = useRef(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            className={
                'h-[42px] rounded-md border-gray-50 bg-white px-3 shadow-none !ring-0 placeholder:text-gray-300 focus:border-gray-50 disabled:border-gray-300 disabled:bg-gray-200 disabled:text-gray-600 dark:border-gray-700 md:h-[48px] md:!rounded-xl md:rounded-xl' +
                className
            }
            ref={localRef}
        />
    );
});
