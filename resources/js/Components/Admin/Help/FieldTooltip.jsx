import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Tippy from '@tippyjs/react';
import 'tippy.js/dist/tippy.css';

const FieldTooltip = ({ 
    label, 
    fieldName, 
    required = false, 
    help, 
    example, 
    validation,
    errorMessage,
    children 
}) => {
    const [showExtended, setShowExtended] = useState(false);

    const tooltipContent = (
        <div className="p-2 max-w-xs">
            <div className="font-semibold text-sm mb-1">{label}</div>
            <div className="text-xs space-y-1">
                {help && <p>{help}</p>}
                {example && (
                    <p>
                        <span className="font-semibold">Example:</span>
                        <code className="bg-gray-800 px-1 rounded ml-1">{example}</code>
                    </p>
                )}
                {validation && (
                    <p>
                        <span className="font-semibold">Rules:</span> {validation}
                    </p>
                )}
            </div>
        </div>
    );

    return (
        <div className="relative">
            <div className="flex items-center gap-2 mb-1">
                <label htmlFor={fieldName} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
                
                <Tippy content={tooltipContent} placement="top" arrow={true} theme="dark">
                    <button type="button" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        <FontAwesomeIcon icon="fas fa-question-circle" className="text-sm" />
                    </button>
                </Tippy>

                {errorMessage && (
                    <button
                        type="button"
                        onClick={() => setShowExtended(!showExtended)}
                        className="text-red-500 hover:text-red-600 ml-auto"
                    >
                        <FontAwesomeIcon icon="fas fa-exclamation-circle" className="text-sm" />
                    </button>
                )}
            </div>

            {children}

            {/* Error message with extended help */}
            {errorMessage && (
                <div className="mt-1">
                    <p className="text-sm text-red-600 dark:text-red-400">
                        {errorMessage}
                    </p>
                    {showExtended && (
                        <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg text-sm">
                            <p className="font-semibold mb-1">How to fix this:</p>
                            <ul className="list-disc list-inside space-y-1 text-xs">
                                {validation && <li>Check validation rules: {validation}</li>}
                                {example && <li>Use format like: {example}</li>}
                                <li>Make sure there are no double quotes in the value</li>
                                <li>Check for extra spaces or special characters</li>
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default FieldTooltip;