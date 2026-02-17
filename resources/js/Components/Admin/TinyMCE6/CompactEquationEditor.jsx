import { useRef, useState } from 'react';

const CompactEquationEditor = ({
    onInsert,
    onClose,
    initialValue = '',
    subject = 'mathematics',
}) => {
    const [latexInput, setLatexInput] = useState(initialValue);
    const [activeTab, setActiveTab] = useState(subject);
    const textareaRef = useRef(null);

    // Compact templates - only the most essential ones
    const compactTemplates = {
        mathematics: [
            { name: 'Fraction', latex: '\\frac{a}{b}', icon: 'a/b' },
            { name: 'Square Root', latex: '\\sqrt{x}', icon: '√' },
            { name: 'Power', latex: 'x^{n}', icon: 'x²' },
            { name: 'Subscript', latex: 'x_{n}', icon: 'x₁' },
            { name: 'Integral', latex: '\\int f(x) dx', icon: '∫' },
            { name: 'Sum', latex: '\\sum_{i=1}^{n} a_i', icon: '∑' },
        ],
        physics: [
            { name: 'Force', latex: 'F = ma', icon: 'F=ma' },
            { name: 'Energy', latex: 'E = mc^2', icon: 'E=mc²' },
            { name: 'Power', latex: 'x^{n}', icon: 'x²' },
            { name: 'Subscript', latex: 'x_{n}', icon: 'x₁' },
            { name: 'Greek Alpha', latex: '\\alpha', icon: 'α' },
            { name: 'Greek Lambda', latex: '\\lambda', icon: 'λ' },
        ],
        chemistry: [
            { name: 'Reaction', latex: 'A + B \\rightarrow C', icon: 'A→C' },
            {
                name: 'Equilibrium',
                latex: 'A \\rightleftharpoons B',
                icon: 'A⇌B',
            },
            { name: 'Subscript', latex: 'H_{2}O', icon: 'H₂O' },
            { name: 'Superscript', latex: 'Ca^{2+}', icon: 'Ca²⁺' },
            { name: 'Delta', latex: '\\Delta H', icon: 'ΔH' },
            { name: 'Arrow Right', latex: '\\rightarrow', icon: '→' },
        ],
    };

    // Essential symbols only
    const quickSymbols = [
        { symbol: 'α', latex: '\\alpha' },
        { symbol: 'β', latex: '\\beta' },
        { symbol: 'π', latex: '\\pi' },
        { symbol: 'σ', latex: '\\sigma' },
        { symbol: '±', latex: '\\pm' },
        { symbol: '≤', latex: '\\leq' },
        { symbol: '≥', latex: '\\geq' },
        { symbol: '≠', latex: '\\neq' },
        { symbol: '∞', latex: '\\infty' },
        { symbol: '∑', latex: '\\sum' },
        { symbol: '∏', latex: '\\prod' },
        { symbol: '∫', latex: '\\int' },
    ];

    const insertAtCursor = (text) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const before = latexInput.substring(0, start);
        const after = latexInput.substring(end);

        const newText = before + text + after;
        setLatexInput(newText);

        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(
                start + text.length,
                start + text.length,
            );
        }, 0);
    };

    const currentTemplates =
        compactTemplates[activeTab] || compactTemplates.mathematics;

    return (
        <div className="compact-equation-editor w-full max-w-2xl rounded-lg border bg-white shadow-xl">
            {/* Compact Header */}
            <div className="rounded-t-lg border-b bg-gray-50 px-4 py-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-800">
                        Quick Equation Builder
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-lg text-gray-400 hover:text-gray-600"
                    >
                        ×
                    </button>
                </div>

                {/* Compact Subject Tabs */}
                <div className="mt-2 flex space-x-1">
                    {Object.keys(compactTemplates).map((subject) => (
                        <button
                            key={subject}
                            onClick={() => setActiveTab(subject)}
                            className={`rounded px-2 py-1 text-xs capitalize transition-colors ${
                                activeTab === subject
                                    ? 'bg-blue-100 font-medium text-blue-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                            }`}
                        >
                            {subject}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-4">
                {/* Template Grid - More Compact */}
                <div className="mb-4">
                    <div className="mb-2 text-xs font-medium text-gray-700">
                        Templates
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {currentTemplates.map((template, index) => (
                            <button
                                key={index}
                                onClick={() => insertAtCursor(template.latex)}
                                className="rounded border border-gray-200 p-2 text-center text-xs transition-colors hover:border-blue-300 hover:bg-blue-50"
                                title={`Insert ${template.name}: ${template.latex}`}
                            >
                                <div className="mb-1 font-mono text-sm">
                                    {template.icon}
                                </div>
                                <div className="text-gray-600">
                                    {template.name}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Quick Symbols - Single Row */}
                <div className="mb-4">
                    <div className="mb-2 text-xs font-medium text-gray-700">
                        Quick Symbols
                    </div>
                    <div className="flex flex-wrap gap-1">
                        {quickSymbols.map((symbol, index) => (
                            <button
                                key={index}
                                onClick={() => insertAtCursor(symbol.latex)}
                                className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 text-sm transition-colors hover:border-blue-300 hover:bg-blue-50"
                                title={`Insert ${symbol.symbol}`}
                            >
                                {symbol.symbol}
                            </button>
                        ))}
                    </div>
                </div>

                {/* LaTeX Input - Compact */}
                <div className="mb-3">
                    <div className="mb-1 text-xs font-medium text-gray-700">
                        LaTeX Code
                    </div>
                    <textarea
                        ref={textareaRef}
                        value={latexInput}
                        onChange={(e) => setLatexInput(e.target.value)}
                        placeholder="Enter LaTeX or use templates above..."
                        className="h-16 w-full resize-none rounded border border-gray-300 px-2 py-1 font-mono text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                </div>

                {/* Preview - Compact */}
                <div className="mb-3">
                    <div className="mb-1 text-xs font-medium text-gray-700">
                        Preview
                    </div>
                    <div className="flex h-16 items-center justify-center overflow-auto rounded border border-gray-300 bg-gray-50 p-2">
                        {latexInput ? (
                            <img
                                src={`https://latex.codecogs.com/svg.image?${encodeURIComponent(latexInput)}`}
                                alt="LaTeX Preview"
                                className="max-h-12 max-w-full"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display =
                                        'block';
                                }}
                            />
                        ) : (
                            <span className="text-xs text-gray-400">
                                Preview appears here
                            </span>
                        )}
                        <span
                            style={{ display: 'none' }}
                            className="text-xs text-red-500"
                        >
                            Invalid LaTeX
                        </span>
                    </div>
                </div>

                {/* Actions - Compact */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => setLatexInput('')}
                        className="text-xs text-gray-500 hover:text-gray-700"
                    >
                        Clear
                    </button>
                    <div className="flex space-x-2">
                        <button
                            onClick={onClose}
                            className="rounded border border-gray-300 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => onInsert(latexInput)}
                            disabled={!latexInput.trim()}
                            className="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                        >
                            Insert
                        </button>
                    </div>
                </div>
            </div>

            {/* Helper Text */}
            <div className="px-4 pb-2 text-xs text-gray-500">
                💡 Click templates or symbols to build equations quickly
            </div>
        </div>
    );
};

export default CompactEquationEditor;
