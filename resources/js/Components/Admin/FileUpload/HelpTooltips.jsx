import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

// Inline Help Component
export const InlineHelp = ({ title, content, type = 'info' }) => {
    const getStyles = () => {
        switch (type) {
            case 'warning':
                return {
                    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
                    border: 'border-yellow-200 dark:border-yellow-800',
                    text: 'text-yellow-800 dark:text-yellow-200',
                    icon: 'fas fa-exclamation-triangle',
                    iconColor: 'text-yellow-500'
                };
            case 'error':
                return {
                    bg: 'bg-red-50 dark:bg-red-900/20',
                    border: 'border-red-200 dark:border-red-800',
                    text: 'text-red-800 dark:text-red-200',
                    icon: 'fas fa-times-circle',
                    iconColor: 'text-red-500'
                };
            case 'success':
                return {
                    bg: 'bg-green-50 dark:bg-green-900/20',
                    border: 'border-green-200 dark:border-green-800',
                    text: 'text-green-800 dark:text-green-200',
                    icon: 'fas fa-check-circle',
                    iconColor: 'text-green-500'
                };
            default:
                return {
                    bg: 'bg-blue-50 dark:bg-blue-900/20',
                    border: 'border-blue-200 dark:border-blue-800',
                    text: 'text-blue-800 dark:text-blue-200',
                    icon: 'fas fa-info-circle',
                    iconColor: 'text-blue-500'
                };
        }
    };

    const styles = getStyles();

    return (
        <div className={`${styles.bg} ${styles.border} border rounded-lg p-3`}>
            <div className="flex items-start">
                <FontAwesomeIcon icon={styles.icon} className={`${styles.iconColor} mt-0.5 mr-2`} />
                <div className="flex-1">
                    {title && (
                        <h5 className={`font-semibold ${styles.text} mb-1 text-sm`}>
                            {title}
                        </h5>
                    )}
                    <div className={`text-sm ${styles.text}`}>
                        {content}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Quick Tips Component
export const QuickTips = ({ tips = [] }) => {
    const [currentTip, setCurrentTip] = useState(0);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        if (tips.length <= 1) return;

        const interval = setInterval(() => {
            setIsVisible(false);
            setTimeout(() => {
                setCurrentTip((prev) => (prev + 1) % tips.length);
                setIsVisible(true);
            }, 300);
        }, 5000); // Change tip every 5 seconds

        return () => clearInterval(interval);
    }, [tips.length]);

    if (tips.length === 0) return null;

    return (
        <div className={`transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <FontAwesomeIcon 
                            icon="fas fa-lightbulb" 
                            className="text-yellow-500 mr-3 text-lg animate-pulse" 
                        />
                        <div>
                            <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                                Quick Tip #{currentTip + 1}
                            </span>
                            <p className="text-sm text-gray-800 dark:text-gray-200 mt-1">
                                {tips[currentTip]}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-1 ml-4">
                        {tips.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentTip(index)}
                                className={`w-2 h-2 rounded-full transition-all ${
                                    index === currentTip 
                                        ? 'bg-blue-600 w-6' 
                                        : 'bg-gray-400 hover:bg-gray-500'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Validation Message Component
export const ValidationMessage = ({ error, success, warning }) => {
    if (!error && !success && !warning) return null;

    const getMessage = () => {
        if (error) return { text: error, type: 'error' };
        if (warning) return { text: warning, type: 'warning' };
        if (success) return { text: success, type: 'success' };
        return null;
    };

    const message = getMessage();
    if (!message) return null;

    const styles = {
        error: {
            text: 'text-red-600 dark:text-red-400',
            icon: 'fas fa-exclamation-circle'
        },
        warning: {
            text: 'text-yellow-600 dark:text-yellow-400',
            icon: 'fas fa-exclamation-triangle'
        },
        success: {
            text: 'text-green-600 dark:text-green-400',
            icon: 'fas fa-check-circle'
        }
    };

    const style = styles[message.type];

    return (
        <div className={`mt-1 flex items-center ${style.text} text-sm`}>
            <FontAwesomeIcon icon={style.icon} className="mr-1" />
            <span>{message.text}</span>
        </div>
    );
};
