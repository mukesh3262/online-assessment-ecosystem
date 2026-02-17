/**
 * Equation Templates for Enhanced TinyMCE Editor
 * Provides pre-built LaTeX templates organized by subject
 */

export const EquationTemplates = {
    // Basic Math Templates
    basic: {
        label: 'Basic Math',
        icon: '🔢',
        templates: [
            {
                name: 'Fraction',
                latex: '\\frac{a}{b}',
                description: 'Simple fraction',
            },
            {
                name: 'Square Root',
                latex: '\\sqrt{x}',
                description: 'Square root',
            },
            { name: 'Power', latex: 'x^{n}', description: 'Exponent/Power' },
            {
                name: 'Subscript',
                latex: 'x_{n}',
                description: 'Subscript notation',
            },
            {
                name: 'Mixed',
                latex: 'x_{n}^{m}',
                description: 'Subscript and superscript',
            },
            {
                name: 'nth Root',
                latex: '\\sqrt[n]{x}',
                description: 'nth root',
            },
        ],
    },

    // Algebra Templates
    algebra: {
        label: 'Algebra',
        icon: '📐',
        templates: [
            {
                name: 'Quadratic Formula',
                latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
                description: 'Quadratic equation solution',
            },
            {
                name: 'Linear Equation',
                latex: 'y = mx + b',
                description: 'Linear function',
            },
            {
                name: 'System of Equations',
                latex: '\\begin{cases} ax + by = c \\\\ dx + ey = f \\end{cases}',
                description: '2x2 system',
            },
            {
                name: 'Polynomial',
                latex: 'a_n x^n + a_{n-1} x^{n-1} + \\cdots + a_1 x + a_0',
                description: 'General polynomial',
            },
            {
                name: 'Absolute Value',
                latex: '|x|',
                description: 'Absolute value',
            },
            {
                name: 'Inequality',
                latex: 'a < x < b',
                description: 'Inequality notation',
            },
        ],
    },

    // Calculus Templates
    calculus: {
        label: 'Calculus',
        icon: '∫',
        templates: [
            {
                name: 'Derivative',
                latex: '\\frac{d}{dx} f(x)',
                description: 'Derivative notation',
            },
            {
                name: 'Partial Derivative',
                latex: '\\frac{\\partial f}{\\partial x}',
                description: 'Partial derivative',
            },
            {
                name: 'Integral',
                latex: '\\int f(x) \\, dx',
                description: 'Indefinite integral',
            },
            {
                name: 'Definite Integral',
                latex: '\\int_{a}^{b} f(x) \\, dx',
                description: 'Definite integral',
            },
            {
                name: 'Limit',
                latex: '\\lim_{x \\to a} f(x)',
                description: 'Limit notation',
            },
            {
                name: 'Sum',
                latex: '\\sum_{i=1}^{n} a_i',
                description: 'Summation',
            },
            {
                name: 'Product',
                latex: '\\prod_{i=1}^{n} a_i',
                description: 'Product notation',
            },
        ],
    },

    // Physics Templates
    physics: {
        label: 'Physics',
        icon: '⚡',
        templates: [
            {
                name: 'Force Equation',
                latex: 'F = ma',
                description: "Newton's second law",
            },
            {
                name: 'Energy',
                latex: 'E = mc^2',
                description: 'Mass-energy equivalence',
            },
            {
                name: 'Kinetic Energy',
                latex: 'KE = \\frac{1}{2}mv^2',
                description: 'Kinetic energy',
            },
            {
                name: "Ohm's Law",
                latex: 'V = IR',
                description: 'Electrical resistance',
            },
            {
                name: 'Wave Equation',
                latex: 'v = f\\lambda',
                description: 'Wave speed formula',
            },
            {
                name: 'Ideal Gas Law',
                latex: 'PV = nRT',
                description: 'Gas law equation',
            },
            {
                name: 'Electric Field',
                latex: 'E = \\frac{F}{q}',
                description: 'Electric field strength',
            },
        ],
    },

    // Chemistry Templates
    chemistry: {
        label: 'Chemistry',
        icon: '🧪',
        templates: [
            {
                name: 'Chemical Reaction',
                latex: 'A + B \\rightarrow C + D',
                description: 'Basic reaction',
            },
            {
                name: 'Equilibrium',
                latex: 'A + B \\rightleftharpoons C + D',
                description: 'Chemical equilibrium',
            },
            {
                name: 'Molecular Formula',
                latex: 'H_2O',
                description: 'Water molecule',
            },
            {
                name: 'Ion Charge',
                latex: 'Ca^{2+}',
                description: 'Ionic charge notation',
            },
            {
                name: 'Hydrate',
                latex: 'CuSO_4 \\cdot 5H_2O',
                description: 'Hydrated compound',
            },
            {
                name: 'Organic Structure',
                latex: 'CH_3CH_2OH',
                description: 'Ethanol structure',
            },
            {
                name: 'Reaction Conditions',
                latex: 'A \\xrightarrow{\\text{heat}} B',
                description: 'Reaction with conditions',
            },
        ],
    },

    // Statistics Templates
    statistics: {
        label: 'Statistics',
        icon: '📊',
        templates: [
            {
                name: 'Mean',
                latex: '\\bar{x} = \\frac{\\sum x_i}{n}',
                description: 'Sample mean',
            },
            {
                name: 'Standard Deviation',
                latex: 's = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{n-1}}',
                description: 'Sample standard deviation',
            },
            {
                name: 'Normal Distribution',
                latex: 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}',
                description: 'Normal distribution PDF',
            },
            {
                name: 'Probability',
                latex: 'P(A|B) = \\frac{P(A \\cap B)}{P(B)}',
                description: 'Conditional probability',
            },
            {
                name: 'Z-Score',
                latex: 'z = \\frac{x - \\mu}{\\sigma}',
                description: 'Standard score',
            },
            {
                name: 'Confidence Interval',
                latex: '\\bar{x} \\pm z_{\\alpha/2} \\cdot \\frac{s}{\\sqrt{n}}',
                description: 'CI for mean',
            },
        ],
    },
};

// Common symbols organized by category
export const SymbolPalette = {
    // Greek letters
    greek: {
        label: 'Greek Letters',
        symbols: [
            { symbol: 'α', latex: '\\alpha', name: 'Alpha' },
            { symbol: 'β', latex: '\\beta', name: 'Beta' },
            { symbol: 'γ', latex: '\\gamma', name: 'Gamma' },
            { symbol: 'δ', latex: '\\delta', name: 'Delta' },
            { symbol: 'ε', latex: '\\epsilon', name: 'Epsilon' },
            { symbol: 'θ', latex: '\\theta', name: 'Theta' },
            { symbol: 'λ', latex: '\\lambda', name: 'Lambda' },
            { symbol: 'μ', latex: '\\mu', name: 'Mu' },
            { symbol: 'π', latex: '\\pi', name: 'Pi' },
            { symbol: 'σ', latex: '\\sigma', name: 'Sigma' },
            { symbol: 'τ', latex: '\\tau', name: 'Tau' },
            { symbol: 'φ', latex: '\\phi', name: 'Phi' },
            { symbol: 'ω', latex: '\\omega', name: 'Omega' },
        ],
    },

    // Mathematical operators
    operators: {
        label: 'Operators',
        symbols: [
            { symbol: '±', latex: '\\pm', name: 'Plus/minus' },
            { symbol: '∓', latex: '\\mp', name: 'Minus/plus' },
            { symbol: '×', latex: '\\times', name: 'Times' },
            { symbol: '÷', latex: '\\div', name: 'Division' },
            { symbol: '≠', latex: '\\neq', name: 'Not equal' },
            { symbol: '≤', latex: '\\leq', name: 'Less than or equal' },
            { symbol: '≥', latex: '\\geq', name: 'Greater than or equal' },
            { symbol: '≈', latex: '\\approx', name: 'Approximately equal' },
            { symbol: '∞', latex: '\\infty', name: 'Infinity' },
            { symbol: '∑', latex: '\\sum', name: 'Sum' },
            { symbol: '∏', latex: '\\prod', name: 'Product' },
            { symbol: '∫', latex: '\\int', name: 'Integral' },
            { symbol: '∂', latex: '\\partial', name: 'Partial derivative' },
        ],
    },

    // Arrows and relations
    arrows: {
        label: 'Arrows & Relations',
        symbols: [
            { symbol: '→', latex: '\\rightarrow', name: 'Right arrow' },
            { symbol: '←', latex: '\\leftarrow', name: 'Left arrow' },
            { symbol: '↔', latex: '\\leftrightarrow', name: 'Double arrow' },
            { symbol: '⇒', latex: '\\Rightarrow', name: 'Implies' },
            { symbol: '⇔', latex: '\\Leftrightarrow', name: 'If and only if' },
            { symbol: '⊂', latex: '\\subset', name: 'Subset' },
            { symbol: '⊆', latex: '\\subseteq', name: 'Subset or equal' },
            { symbol: '∈', latex: '\\in', name: 'Element of' },
            { symbol: '∉', latex: '\\notin', name: 'Not element of' },
            { symbol: '∪', latex: '\\cup', name: 'Union' },
            { symbol: '∩', latex: '\\cap', name: 'Intersection' },
        ],
    },
};

// Subject-specific quick access
export const QuickAccess = {
    mathematics: ['basic', 'algebra', 'calculus', 'statistics'],
    physics: ['basic', 'physics', 'calculus'],
    chemistry: ['basic', 'chemistry'],
    biology: ['basic', 'statistics'],
    engineering: ['basic', 'physics', 'calculus'],
};

// LaTeX help and examples
export const LatexHelp = {
    basics: {
        title: 'LaTeX Basics',
        examples: [
            {
                description: 'Fractions',
                latex: '\\frac{numerator}{denominator}',
                example: '\\frac{1}{2}',
            },
            {
                description: 'Superscript',
                latex: 'base^{exponent}',
                example: 'x^{2}',
            },
            {
                description: 'Subscript',
                latex: 'base_{subscript}',
                example: 'H_{2}O',
            },
            {
                description: 'Square root',
                latex: '\\sqrt{expression}',
                example: '\\sqrt{16}',
            },
            {
                description: 'nth root',
                latex: '\\sqrt[n]{expression}',
                example: '\\sqrt[3]{8}',
            },
        ],
    },
    advanced: {
        title: 'Advanced LaTeX',
        examples: [
            {
                description: 'Matrices',
                latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
                example: '2×2 matrix',
            },
            {
                description: 'Integrals',
                latex: '\\int_{a}^{b} f(x) dx',
                example: 'Definite integral',
            },
            {
                description: 'Limits',
                latex: '\\lim_{x \\to a} f(x)',
                example: 'Limit notation',
            },
            {
                description: 'Systems',
                latex: '\\begin{cases} equation1 \\\\ equation2 \\end{cases}',
                example: 'System of equations',
            },
        ],
    },
};
