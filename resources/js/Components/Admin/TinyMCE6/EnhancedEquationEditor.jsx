import { useRef, useState } from 'react';
import {
    EquationTemplates,
    LatexHelp,
    SymbolPalette,
} from './equation-templates.js';

const EnhancedEquationEditor = ({ onInsert, onClose, initialValue = '' }) => {
    const [latexInput, setLatexInput] = useState(initialValue);
    const [selectedCategory, setSelectedCategory] = useState('basic');
    const [activeTab, setActiveTab] = useState('templates');
    const [searchQuery, setSearchQuery] = useState('');
    const textareaRef = useRef(null);

    // Insert template or symbol at cursor position
    const insertAtCursor = (text) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const before = latexInput.substring(0, start);
        const after = latexInput.substring(end);

        const newText = before + text + after;
        setLatexInput(newText);

        // Set cursor position after inserted text
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(
                start + text.length,
                start + text.length,
            );
        }, 0);
    };

    // Filter templates based on search
    const filteredTemplates = searchQuery
        ? Object.values(EquationTemplates).flatMap((category) =>
              category.templates.filter(
                  (template) =>
                      template.name
                          .toLowerCase()
                          .includes(searchQuery.toLowerCase()) ||
                      template.description
                          .toLowerCase()
                          .includes(searchQuery.toLowerCase()),
              ),
          )
        : EquationTemplates[selectedCategory]?.templates || [];

    return (
        <div className="enhanced-equation-editor max-h-[80vh] w-full max-w-4xl overflow-hidden rounded-lg bg-white shadow-lg">
            {/* Header */}
            <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                        Enhanced Equation Editor
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-xl text-gray-400 hover:text-gray-600"
                    >
                        ×
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="mt-3 flex space-x-4">
                    {[
                        { id: 'templates', label: 'Templates', icon: '📝' },
                        { id: 'symbols', label: 'Symbols', icon: '∑' },
                        { id: 'help', label: 'Help', icon: '❓' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                                activeTab === tab.id
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                        >
                            <span className="mr-1">{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex max-h-[600px] flex-1">
                {/* Sidebar */}
                <div className="w-1/3 overflow-y-auto border-r border-gray-200">
                    {activeTab === 'templates' && (
                        <div className="p-4">
                            {/* Search */}
                            <div className="mb-4">
                                <input
                                    type="text"
                                    placeholder="Search templates..."
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Category Selection */}
                            {!searchQuery && (
                                <div className="mb-4">
                                    <div className="grid grid-cols-2 gap-2">
                                        {Object.entries(EquationTemplates).map(
                                            ([key, category]) => (
                                                <button
                                                    key={key}
                                                    onClick={() =>
                                                        setSelectedCategory(key)
                                                    }
                                                    className={`rounded-lg border p-3 text-sm transition-all ${
                                                        selectedCategory === key
                                                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <div className="mb-1 text-lg">
                                                        {category.icon}
                                                    </div>
                                                    <div className="font-medium">
                                                        {category.label}
                                                    </div>
                                                </button>
                                            ),
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Templates List */}
                            <div className="space-y-2">
                                {filteredTemplates.map((template, index) => (
                                    <button
                                        key={index}
                                        onClick={() =>
                                            insertAtCursor(template.latex)
                                        }
                                        className="w-full rounded-lg border border-gray-200 p-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50"
                                    >
                                        <div className="text-sm font-medium text-gray-900">
                                            {template.name}
                                        </div>
                                        <div className="mt-1 text-xs text-gray-600">
                                            {template.description}
                                        </div>
                                        <div className="mt-2 rounded bg-gray-50 px-2 py-1 font-mono text-xs text-blue-600">
                                            {template.latex}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'symbols' && (
                        <div className="p-4">
                            {Object.entries(SymbolPalette).map(
                                ([key, category]) => (
                                    <div key={key} className="mb-6">
                                        <h4 className="mb-3 font-medium text-gray-900">
                                            {category.label}
                                        </h4>
                                        <div className="grid grid-cols-4 gap-2">
                                            {category.symbols.map(
                                                (symbol, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() =>
                                                            insertAtCursor(
                                                                symbol.latex,
                                                            )
                                                        }
                                                        className="rounded border border-gray-200 p-2 text-center transition-colors hover:border-blue-300 hover:bg-blue-50"
                                                        title={symbol.name}
                                                    >
                                                        <div className="text-lg">
                                                            {symbol.symbol}
                                                        </div>
                                                        <div className="mt-1 text-xs text-gray-600">
                                                            {symbol.name}
                                                        </div>
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    )}

                    {activeTab === 'help' && (
                        <div className="p-4">
                            {Object.entries(LatexHelp).map(([key, section]) => (
                                <div key={key} className="mb-6">
                                    <h4 className="mb-3 font-medium text-gray-900">
                                        {section.title}
                                    </h4>
                                    <div className="space-y-3">
                                        {section.examples.map(
                                            (example, index) => (
                                                <div
                                                    key={index}
                                                    className="rounded-lg bg-gray-50 p-3"
                                                >
                                                    <div className="text-sm font-medium">
                                                        {example.description}
                                                    </div>
                                                    <div className="mt-1 rounded bg-white px-2 py-1 font-mono text-xs text-blue-600">
                                                        {example.latex}
                                                    </div>
                                                    <button
                                                        onClick={() =>
                                                            insertAtCursor(
                                                                example.example,
                                                            )
                                                        }
                                                        className="mt-2 text-xs text-blue-600 hover:text-blue-800"
                                                    >
                                                        Insert Example
                                                    </button>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Main Editor Area */}
                <div className="flex flex-1 flex-col">
                    {/* LaTeX Input */}
                    <div className="border-b border-gray-200 p-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            LaTeX Input
                        </label>
                        <textarea
                            ref={textareaRef}
                            value={latexInput}
                            onChange={(e) => setLatexInput(e.target.value)}
                            placeholder="Enter LaTeX code or use templates and symbols..."
                            className="h-32 w-full resize-none rounded-md border border-gray-300 px-3 py-2 font-mono text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Preview */}
                    <div className="flex-1 p-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Live Preview
                        </label>
                        <div className="h-full w-full overflow-auto rounded-md border border-gray-300 bg-white p-4">
                            {latexInput ? (
                                <div
                                    className="text-center"
                                    dangerouslySetInnerHTML={{
                                        __html: `<img src="https://latex.codecogs.com/svg.image?${encodeURIComponent(latexInput)}" alt="LaTeX Preview" style="max-width: 100%; height: auto;" />`,
                                    }}
                                />
                            ) : (
                                <div className="py-8 text-center text-gray-400">
                                    Preview will appear here as you type or
                                    select templates
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-between border-t border-gray-200 p-4">
                        <div className="flex space-x-2">
                            <button
                                onClick={() => setLatexInput('')}
                                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                            >
                                Clear
                            </button>
                        </div>
                        <div className="flex space-x-2">
                            <button
                                onClick={onClose}
                                className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => onInsert(latexInput)}
                                disabled={!latexInput.trim()}
                                className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                            >
                                Insert Equation
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EnhancedEquationEditor;
