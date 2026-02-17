import Breadcrumb from '@/Components/Admin/Breadcrumb';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function SimpleTest({ auth }) {
    return (
        <AuthenticatedLayout auth={auth}>
            <Head title="Simple Test" />

            <Breadcrumb
                breadcrumbs={[
                    {
                        label: 'Questions',
                        href: route('admin.questions.index'),
                    },
                    { label: 'Simple Test' },
                ]}
            />

            <div className="py-6">
                <div className="rounded-lg bg-white p-6 shadow-sm">
                    <h1 className="mb-4 text-2xl font-bold text-gray-900">
                        Simple Test Page
                    </h1>
                    <p className="mb-4 text-gray-600">
                        This is a simple test page to verify routing and
                        component loading works.
                    </p>

                    <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                        <div className="flex items-center">
                            <div className="mr-3 text-xl text-green-600">
                                ✅
                            </div>
                            <div>
                                <h3 className="font-medium text-green-800">
                                    Success!
                                </h3>
                                <p className="text-sm text-green-700">
                                    If you can see this page, the routing and
                                    basic component loading is working
                                    correctly.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
                        <h3 className="mb-2 font-medium text-blue-800">
                            Next Steps:
                        </h3>
                        <ul className="space-y-1 text-sm text-blue-700">
                            <li>• Verify TinyMCE basic editor loading</li>
                            <li>• Test equation editor integration</li>
                            <li>• Check for JavaScript console errors</li>
                        </ul>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
