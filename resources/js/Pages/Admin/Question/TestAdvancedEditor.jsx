import { useState } from 'react';
import AdvancedTinyMCE from '@/Components/Admin/TinyMCE6/AdvancedTinyMCE';
import CompactTinyMCE from '@/Components/Admin/TinyMCE6/CompactTinyMCE';
import Breadcrumb from '@/Components/Admin/Breadcrumb';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function TestAdvancedEditor({ auth }) {
    const [content, setContent] = useState('');


    return (
        <AuthenticatedLayout auth={auth}>
            <Head title="LaTeX Template Library - Equation Editor" />

            <Breadcrumb
                breadcrumbs={[
                    {
                        label: 'Questions',
                        href: route('admin.questions.index'),
                    },
                    { label: 'LaTeX Template Library' },
                ]}
            />

            <div className="py-6">





                {/* LaTeX Template Library Editor */}
                <div className="rounded-lg bg-white p-6 shadow-sm">
                    <AdvancedTinyMCE
                        value={content}
                        onEditorChange={setContent}
                        subject="mathematics"
                        placeholder="Start creating content with the LaTeX Template Library - click the equation buttons in the toolbar above..."
                        enableAdvancedFeatures={true}
                        showChemistryTools={false}
                    />
                </div>


            </div>
        </AuthenticatedLayout>
    );
}
