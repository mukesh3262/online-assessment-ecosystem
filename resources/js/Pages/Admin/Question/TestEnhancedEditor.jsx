import Breadcrumb from '@/Components/Admin/Breadcrumb';
import CompactTinyMCE from '@/Components/Admin/TinyMCE6/CompactTinyMCE';
import EnhancedEqnEditor from '@/Components/Admin/TinyMCE6/EnhancedIndex';
import EqnEditor from '@/Components/Admin/TinyMCE6/Index';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function TestEnhancedEditor({ auth }) {
    const [editorMode, setEditorMode] = useState('advanced'); // 'original', 'enhanced', 'compact', 'advanced'
    const [subject, setSubject] = useState('mathematics');
    const [content, setContent] = useState(
        '<p>Start typing here or insert equations...</p>',
    );

    const subjects = [
        { value: 'mathematics', label: '🔢 Mathematics' },
        { value: 'physics', label: '⚡ Physics' },
        { value: 'chemistry', label: '🧪 Chemistry' },
        { value: 'biology', label: '🧬 Biology' },
        { value: 'engineering', label: '⚙️ Engineering' },
    ];

    const sampleEquations = {
        mathematics: [
            {
                name: 'Quadratic Formula',
                latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
            },
            { name: 'Integral', latex: '\\int_{a}^{b} f(x) \\, dx' },
            { name: 'Limit', latex: '\\lim_{x \\to \\infty} \\frac{1}{x} = 0' },
        ],
        physics: [
            { name: 'Energy Formula', latex: 'E = mc^2' },
            { name: 'Force', latex: 'F = ma' },
            { name: 'Wave Equation', latex: 'v = f\\lambda' },
        ],
        chemistry: [
            { name: 'Water Molecule', latex: 'H_2O' },
            { name: 'Reaction', latex: '2H_2 + O_2 \\rightarrow 2H_2O' },
            { name: 'Equilibrium', latex: 'A + B \\rightleftharpoons C + D' },
        ],
    };

    const insertSample = (latex) => {
        const equation = `<img src="https://latex.codecogs.com/svg.image?${encodeURIComponent(latex)}" alt="${latex}" class="equation-image" data-latex="${latex}" style="vertical-align: middle; max-width: 100%; height: auto; margin: 0 4px;" />`;
        setContent((prev) => prev + ' ' + equation + ' ');
    };

    return (
        <AuthenticatedLayout auth={auth}>
            <Head title="Test Enhanced Equation Editor" />

            <Breadcrumb
                breadcrumbs={[
                    {
                        label: 'Questions',
                        href: route('admin.questions.index'),
                    },
                    { label: 'Test Enhanced Editor' },
                ]}
            />

            <div className="py-6">
                {/* Header with Toggle */}
                <div className="mb-6 rounded-lg bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Equation Editor Comparison
                            </h1>
                            <p className="mt-1 text-gray-600">
                                Test the enhanced equation editor with templates
                                and symbols
                            </p>
                        </div>

                        <div className="flex items-center space-x-4">
                            {/* Subject Selector */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Subject Context:
                                </label>
                                <select
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                >
                                    {subjects.map((subj) => (
                                        <option
                                            key={subj.value}
                                            value={subj.value}
                                        >
                                            {subj.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Editor Mode Toggle */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Editor Mode:
                                </label>
                                <div className="flex rounded-lg border border-gray-300 p-1">
                                    <button
                                        onClick={() =>
                                            setEditorMode('original')
                                        }
                                        className={`rounded px-2 py-1 text-sm transition-colors ${
                                            editorMode === 'original'
                                                ? 'bg-gray-600 text-white'
                                                : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    >
                                        Original
                                    </button>
                                    <button
                                        onClick={() =>
                                            setEditorMode('enhanced')
                                        }
                                        className={`rounded px-2 py-1 text-sm transition-colors ${
                                            editorMode === 'enhanced'
                                                ? 'bg-blue-600 text-white'
                                                : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    >
                                        ✨ Full
                                    </button>
                                    <button
                                        onClick={() => setEditorMode('compact')}
                                        className={`rounded px-2 py-1 text-sm transition-colors ${
                                            editorMode === 'compact'
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    >
                                        🎯 Compact
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Feature Comparison */}
                    <div className="grid grid-cols-3 gap-4 rounded-lg bg-gray-50 p-4">
                        <div>
                            <h3 className="mb-2 font-medium text-gray-900">
                                Original Editor
                            </h3>
                            <ul className="space-y-1 text-sm text-gray-600">
                                <li>• Basic LaTeX input</li>
                                <li>• CodeCogs rendering</li>
                                <li>• Modal popup interface</li>
                                <li>• Manual LaTeX coding</li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="mb-2 font-medium text-blue-700">
                                Full Enhanced ✨
                            </h3>
                            <ul className="space-y-1 text-sm text-blue-600">
                                <li>• 📝 Complete template library</li>
                                <li>• ∑ Full symbol palette</li>
                                <li>• ❓ Built-in LaTeX help</li>
                                <li>• 🔍 Template search</li>
                                <li>• 🎯 Subject-specific features</li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="mb-2 font-medium text-green-700">
                                Compact Version 🎯
                            </h3>
                            <ul className="space-y-1 text-sm text-green-600">
                                <li>
                                    • 📝 Essential templates (6 per subject)
                                </li>
                                <li>• ∑ Quick symbols (12 most common)</li>
                                <li>• ⚡ Compact popup interface</li>
                                <li>• 🚀 Perfect for question forms</li>
                                <li>• 👤 Non-technical user friendly</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Quick Sample Equations */}
                <div className="mb-6 rounded-lg bg-white p-6 shadow-sm">
                    <h3 className="mb-3 font-medium text-gray-900">
                        Quick Test -{' '}
                        {subjects.find((s) => s.value === subject)?.label}{' '}
                        Equations
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {sampleEquations[subject]?.map((eq, idx) => (
                            <button
                                key={idx}
                                onClick={() => insertSample(eq.latex)}
                                className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100"
                                title={`Insert: ${eq.latex}`}
                            >
                                Insert {eq.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Editor */}
                <div className="rounded-lg bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="font-medium text-gray-900">
                            {editorMode === 'original' && 'Original Editor'}
                            {editorMode === 'enhanced' &&
                                '✨ Full Enhanced Editor'}
                            {editorMode === 'compact' &&
                                '🎯 Compact Enhanced Editor'}
                        </h3>
                        <div className="text-sm text-gray-500">
                            Character count:{' '}
                            {content.replace(/<[^>]*>/g, '').length}
                        </div>
                    </div>

                    {editorMode === 'original' && (
                        <EqnEditor
                            value={content}
                            onEditorChange={setContent}
                            height={500}
                            placeholder="Start typing your content here..."
                        />
                    )}

                    {editorMode === 'enhanced' && (
                        <EnhancedEqnEditor
                            value={content}
                            onEditorChange={setContent}
                            height={500}
                            useEnhancedEditor={true}
                            subject={subject}
                            placeholder={`Start creating ${subject} content with equations...`}
                        />
                    )}

                    {editorMode === 'compact' && (
                        <CompactTinyMCE
                            value={content}
                            onEditorChange={setContent}
                            height={500}
                            subject={subject}
                            placeholder={`Quick ${subject} content creation...`}
                        />
                    )}
                </div>

                {/* Instructions */}
                {editorMode !== 'original' && (
                    <div
                        className={`mt-6 rounded-lg p-6 ${
                            editorMode === 'enhanced'
                                ? 'bg-blue-50'
                                : 'bg-green-50'
                        }`}
                    >
                        <h3
                            className={`mb-3 font-medium ${
                                editorMode === 'enhanced'
                                    ? 'text-blue-900'
                                    : 'text-green-900'
                            }`}
                        >
                            {editorMode === 'enhanced'
                                ? '✨ Full Enhanced Editor Features'
                                : '🎯 Compact Editor Features'}
                        </h3>

                        {editorMode === 'enhanced' ? (
                            <div className="grid grid-cols-1 gap-4 text-sm text-blue-800 md:grid-cols-2">
                                <div>
                                    <h4 className="mb-2 font-medium">
                                        Keyboard Shortcuts:
                                    </h4>
                                    <ul className="space-y-1">
                                        <li>
                                            • <code>Ctrl+Shift+E</code> - Open
                                            Equation Editor
                                        </li>
                                        <li>
                                            • <code>Ctrl+Shift+F</code> - Insert
                                            Fraction
                                        </li>
                                        <li>
                                            • <code>Ctrl+Shift+S</code> - Insert
                                            Square Root
                                        </li>
                                        <li>
                                            • <code>Ctrl+Shift+I</code> - Insert
                                            Integral
                                        </li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="mb-2 font-medium">
                                        Features:
                                    </h4>
                                    <ul className="space-y-1">
                                        <li>
                                            • Click enhanced equation button (∑)
                                            in toolbar
                                        </li>
                                        <li>
                                            • Browse complete template library
                                        </li>
                                        <li>• Search templates by name</li>
                                        <li>
                                            • Full symbol palette with
                                            categories
                                        </li>
                                        <li>
                                            • Built-in LaTeX help and examples
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 text-sm text-green-800 md:grid-cols-2">
                                <div>
                                    <h4 className="mb-2 font-medium">
                                        Quick Access:
                                    </h4>
                                    <ul className="space-y-1">
                                        <li>
                                            • Click the ⚡ Quick Equation
                                            Builder button
                                        </li>
                                        <li>
                                            • Select subject tab (Math, Physics,
                                            Chemistry)
                                        </li>
                                        <li>
                                            • Click template icons to insert
                                        </li>
                                        <li>
                                            • Use quick symbols row for common
                                            symbols
                                        </li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="mb-2 font-medium">
                                        Perfect for:
                                    </h4>
                                    <ul className="space-y-1">
                                        <li>• 📝 Question creation forms</li>
                                        <li>• 🚀 Quick equation insertion</li>
                                        <li>• 👤 Non-technical users</li>
                                        <li>• 📱 Compact interface needs</li>
                                        <li>
                                            • ⚡ Fast workflow without overwhelm
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Content Preview */}
                <div className="mt-6 rounded-lg bg-gray-50 p-6">
                    <h3 className="mb-3 font-medium text-gray-900">
                        Content Preview:
                    </h3>
                    <div
                        className="prose max-w-none"
                        dangerouslySetInnerHTML={{ __html: content }}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
