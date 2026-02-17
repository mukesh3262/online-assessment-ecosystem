import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect } from 'react';

export default function ExamAccessModal({ 
    isOpen, 
    onClose, 
    isAuthenticated = false,
    examName = "this exam"
}) {
    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Handle escape key
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 flex items-center justify-center p-4"
            style={{ 
                zIndex: 99999,
                position: 'fixed !important',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0 
            }}
        >
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
                onClick={onClose}
                style={{ zIndex: 99998 }}
            />
            
            {/* Modal */}
            <div 
                className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 transform transition-all duration-300 scale-100"
                style={{ zIndex: 99999 }}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-[10000]"
                >
                    <FontAwesomeIcon icon="fas fa-times" className="text-xl" />
                </button>

                {/* Header with Icon */}
                <div className="text-center pt-8 pb-6 px-6">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
                        <FontAwesomeIcon icon="fas fa-lock" className="text-white text-2xl" />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                        Enrollment Required
                    </h3>
                    
                    <p className="text-gray-600 text-lg">
                        Access to <span className="font-semibold text-blue-600">{examName}</span> is limited to enrolled students only.
                    </p>
                </div>

                {/* Benefits Section */}
                <div className="px-6 pb-6">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 mb-6">
                        <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <FontAwesomeIcon icon="fas fa-star" className="text-yellow-500" />
                            Join Our Success Community
                        </h4>
                        
                        <div className="space-y-2 text-sm text-gray-700">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span>Access to comprehensive mock tests</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span>Detailed performance analytics</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span>Compare with thousands of students</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span>Expert-curated question bank</span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                        {!isAuthenticated ? (
                            <>
                                <button 
                                    onClick={() => window.location.href = route('register')}
                                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 shadow-lg flex items-center justify-center gap-3"
                                >
                                    <FontAwesomeIcon icon="fas fa-user-plus" />
                                    Create Free Account
                                </button>
                                
                                <button 
                                    onClick={() => window.location.href = route('login')}
                                    className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200 flex items-center justify-center gap-3"
                                >
                                    <FontAwesomeIcon icon="fas fa-sign-in-alt" />
                                    Already Have Account? Login
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                                    <div className="flex items-start gap-3">
                                        <FontAwesomeIcon icon="fas fa-info-circle" className="text-amber-600 mt-1" />
                                        <div>
                                            <p className="text-amber-800 font-medium">
                                                You're not enrolled in this exam
                                            </p>
                                            <p className="text-amber-700 text-sm mt-1">
                                                Contact your instructor or admin to get enrolled in this test series.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => window.location.href = route('dashboard')}
                                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center justify-center gap-3"
                                >
                                    <FontAwesomeIcon icon="fas fa-tachometer-alt" />
                                    Go to Dashboard
                                </button>
                            </>
                        )}
                        
                        <button 
                            onClick={onClose}
                            className="w-full text-gray-500 py-2 px-4 rounded-xl hover:text-gray-700 transition-colors duration-200"
                        >
                            Maybe Later
                        </button>
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full opacity-20"></div>
                <div className="absolute -bottom-3 -left-3 w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full opacity-15"></div>
            </div>
        </div>
    );
}