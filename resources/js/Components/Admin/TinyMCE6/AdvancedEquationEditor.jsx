import { useCallback, useEffect, useRef, useState } from 'react';
import LivePreview from './components/LivePreview';
import MobileDrawer from './components/MobileDrawer';

const AdvancedEquationEditor = ({
    onInsert,
    onClose,
    initialValue = '',
    subject = 'mathematics',
    isMobile = false,
}) => {
    const [latexInput, setLatexInput] = useState(initialValue);
    const [activeMode, setActiveMode] = useState('template'); // 'template' mode only
    const [showAutoComplete, setShowAutoComplete] = useState(false);
    const [cursorPosition, setCursorPosition] = useState(0);
    const [previewError, setPreviewError] = useState(false);
    const [recentlyUsed, setRecentlyUsed] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [viewMode, setViewMode] = useState('preview'); // 'preview' or 'latex'
    const textareaRef = useRef(null);

    // Detect mobile device
    useEffect(() => {
        const checkMobile = () => {
            const isMobileDevice =
                window.innerWidth <= 768 ||
                'ontouchstart' in window ||
                navigator.maxTouchPoints > 0;
            return isMobileDevice;
        };

        if (checkMobile() && !isMobile) {
            // Auto-switch to mobile mode
        }
    }, []);

    // Load recently used equations from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('recentEquations');
        if (saved) {
            setRecentlyUsed(JSON.parse(saved).slice(0, 5));
        }
    }, []);

    // Save to recently used
    const saveToRecent = (latex) => {
        const updated = [
            latex,
            ...recentlyUsed.filter((eq) => eq !== latex),
        ].slice(0, 5);
        setRecentlyUsed(updated);
        localStorage.setItem('recentEquations', JSON.stringify(updated));
    };

    // Enhanced insert with smart cursor positioning and auto-preview
    const insertAtCursor = useCallback(
        (text, placeholderPattern = null) => {
            const textarea = textareaRef.current;

            const start = textarea?.selectionStart || 0;
            const end = textarea?.selectionEnd || 0;
            const before = latexInput.substring(0, start);
            const after = latexInput.substring(end);

            let newText = before + text + after;
            let newCursorPos = start + text.length;

            // Smart cursor positioning for templates with placeholders
            if (placeholderPattern) {
                const placeholderMatch = text.match(placeholderPattern);
                if (placeholderMatch) {
                    newCursorPos = start + placeholderMatch.index;
                }
            }

            setLatexInput(newText);
            setCursorPosition(newCursorPos);

            // Auto-switch to preview mode when template is inserted
            setViewMode('preview');

            setTimeout(() => {
                if (textarea) {
                    textarea.focus();
                    textarea.setSelectionRange(newCursorPos, newCursorPos);
                }
            }, 0);
        },
        [latexInput],
    );

    // Handle auto-completion trigger
    const handleInputChange = (e) => {
        const value = e.target.value;
        const cursorPos = e.target.selectionStart;
        setLatexInput(value);
        setCursorPosition(cursorPos);

        // Trigger auto-complete on backslash
        if (value[cursorPos - 1] === '\\') {
            setShowAutoComplete(true);
        } else if (showAutoComplete) {
            // Keep showing if we're still typing a command
            const beforeCursor = value.substring(0, cursorPos);
            const lastBackslash = beforeCursor.lastIndexOf('\\');
            if (
                lastBackslash === -1 ||
                value.substring(lastBackslash, cursorPos).includes(' ')
            ) {
                setShowAutoComplete(false);
            }
        }
    };

    // Handle insert function
    const handleInsert = useCallback(() => {
        if (latexInput.trim()) {
            saveToRecent(latexInput);
            onInsert(latexInput);
        }
    }, [latexInput, onInsert, saveToRecent]);

    // Handle keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Ctrl+F to focus search
            if (e.ctrlKey && e.key === 'f') {
                e.preventDefault();
                document
                    .querySelector('input[placeholder*="Search formulas"]')
                    ?.focus();
                return;
            }

            // Escape to close popup
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                return;
            }

            // Ctrl+1, Ctrl+2, Ctrl+3, Ctrl+4 for category switching
            if (e.ctrlKey && ['1', '2', '3', '4'].includes(e.key)) {
                e.preventDefault();
                const categories = [
                    'all',
                    'mathematics',
                    'physics',
                    'chemistry',
                ];
                const categoryIndex = parseInt(e.key) - 1;
                if (categories[categoryIndex]) {
                    setSelectedCategory(categories[categoryIndex]);
                }
                return;
            }

            // Ctrl+P for preview toggle
            if (e.ctrlKey && e.key === 'p') {
                e.preventDefault();
                setViewMode(viewMode === 'preview' ? 'latex' : 'preview');
                return;
            }

            // Ctrl+Enter to insert
            if (e.ctrlKey && e.key === 'Enter' && latexInput.trim()) {
                e.preventDefault();
                handleInsert();
                return;
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [viewMode, latexInput, onClose, handleInsert]);

    // Advanced template library with complex formulas
    const getAdvancedTemplates = () => {
        const templates = {
            mathematics: [
                {
                    name: 'Taylor Series',
                    latex: 'f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x-a)^n',
                    description:
                        'Taylor series expansion of a function around point a',
                    category: 'calculus',
                    preview:
                        'https://latex.codecogs.com/svg.image?f(x)%20=%20%5Csum_%7Bn=0%7D%5E%7B%5Cinfty%7D%20%5Cfrac%7Bf%5E%7B(n)%7D(a)%7D%7Bn!%7D(x-a)%5En',
                },
                {
                    name: 'Fourier Transform',
                    latex: 'F(\\omega) = \\int_{-\\infty}^{\\infty} f(t) e^{-j\\omega t} dt',
                    description: 'Continuous Fourier transform',
                    category: 'analysis',
                    preview:
                        'https://latex.codecogs.com/svg.image?F(%5Comega)%20=%20%5Cint_%7B-%5Cinfty%7D%5E%7B%5Cinfty%7D%20f(t)%20e%5E%7B-j%5Comega%20t%7D%20dt',
                },
                {
                    name: 'Matrix Determinant',
                    latex: '\\det(A) = \\sum_{\\sigma \\in S_n} \\text{sgn}(\\sigma) \\prod_{i=1}^{n} a_{i,\\sigma(i)}',
                    description:
                        'Determinant of an n×n matrix using permutations',
                    category: 'algebra',
                    preview:
                        'https://latex.codecogs.com/svg.image?%5Cdet(A)%20=%20%5Csum_%7B%5Csigma%20%5Cin%20S_n%7D%20%5Ctext%7Bsgn%7D(%5Csigma)%20%5Cprod_%7Bi=1%7D%5E%7Bn%7D%20a_%7Bi,%5Csigma(i)%7D',
                },
                {
                    name: "Euler's Formula",
                    latex: 'e^{i\\theta} = \\cos\\theta + i\\sin\\theta',
                    description:
                        'Relationship between exponential and trigonometric functions',
                    category: 'complex',
                    preview:
                        'https://latex.codecogs.com/svg.image?e%5E%7Bi%5Ctheta%7D%20=%20%5Ccos%5Ctheta%20+%20i%5Csin%5Ctheta',
                },
                {
                    name: 'Riemann Zeta Function',
                    latex: '\\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s} = \\prod_{p} \\frac{1}{1-p^{-s}}',
                    description:
                        'Riemann zeta function with Euler product formula',
                    category: 'number-theory',
                    preview:
                        'https://latex.codecogs.com/svg.image?%5Czeta(s)%20=%20%5Csum_%7Bn=1%7D%5E%7B%5Cinfty%7D%20%5Cfrac%7B1%7D%7Bn%5Es%7D%20=%20%5Cprod_%7Bp%7D%20%5Cfrac%7B1%7D%7B1-p%5E%7B-s%7D%7D',
                },
                {
                    name: "Green's Theorem",
                    latex: '\\oint_C (P dx + Q dy) = \\iint_D \\left(\\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}\\right) dA',
                    description:
                        'Relates line integral around closed curve to double integral',
                    category: 'vector-calculus',
                    preview:
                        'https://latex.codecogs.com/svg.image?%5Coint_C%20(P%20dx%20+%20Q%20dy)%20=%20%5Ciint_D%20%5Cleft(%5Cfrac%7B%5Cpartial%20Q%7D%7B%5Cpartial%20x%7D%20-%20%5Cfrac%7B%5Cpartial%20P%7D%7B%5Cpartial%20y%7D%5Cright)%20dA',
                },
            ],
            physics: [
                {
                    name: 'Schrödinger Equation',
                    latex: 'i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi',
                    description:
                        'Time-dependent Schrödinger equation in quantum mechanics',
                    category: 'quantum',
                    preview:
                        'https://latex.codecogs.com/svg.image?i%5Chbar%5Cfrac%7B%5Cpartial%5Cpsi%7D%7B%5Cpartial%20t%7D%20=%20%5Chat%7BH%7D%5Cpsi',
                },
                {
                    name: "Maxwell's Equations",
                    latex: '\\begin{align} \\nabla \\cdot \\vec{E} &= \\frac{\\rho}{\\epsilon_0} \\\\ \\nabla \\cdot \\vec{B} &= 0 \\\\ \\nabla \\times \\vec{E} &= -\\frac{\\partial \\vec{B}}{\\partial t} \\\\ \\nabla \\times \\vec{B} &= \\mu_0 \\vec{J} + \\mu_0 \\epsilon_0 \\frac{\\partial \\vec{E}}{\\partial t} \\end{align}',
                    description:
                        'Four fundamental equations describing electromagnetic fields',
                    category: 'electromagnetism',
                    preview:
                        'https://latex.codecogs.com/svg.image?%5Cnabla%20%5Ccdot%20%5Cvec%7BE%7D%20=%20%5Cfrac%7B%5Crho%7D%7B%5Cepsilon_0%7D',
                },
                {
                    name: 'Lorentz Transformation',
                    latex: "\\begin{pmatrix} t' \\\\ x' \\\\ y' \\\\ z' \\end{pmatrix} = \\begin{pmatrix} \\gamma & -\\gamma\\beta & 0 & 0 \\\\ -\\gamma\\beta & \\gamma & 0 & 0 \\\\ 0 & 0 & 1 & 0 \\\\ 0 & 0 & 0 & 1 \\end{pmatrix} \\begin{pmatrix} t \\\\ x \\\\ y \\\\ z \\end{pmatrix}",
                    description:
                        'Spacetime transformation in special relativity',
                    category: 'relativity',
                    preview:
                        'https://latex.codecogs.com/svg.image?t%27%20=%20%5Cgamma(t%20-%20%5Cbeta%20x)',
                },
                {
                    name: "Planck's Law",
                    latex: 'B(\\lambda, T) = \\frac{2hc^2}{\\lambda^5} \\frac{1}{e^{\\frac{hc}{\\lambda k_B T}} - 1}',
                    description:
                        'Spectral radiance of electromagnetic radiation from blackbody',
                    category: 'thermodynamics',
                    preview:
                        'https://latex.codecogs.com/svg.image?B(%5Clambda,%20T)%20=%20%5Cfrac%7B2hc%5E2%7D%7B%5Clambda%5E5%7D%20%5Cfrac%7B1%7D%7Be%5E%7B%5Cfrac%7Bhc%7D%7B%5Clambda%20k_B%20T%7D%7D%20-%201%7D',
                },
                {
                    name: 'Einstein Field Equation',
                    latex: 'G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}',
                    description:
                        "Einstein's field equation relating spacetime curvature to energy-momentum",
                    category: 'relativity',
                    preview:
                        'https://latex.codecogs.com/svg.image?G_%7B%5Cmu%5Cnu%7D%20+%20%5CLambda%20g_%7B%5Cmu%5Cnu%7D%20=%20%5Cfrac%7B8%5Cpi%20G%7D%7Bc%5E4%7D%20T_%7B%5Cmu%5Cnu%7D',
                },
                {
                    name: 'Navier-Stokes Equation',
                    latex: '\\rho\\left(\\frac{\\partial \\vec{v}}{\\partial t} + \\vec{v} \\cdot \\nabla \\vec{v}\\right) = -\\nabla p + \\mu \\nabla^2 \\vec{v} + \\rho \\vec{g}',
                    description:
                        'Equation describing motion of viscous fluid substances',
                    category: 'fluid-mechanics',
                    preview:
                        'https://latex.codecogs.com/svg.image?%5Crho%5Cleft(%5Cfrac%7B%5Cpartial%20%5Cvec%7Bv%7D%7D%7B%5Cpartial%20t%7D%20+%20%5Cvec%7Bv%7D%20%5Ccdot%20%5Cnabla%20%5Cvec%7Bv%7D%5Cright)%20=%20-%5Cnabla%20p%20+%20%5Cmu%20%5Cnabla%5E2%20%5Cvec%7Bv%7D%20+%20%5Crho%20%5Cvec%7Bg%7D',
                },
            ],
            chemistry: [
                {
                    name: 'Henderson-Hasselbalch',
                    latex: 'pH = pK_a + \\log\\frac{[A^-]}{[HA]}',
                    description:
                        'Relationship between pH and pKa in buffer solutions',
                    category: 'acid-base',
                    preview:
                        'https://latex.codecogs.com/svg.image?pH%20=%20pK_a%20+%20%5Clog%5Cfrac%7B%5BA%5E-%5D%7D%7B%5BHA%5D%7D',
                },
                {
                    name: 'Nernst Equation',
                    latex: 'E = E^\\circ - \\frac{RT}{nF}\\ln Q',
                    description:
                        'Electrode potential as function of ion concentrations',
                    category: 'electrochemistry',
                    preview:
                        'https://latex.codecogs.com/svg.image?E%20=%20E%5E%5Ccirc%20-%20%5Cfrac%7BRT%7D%7BnF%7D%5Cln%20Q',
                },
                {
                    name: 'Arrhenius Equation',
                    latex: 'k = A e^{-\\frac{E_a}{RT}}',
                    description:
                        'Temperature dependence of reaction rate constants',
                    category: 'kinetics',
                    preview:
                        'https://latex.codecogs.com/svg.image?k%20=%20A%20e%5E%7B-%5Cfrac%7BE_a%7D%7BRT%7D%7D',
                },
                {
                    name: 'Van der Waals Equation',
                    latex: '\\left(p + \\frac{a}{V^2}\\right)(V - b) = RT',
                    description:
                        'Real gas equation accounting for molecular size and interactions',
                    category: 'physical-chemistry',
                    preview:
                        'https://latex.codecogs.com/svg.image?%5Cleft(p%20+%20%5Cfrac%7Ba%7D%7BV%5E2%7D%5Cright)(V%20-%20b)%20=%20RT',
                },
                {
                    name: 'Michaelis-Menten',
                    latex: 'v_0 = \\frac{V_{max}[S]}{K_m + [S]}',
                    description:
                        'Enzyme kinetics relating reaction rate to substrate concentration',
                    category: 'biochemistry',
                    preview:
                        'https://latex.codecogs.com/svg.image?v_0%20=%20%5Cfrac%7BV_%7Bmax%7D%5BS%5D%7D%7BK_m%20+%20%5BS%5D%7D',
                },
                {
                    name: 'Beer-Lambert Law',
                    latex: 'A = \\epsilon l c',
                    description:
                        'Relationship between absorbance and concentration in spectroscopy',
                    category: 'analytical',
                    preview:
                        'https://latex.codecogs.com/svg.image?A%20=%20%5Cepsilon%20l%20c',
                },
            ],
        };

        let allTemplates = [];
        if (selectedCategory === 'all') {
            allTemplates = [
                ...templates.mathematics,
                ...templates.physics,
                ...templates.chemistry,
            ];
        } else if (templates[selectedCategory]) {
            allTemplates = templates[selectedCategory];
        }

        if (searchTerm) {
            return allTemplates.filter(
                (template) =>
                    template.name
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    template.description
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    template.category
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()),
            );
        }

        return allTemplates;
    };

    // Mobile touch-friendly interface
    if (isMobile || window.innerWidth <= 768) {
        return (
            <MobileDrawer
                isOpen={true}
                onClose={onClose}
                title="Equation Editor"
            >
                <div className="mobile-equation-editor p-4">
                    {/* Template Library for Mobile */}
                    <div className="template-library mb-6">
                        <h3 className="mb-3 flex items-center text-lg font-semibold text-gray-800">
                            <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-lg">
                                📚
                            </span>
                            Formula Templates
                        </h3>

                        {/* Category Filter */}
                        <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                            <button
                                onClick={() => setSelectedCategory('all')}
                                className={`flex-shrink-0 rounded-full px-3 py-1.5 text-sm transition-all ${
                                    selectedCategory === 'all'
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'border border-gray-300 bg-white text-gray-700'
                                }`}
                            >
                                All
                            </button>
                            <button
                                onClick={() =>
                                    setSelectedCategory('mathematics')
                                }
                                className={`flex-shrink-0 rounded-full px-3 py-1.5 text-sm transition-all ${
                                    selectedCategory === 'mathematics'
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'border border-gray-300 bg-white text-gray-700'
                                }`}
                            >
                                🔢 Math
                            </button>
                            <button
                                onClick={() => setSelectedCategory('physics')}
                                className={`flex-shrink-0 rounded-full px-3 py-1.5 text-sm transition-all ${
                                    selectedCategory === 'physics'
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'border border-gray-300 bg-white text-gray-700'
                                }`}
                            >
                                ⚡ Physics
                            </button>
                            <button
                                onClick={() => setSelectedCategory('chemistry')}
                                className={`flex-shrink-0 rounded-full px-3 py-1.5 text-sm transition-all ${
                                    selectedCategory === 'chemistry'
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'border border-gray-300 bg-white text-gray-700'
                                }`}
                            >
                                🧪 Chemistry
                            </button>
                        </div>

                        {/* Template Grid */}
                        <div className="grid max-h-48 grid-cols-1 gap-3 overflow-y-auto">
                            {getAdvancedTemplates()
                                .slice(0, 6)
                                .map((template, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() =>
                                            insertAtCursor(template.latex)
                                        }
                                        className="rounded-xl border border-gray-200 bg-white p-3 text-left transition-all hover:border-blue-300 hover:shadow-md"
                                    >
                                        <div className="mb-1 text-sm font-medium text-gray-800">
                                            {template.name}
                                        </div>
                                        <div className="text-xs text-gray-600">
                                            {template.description}
                                        </div>
                                    </button>
                                ))}
                        </div>
                    </div>

                    {/* Mode Toggle for Mobile */}
                    <div className="mode-toggle mb-6">
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="flex items-center text-lg font-semibold text-gray-800">
                                <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-lg">
                                    {viewMode === 'preview' ? '👁️' : '✏️'}
                                </span>
                                {viewMode === 'preview'
                                    ? 'Live Preview'
                                    : 'LaTeX Editor'}
                            </h3>
                            <div className="flex rounded-lg bg-gray-100 p-1">
                                <button
                                    onClick={() => setViewMode('preview')}
                                    className={`rounded-md px-3 py-1.5 text-sm transition-all ${
                                        viewMode === 'preview'
                                            ? 'bg-white font-medium text-blue-600 shadow-sm'
                                            : 'text-gray-600'
                                    }`}
                                >
                                    👁️ Preview
                                </button>
                                <button
                                    onClick={() => setViewMode('latex')}
                                    className={`rounded-md px-3 py-1.5 text-sm transition-all ${
                                        viewMode === 'latex'
                                            ? 'bg-white font-medium text-blue-600 shadow-sm'
                                            : 'text-gray-600'
                                    }`}
                                >
                                    ✏️ LaTeX
                                </button>
                            </div>
                        </div>

                        {viewMode === 'latex' ? (
                            <div className="rounded-xl border-2 border-gray-200 bg-gray-50 p-4 transition-colors focus-within:border-blue-500">
                                <textarea
                                    ref={textareaRef}
                                    value={latexInput}
                                    onChange={handleInputChange}
                                    placeholder="Type LaTeX here or select from templates above..."
                                    className="h-32 w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 font-mono text-base shadow-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                                />
                                <div className="mt-3 flex justify-between text-xs text-gray-500">
                                    <span>
                                        💡 Select formulas from library above
                                    </span>
                                    <span>{latexInput.length} characters</span>
                                </div>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-xl border-2 border-gray-200 bg-white shadow-sm">
                                {latexInput ? (
                                    <LivePreview
                                        latex={latexInput}
                                        onError={setPreviewError}
                                        className="h-40"
                                        showGrid={false}
                                        allowZoom={true}
                                    />
                                ) : (
                                    <div className="flex h-40 items-center justify-center text-gray-400">
                                        <div className="text-center">
                                            <div className="mb-2 text-2xl">
                                                📐
                                            </div>
                                            <div className="text-sm">
                                                Select a formula to preview
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {latexInput && (
                                    <div className="flex items-center justify-between border-t bg-gray-50 px-4 py-2">
                                        <span className="text-xs text-gray-600">
                                            {latexInput.length} chars •{' '}
                                            {previewError
                                                ? '❌ Error'
                                                : '✅ Valid'}
                                        </span>
                                        <button
                                            onClick={() =>
                                                navigator.clipboard.writeText(
                                                    latexInput,
                                                )
                                            }
                                            className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-600 transition-colors hover:bg-blue-100 hover:text-blue-800"
                                        >
                                            📋 Copy
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="actions flex gap-3 border-t border-gray-200 pt-4">
                        <button
                            onClick={onClose}
                            className="flex-1 transform rounded-xl bg-gray-200 px-6 py-4 text-base font-semibold text-gray-700 transition-all duration-200 hover:bg-gray-300 active:scale-95"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleInsert}
                            disabled={!latexInput.trim() || previewError}
                            className="flex-2 transform rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-base font-semibold text-white shadow-lg transition-all duration-200 hover:shadow-xl active:scale-95 disabled:from-gray-300 disabled:to-gray-400 disabled:shadow-none"
                        >
                            🚀 Insert Equation
                        </button>
                    </div>
                </div>
            </MobileDrawer>
        );
    }

    // Desktop interface
    return (
        <div className="advanced-equation-editor h-[92vh] max-h-[900px] w-[95vw] max-w-[1400px] overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Compact Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">
                        Equation Editor
                    </h3>
                    <button
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-2xl font-bold text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                    >
                        ×
                    </button>
                </div>
            </div>

            <div className="flex h-[calc(92vh-100px)]">
                {/* Left Panel - Advanced Template Library */}
                <div className="w-2/5 overflow-y-auto border-r border-gray-200 bg-gray-50">
                    <div className="p-4">
                        {/* Search and Filter Section */}
                        <div className="mb-6">
                            <h4 className="mb-4 flex items-center text-base font-semibold text-gray-800">
                                <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                                    🔍
                                </span>
                                Advanced Formula Library
                            </h4>

                            {/* Search Bar */}
                            <div className="relative mb-4">
                                <input
                                    type="text"
                                    placeholder="Search formulas... (Ctrl+F)"
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2 pr-10 transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500"
                                />
                                <div className="absolute right-3 top-2.5 flex items-center gap-2">
                                    {searchTerm && (
                                        <button
                                            onClick={() => setSearchTerm('')}
                                            className="text-gray-400 transition-colors hover:text-gray-600"
                                        >
                                            ✕
                                        </button>
                                    )}
                                    <span className="text-gray-400">🔍</span>
                                </div>
                            </div>

                            {/* Category Filter */}
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => setSelectedCategory('all')}
                                    className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                                        selectedCategory === 'all'
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'border border-gray-300 bg-white text-gray-700 hover:border-blue-300'
                                    }`}
                                >
                                    All
                                </button>
                                <button
                                    onClick={() =>
                                        setSelectedCategory('mathematics')
                                    }
                                    className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                                        selectedCategory === 'mathematics'
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'border border-gray-300 bg-white text-gray-700 hover:border-blue-300'
                                    }`}
                                >
                                    🔢 Math
                                </button>
                                <button
                                    onClick={() =>
                                        setSelectedCategory('physics')
                                    }
                                    className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                                        selectedCategory === 'physics'
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'border border-gray-300 bg-white text-gray-700 hover:border-blue-300'
                                    }`}
                                >
                                    ⚡ Physics
                                </button>
                                <button
                                    onClick={() =>
                                        setSelectedCategory('chemistry')
                                    }
                                    className={`rounded-full px-3 py-1.5 text-sm transition-all ${
                                        selectedCategory === 'chemistry'
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'border border-gray-300 bg-white text-gray-700 hover:border-blue-300'
                                    }`}
                                >
                                    🧪 Chemistry
                                </button>
                            </div>
                        </div>

                        {/* Template List */}
                        <div className="space-y-3">
                            {getAdvancedTemplates().length === 0 ? (
                                <div className="py-12 text-center text-gray-500">
                                    <div className="mb-4 text-5xl">🔍</div>
                                    <div className="mb-2 text-lg font-medium">
                                        No formulas found
                                    </div>
                                    <p className="mb-4 text-sm">
                                        Try adjusting your search or filter
                                        criteria
                                    </p>
                                    <div className="flex justify-center gap-2">
                                        <button
                                            onClick={() => setSearchTerm('')}
                                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm text-blue-600 transition-colors hover:bg-blue-100"
                                        >
                                            Clear search
                                        </button>
                                        <button
                                            onClick={() =>
                                                setSelectedCategory('all')
                                            }
                                            className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-gray-200"
                                        >
                                            Show all
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                getAdvancedTemplates().map((template, idx) => (
                                    <div
                                        key={idx}
                                        className="group transform overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:scale-[1.02] hover:border-blue-300 hover:shadow-xl"
                                    >
                                        <button
                                            onClick={() =>
                                                insertAtCursor(template.latex)
                                            }
                                            className="w-full rounded-xl p-4 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                                        >
                                            <div className="mb-3 flex items-start justify-between">
                                                <div className="text-base font-semibold text-gray-800 transition-colors group-hover:text-blue-700">
                                                    {template.name}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-600 opacity-0 transition-opacity group-hover:opacity-100">
                                                        Insert
                                                    </span>
                                                    <div className="h-2 w-2 animate-pulse rounded-full bg-blue-400 opacity-0 transition-opacity group-hover:opacity-100"></div>
                                                </div>
                                            </div>

                                            <div className="mb-3 text-sm leading-relaxed text-gray-600">
                                                {template.description}
                                            </div>

                                            {/* Visual Preview */}
                                            {template.preview && (
                                                <div className="mb-3 flex justify-center rounded-lg border bg-gradient-to-br from-gray-50 to-gray-100 py-4 transition-all duration-300 group-hover:from-blue-50 group-hover:to-blue-100">
                                                    <img
                                                        src={template.preview}
                                                        alt={template.name}
                                                        className="max-h-12 object-contain transition-transform duration-300 group-hover:scale-110"
                                                        onError={(e) => {
                                                            e.target.style.display =
                                                                'none';
                                                        }}
                                                    />
                                                </div>
                                            )}

                                            <div className="rounded-lg border-l-4 border-blue-300 bg-gradient-to-r from-gray-50 to-gray-100 p-3 transition-colors group-hover:border-blue-500">
                                                <div className="overflow-hidden break-words font-mono text-xs text-gray-700">
                                                    {template.latex.length > 80
                                                        ? `${template.latex.substring(0, 80)}...`
                                                        : template.latex}
                                                </div>
                                            </div>

                                            <div className="mt-3 flex items-center justify-between">
                                                <span className="rounded-full bg-gradient-to-r from-gray-100 to-gray-200 px-3 py-1 text-xs text-gray-600 transition-all group-hover:from-blue-100 group-hover:to-blue-200 group-hover:text-blue-700">
                                                    {template.category}
                                                </span>
                                                <span className="flex items-center gap-1 text-xs text-gray-400 opacity-0 transition-opacity group-hover:opacity-100">
                                                    <span>Click to insert</span>
                                                    <span className="text-lg">
                                                        →
                                                    </span>
                                                </span>
                                            </div>
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Enhanced Results Summary */}
                        {getAdvancedTemplates().length > 0 && (
                            <div className="mt-6 rounded-lg bg-gray-100 p-3 text-center">
                                <div className="mb-1 text-sm font-medium text-gray-700">
                                    Found {getAdvancedTemplates().length}{' '}
                                    formula
                                    {getAdvancedTemplates().length === 1
                                        ? ''
                                        : 's'}
                                    {selectedCategory !== 'all' &&
                                        ` in ${selectedCategory}`}
                                    {searchTerm && ` matching "${searchTerm}"`}
                                </div>
                                <div className="text-xs text-gray-500">
                                    💡 Click any formula to insert • 👁️
                                    Auto-preview • ⌨️ Keyboard shortcuts
                                    available
                                </div>

                                {/* Keyboard Shortcuts Help */}
                                <details className="mt-2">
                                    <summary className="cursor-pointer text-xs text-blue-600 hover:text-blue-800">
                                        ⌨️ Keyboard shortcuts
                                    </summary>
                                    <div className="mt-2 space-y-1 rounded border bg-white p-2 text-xs">
                                        <div>
                                            <kbd className="rounded bg-gray-100 px-1">
                                                Ctrl+F
                                            </kbd>{' '}
                                            Focus search
                                        </div>
                                        <div>
                                            <kbd className="rounded bg-gray-100 px-1">
                                                Ctrl+1-4
                                            </kbd>{' '}
                                            Switch categories
                                        </div>
                                        <div>
                                            <kbd className="rounded bg-gray-100 px-1">
                                                Ctrl+P
                                            </kbd>{' '}
                                            Toggle preview/LaTeX
                                        </div>
                                        <div>
                                            <kbd className="rounded bg-gray-100 px-1">
                                                Ctrl+Enter
                                            </kbd>{' '}
                                            Insert equation
                                        </div>
                                        <div>
                                            <kbd className="rounded bg-gray-100 px-1">
                                                Escape
                                            </kbd>{' '}
                                            Close popup
                                        </div>
                                    </div>
                                </details>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Editor Area */}
                <div className="flex flex-1 flex-col">
                    {/* Header with Mode Toggle */}
                    <div className="border-b border-gray-200 bg-white p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <span className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                                    {viewMode === 'preview' ? '👁️' : '✏️'}
                                </span>
                                <h3 className="text-base font-semibold text-gray-800">
                                    {viewMode === 'preview'
                                        ? 'Live Preview'
                                        : 'LaTeX Editor'}
                                </h3>
                            </div>

                            <div className="flex items-center gap-3">
                                {/* Recently Used Indicator */}
                                {recentlyUsed.length > 0 && (
                                    <span className="rounded-full bg-purple-50 px-2 py-1 text-xs text-gray-500">
                                        {recentlyUsed.length} recent
                                    </span>
                                )}

                                {/* Mode Toggle */}
                                <div className="flex rounded-lg bg-gray-100 p-1">
                                    <button
                                        onClick={() => setViewMode('preview')}
                                        className={`rounded-md px-3 py-1.5 text-sm transition-all ${
                                            viewMode === 'preview'
                                                ? 'bg-white font-medium text-blue-600 shadow-sm'
                                                : 'text-gray-600 hover:text-gray-800'
                                        }`}
                                    >
                                        👁️ Preview
                                    </button>
                                    <button
                                        onClick={() => setViewMode('latex')}
                                        className={`rounded-md px-3 py-1.5 text-sm transition-all ${
                                            viewMode === 'latex'
                                                ? 'bg-white font-medium text-blue-600 shadow-sm'
                                                : 'text-gray-600 hover:text-gray-800'
                                        }`}
                                    >
                                        ✏️ LaTeX
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 bg-gradient-to-b from-gray-50 to-white p-6">
                        {viewMode === 'preview' ? (
                            /* Preview Mode */
                            <div className="flex h-full flex-col">
                                <div className="min-h-[400px] flex-1 rounded-xl border-2 border-gray-200 bg-white p-6">
                                    {latexInput ? (
                                        <LivePreview
                                            latex={latexInput}
                                            onError={setPreviewError}
                                            className="flex h-full w-full items-center justify-center"
                                            showGrid={false}
                                            allowZoom={true}
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-gray-400">
                                            <div className="text-center">
                                                <div className="mb-4 text-4xl">
                                                    📐
                                                </div>
                                                <div className="mb-2 text-lg font-medium">
                                                    No equation selected
                                                </div>
                                                <div className="text-sm">
                                                    Click a formula from the
                                                    library or switch to LaTeX
                                                    mode to start
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            /* LaTeX Mode */
                            <div className="flex h-full flex-col">
                                <div className="relative flex-1">
                                    <textarea
                                        ref={textareaRef}
                                        value={latexInput}
                                        onChange={handleInputChange}
                                        placeholder="Type LaTeX here or select from the formula library..."
                                        className="h-full min-h-[400px] w-full resize-none rounded-xl border-2 border-gray-300 bg-white px-4 py-4 font-mono text-base transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                        style={{ lineHeight: '1.6' }}
                                    />

                                    {/* Character counter */}
                                    <div className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-1 text-xs text-gray-400 shadow-sm">
                                        {latexInput.length} chars
                                    </div>
                                </div>

                                {/* LaTeX Actions */}
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="text-sm text-gray-600">
                                        💡 Select formulas from the library or
                                        type LaTeX directly
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setLatexInput('')}
                                            className="rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-100 hover:text-red-800"
                                        >
                                            🗑️ Clear
                                        </button>
                                        <button
                                            onClick={() =>
                                                setViewMode('preview')
                                            }
                                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm text-blue-600 transition-colors hover:bg-blue-100 hover:text-blue-800"
                                        >
                                            👁️ Preview
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Preview Actions */}
                    {latexInput && viewMode === 'preview' && (
                        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 p-6">
                            <div className="text-sm text-gray-600">
                                {latexInput.length} characters •{' '}
                                {previewError ? '❌ Error' : '✅ Valid'}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() =>
                                        navigator.clipboard.writeText(
                                            latexInput,
                                        )
                                    }
                                    className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm text-blue-600 transition-colors hover:bg-blue-100 hover:text-blue-800"
                                >
                                    📋 Copy LaTeX
                                </button>
                                <button
                                    onClick={() => setViewMode('latex')}
                                    className="rounded-lg bg-green-50 px-3 py-1.5 text-sm text-green-600 transition-colors hover:bg-green-100 hover:text-green-800"
                                >
                                    ✏️ Edit
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 p-6">
                        <div className="flex items-center space-x-4">
                            {/* Recently Used Quick Access */}
                            {recentlyUsed.length > 0 && (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-600">
                                        Recent:
                                    </span>
                                    {recentlyUsed.slice(0, 2).map((eq, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setLatexInput(eq)}
                                            className="max-w-20 truncate rounded-md bg-purple-50 px-2 py-1 text-xs text-purple-700 transition-colors hover:bg-purple-100"
                                            title={eq}
                                        >
                                            {eq.length > 15
                                                ? `${eq.substring(0, 15)}...`
                                                : eq}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="flex space-x-3">
                            <button
                                onClick={onClose}
                                className="flex items-center gap-2 rounded-xl border-2 border-gray-300 px-6 py-2 text-base text-gray-600 transition-all hover:bg-gray-100"
                                title="Press Escape to cancel"
                            >
                                Cancel
                                <span className="text-xs text-gray-400">
                                    Esc
                                </span>
                            </button>
                            <button
                                onClick={handleInsert}
                                disabled={!latexInput.trim() || previewError}
                                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-2 text-base font-medium text-white shadow-lg transition-all hover:from-blue-700 hover:to-blue-800 hover:shadow-xl disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-400"
                                title="Press Ctrl+Enter to insert"
                            >
                                🚀 Insert Equation
                                {!latexInput.trim() || previewError ? null : (
                                    <span className="text-xs text-blue-200">
                                        Ctrl+⏎
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdvancedEquationEditor;
