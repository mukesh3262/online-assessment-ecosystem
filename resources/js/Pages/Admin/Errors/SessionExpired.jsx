import { Head, router } from '@inertiajs/react';

export default function SessionExpired() {
    const handleRefresh = () => {
        router.reload();
    };

    return (
        <>
            <Head title="Session Expired" />
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600 px-4">
                <div className="w-full max-w-md rounded-lg bg-white p-8 text-center shadow-2xl">
                    <div className="mb-4 text-6xl">⏱️</div>
                    <h1 className="mb-4 text-6xl font-bold text-gray-800">
                        419
                    </h1>
                    <h2 className="mb-4 text-2xl font-semibold text-gray-600">
                        Session Expired
                    </h2>
                    <p className="mb-8 text-gray-500">
                        Your session has expired due to inactivity. This is a
                        security measure to protect your account. Please refresh
                        the page to continue.
                    </p>
                    <button
                        onClick={handleRefresh}
                        className="inline-flex transform items-center rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-3 font-medium text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
                    >
                        Refresh Page
                    </button>
                </div>
            </div>
        </>
    );
}
