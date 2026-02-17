import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

// LaTeX command database with descriptions and examples
const latexCommands = {
    mathematics: [
        {
            command: '\\frac',
            usage: '\\frac{numerator}{denominator}',
            description: 'Fraction',
            example: '\\frac{1}{2}',
        },
        {
            command: '\\sqrt',
            usage: '\\sqrt{x}',
            description: 'Square root',
            example: '\\sqrt{16}',
        },
        {
            command: '\\sum',
            usage: '\\sum_{i=1}^{n}',
            description: 'Summation',
            example: '\\sum_{i=1}^{n} i^2',
        },
        {
            command: '\\int',
            usage: '\\int_{a}^{b}',
            description: 'Integral',
            example: '\\int_{0}^{1} x dx',
        },
        {
            command: '\\lim',
            usage: '\\lim_{x \\to a}',
            description: 'Limit',
            example: '\\lim_{x \\to 0} \\frac{\\sin x}{x}',
        },
        {
            command: '\\prod',
            usage: '\\prod_{i=1}^{n}',
            description: 'Product',
            example: '\\prod_{i=1}^{n} i',
        },
        {
            command: '\\partial',
            usage: '\\partial',
            description: 'Partial derivative',
            example: '\\frac{\\partial f}{\\partial x}',
        },
        {
            command: '\\infty',
            usage: '\\infty',
            description: 'Infinity',
            example: '\\lim_{n \\to \\infty}',
        },
        {
            command: '\\alpha',
            usage: '\\alpha',
            description: 'Greek alpha',
            example: '\\alpha',
        },
        {
            command: '\\beta',
            usage: '\\beta',
            description: 'Greek beta',
            example: '\\beta',
        },
        {
            command: '\\gamma',
            usage: '\\gamma',
            description: 'Greek gamma',
            example: '\\gamma',
        },
        {
            command: '\\delta',
            usage: '\\delta',
            description: 'Greek delta',
            example: '\\delta',
        },
        {
            command: '\\theta',
            usage: '\\theta',
            description: 'Greek theta',
            example: '\\theta',
        },
        {
            command: '\\lambda',
            usage: '\\lambda',
            description: 'Greek lambda',
            example: '\\lambda',
        },
        {
            command: '\\pi',
            usage: '\\pi',
            description: 'Greek pi',
            example: '\\pi',
        },
        {
            command: '\\sigma',
            usage: '\\sigma',
            description: 'Greek sigma',
            example: '\\sigma',
        },
        {
            command: '\\omega',
            usage: '\\omega',
            description: 'Greek omega',
            example: '\\omega',
        },
        {
            command: '\\leq',
            usage: '\\leq',
            description: 'Less than or equal',
            example: 'x \\leq y',
        },
        {
            command: '\\geq',
            usage: '\\geq',
            description: 'Greater than or equal',
            example: 'x \\geq y',
        },
        {
            command: '\\neq',
            usage: '\\neq',
            description: 'Not equal',
            example: 'x \\neq y',
        },
        {
            command: '\\approx',
            usage: '\\approx',
            description: 'Approximately',
            example: 'x \\approx y',
        },
        {
            command: '\\pm',
            usage: '\\pm',
            description: 'Plus minus',
            example: 'x \\pm y',
        },
        {
            command: '\\times',
            usage: '\\times',
            description: 'Times',
            example: 'a \\times b',
        },
        {
            command: '\\div',
            usage: '\\div',
            description: 'Division',
            example: 'a \\div b',
        },
        {
            command: '\\cdot',
            usage: '\\cdot',
            description: 'Dot product',
            example: 'a \\cdot b',
        },
        {
            command: '\\sin',
            usage: '\\sin',
            description: 'Sine',
            example: '\\sin(x)',
        },
        {
            command: '\\cos',
            usage: '\\cos',
            description: 'Cosine',
            example: '\\cos(x)',
        },
        {
            command: '\\tan',
            usage: '\\tan',
            description: 'Tangent',
            example: '\\tan(x)',
        },
        {
            command: '\\log',
            usage: '\\log',
            description: 'Logarithm',
            example: '\\log(x)',
        },
        {
            command: '\\ln',
            usage: '\\ln',
            description: 'Natural log',
            example: '\\ln(x)',
        },
        {
            command: '\\exp',
            usage: '\\exp',
            description: 'Exponential',
            example: '\\exp(x)',
        },
        {
            command: '\\binom',
            usage: '\\binom{n}{k}',
            description: 'Binomial coefficient',
            example: '\\binom{n}{k}',
        },
        {
            command: '\\matrix',
            usage: '\\begin{matrix}...\\end{matrix}',
            description: 'Matrix',
            example: '\\begin{matrix} a & b \\\\ c & d \\end{matrix}',
        },
        {
            command: '\\pmatrix',
            usage: '\\begin{pmatrix}...\\end{pmatrix}',
            description: 'Parenthesis matrix',
            example: '\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}',
        },
        {
            command: '\\vec',
            usage: '\\vec{v}',
            description: 'Vector',
            example: '\\vec{v}',
        },
        {
            command: '\\nabla',
            usage: '\\nabla',
            description: 'Nabla/Del operator',
            example: '\\nabla f',
        },
    ],
    physics: [
        {
            command: '\\vec',
            usage: '\\vec{F}',
            description: 'Vector notation',
            example: '\\vec{F} = m\\vec{a}',
        },
        {
            command: '\\dot',
            usage: '\\dot{x}',
            description: 'Time derivative',
            example: '\\dot{x}',
        },
        {
            command: '\\ddot',
            usage: '\\ddot{x}',
            description: 'Second time derivative',
            example: '\\ddot{x}',
        },
        {
            command: '\\hat',
            usage: '\\hat{n}',
            description: 'Unit vector',
            example: '\\hat{n}',
        },
        {
            command: '\\hbar',
            usage: '\\hbar',
            description: 'Reduced Planck constant',
            example: '\\hbar',
        },
        {
            command: '\\Delta',
            usage: '\\Delta',
            description: 'Delta/Change',
            example: '\\Delta x',
        },
        {
            command: '\\nabla',
            usage: '\\nabla',
            description: 'Gradient',
            example: '\\nabla \\phi',
        },
        {
            command: '\\times',
            usage: '\\times',
            description: 'Cross product',
            example: '\\vec{A} \\times \\vec{B}',
        },
        {
            command: '\\cdot',
            usage: '\\cdot',
            description: 'Dot product',
            example: '\\vec{A} \\cdot \\vec{B}',
        },
        {
            command: '\\mu',
            usage: '\\mu',
            description: 'Greek mu',
            example: '\\mu',
        },
        {
            command: '\\nu',
            usage: '\\nu',
            description: 'Greek nu',
            example: '\\nu',
        },
        {
            command: '\\rho',
            usage: '\\rho',
            description: 'Density',
            example: '\\rho',
        },
        {
            command: '\\phi',
            usage: '\\phi',
            description: 'Greek phi',
            example: '\\phi',
        },
        {
            command: '\\psi',
            usage: '\\psi',
            description: 'Wave function',
            example: '\\psi',
        },
    ],
    chemistry: [
        {
            command: '\\rightarrow',
            usage: '\\rightarrow',
            description: 'Reaction arrow',
            example: 'A \\rightarrow B',
        },
        {
            command: '\\rightleftharpoons',
            usage: '\\rightleftharpoons',
            description: 'Equilibrium',
            example: 'A \\rightleftharpoons B',
        },
        {
            command: '\\uparrow',
            usage: '\\uparrow',
            description: 'Gas evolution',
            example: 'CO_2 \\uparrow',
        },
        {
            command: '\\downarrow',
            usage: '\\downarrow',
            description: 'Precipitate',
            example: 'AgCl \\downarrow',
        },
        {
            command: '\\Delta',
            usage: '\\Delta',
            description: 'Heat/Change',
            example: '\\Delta H',
        },
        {
            command: '\\circ',
            usage: '\\circ',
            description: 'Standard state',
            example: '\\Delta H^\\circ',
        },
        {
            command: '\\ce',
            usage: '\\ce{...}',
            description: 'Chemical formula',
            example: '\\ce{H2O}',
        },
    ],
};

const AutoCompletePanel = forwardRef(
    (
        {
            input,
            cursorPosition,
            onSelect,
            subject = 'mathematics',
            isMobile = false,
        },
        ref,
    ) => {
        const [suggestions, setSuggestions] = useState([]);
        const [selectedIndex, setSelectedIndex] = useState(0);
        const [currentCommand, setCurrentCommand] = useState('');

        useImperativeHandle(ref, () => ({
            selectCurrent: () => {
                if (suggestions[selectedIndex]) {
                    onSelect(suggestions[selectedIndex].usage);
                }
            },
            moveUp: () => {
                setSelectedIndex((prev) => Math.max(0, prev - 1));
            },
            moveDown: () => {
                setSelectedIndex((prev) =>
                    Math.min(suggestions.length - 1, prev + 1),
                );
            },
        }));

        useEffect(() => {
            // Extract the current command being typed
            const beforeCursor = input.substring(0, cursorPosition);
            const lastBackslash = beforeCursor.lastIndexOf('\\');

            if (lastBackslash !== -1) {
                const commandPart = beforeCursor.substring(lastBackslash);
                const spaceIndex = commandPart.indexOf(' ');

                if (spaceIndex === -1) {
                    // Still typing the command
                    setCurrentCommand(commandPart);

                    // Get relevant commands based on subject
                    const relevantCommands = [
                        ...(latexCommands[subject] || []),
                        ...latexCommands.mathematics, // Always include math commands
                    ];

                    // Filter and sort suggestions
                    const filtered = relevantCommands
                        .filter((cmd) => cmd.command.startsWith(commandPart))
                        .sort((a, b) => {
                            // Exact match first
                            if (a.command === commandPart) return -1;
                            if (b.command === commandPart) return 1;
                            // Then by length
                            return a.command.length - b.command.length;
                        })
                        .slice(0, 8); // Limit suggestions

                    setSuggestions(filtered);
                    setSelectedIndex(0);
                } else {
                    setSuggestions([]);
                }
            } else {
                setSuggestions([]);
            }
        }, [input, cursorPosition, subject]);

        // Keyboard navigation
        useEffect(() => {
            const handleKeyDown = (e) => {
                if (suggestions.length === 0) return;

                switch (e.key) {
                    case 'ArrowUp':
                        e.preventDefault();
                        setSelectedIndex((prev) => Math.max(0, prev - 1));
                        break;
                    case 'ArrowDown':
                        e.preventDefault();
                        setSelectedIndex((prev) =>
                            Math.min(suggestions.length - 1, prev + 1),
                        );
                        break;
                    case 'Enter':
                    case 'Tab':
                        e.preventDefault();
                        if (suggestions[selectedIndex]) {
                            // Replace the partial command with the full one
                            const completion = suggestions[
                                selectedIndex
                            ].usage.substring(currentCommand.length);
                            onSelect(completion);
                        }
                        break;
                }
            };

            document.addEventListener('keydown', handleKeyDown);
            return () => document.removeEventListener('keydown', handleKeyDown);
        }, [suggestions, selectedIndex, currentCommand, onSelect]);

        if (suggestions.length === 0) return null;

        const panelStyles = isMobile
            ? {
                  position: 'fixed',
                  bottom: '50%',
                  left: '10px',
                  right: '10px',
                  maxHeight: '200px',
                  zIndex: 1000,
              }
            : {
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  maxHeight: '300px',
                  minWidth: '350px',
                  zIndex: 1000,
              };

        return (
            <div
                style={panelStyles}
                className="mt-1 overflow-hidden rounded-lg border border-gray-300 bg-white shadow-lg"
            >
                <div className="max-h-64 overflow-y-auto">
                    {suggestions.map((suggestion, index) => (
                        <div
                            key={index}
                            onClick={() => {
                                const completion = suggestion.usage.substring(
                                    currentCommand.length,
                                );
                                onSelect(completion);
                            }}
                            className={`cursor-pointer px-4 py-3 transition-colors ${
                                index === selectedIndex
                                    ? 'border-l-4 border-blue-500 bg-blue-50'
                                    : 'hover:bg-gray-50'
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="font-mono text-sm text-blue-600">
                                        {suggestion.command}
                                    </div>
                                    <div className="mt-1 text-xs text-gray-600">
                                        {suggestion.description}
                                    </div>
                                </div>
                                <div className="ml-4 font-mono text-xs text-gray-500">
                                    {suggestion.example}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="border-t border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600">
                    <span className="font-medium">Tip:</span> Use ↑↓ to
                    navigate, Tab/Enter to select, Esc to close
                </div>
            </div>
        );
    },
);

AutoCompletePanel.displayName = 'AutoCompletePanel';

export default AutoCompletePanel;
