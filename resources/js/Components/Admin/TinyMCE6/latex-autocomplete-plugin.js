/**
 * TinyMCE LaTeX Autocomplete Plugin
 * Provides inline autocomplete suggestions for LaTeX commands
 */

// LaTeX command database (shared with AutoCompletePanel)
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
            command: '\\mu',
            usage: '\\mu',
            description: 'Mu (permeability, coefficient)',
            example: '\\mu_0',
        },
        {
            command: '\\epsilon',
            usage: '\\epsilon',
            description: 'Epsilon (permittivity)',
            example: '\\epsilon_0',
        },
        {
            command: '\\rho',
            usage: '\\rho',
            description: 'Density',
            example: '\\rho',
        },
    ],
    chemistry: [
        {
            command: '\\rightarrow',
            usage: '\\rightarrow',
            description: 'Reaction arrow',
            example: 'A + B \\rightarrow C',
        },
        {
            command: '\\leftarrow',
            usage: '\\leftarrow',
            description: 'Reverse reaction',
            example: 'A \\leftarrow B + C',
        },
        {
            command: '\\leftrightarrow',
            usage: '\\leftrightarrow',
            description: 'Equilibrium',
            example: 'A \\leftrightarrow B + C',
        },
        {
            command: '\\Delta',
            usage: '\\Delta',
            description: 'Heat/Change',
            example: '\\Delta H',
        },
        {
            command: '\\ce',
            usage: '\\ce{H2O}',
            description: 'Chemical formula',
            example: '\\ce{H2O}',
        },
        {
            command: '\\uparrow',
            usage: '\\uparrow',
            description: 'Gas evolution',
            example: 'H_2 \\uparrow',
        },
        {
            command: '\\downarrow',
            usage: '\\downarrow',
            description: 'Precipitation',
            example: 'AgCl \\downarrow',
        },
    ],
};

const LatexAutocompletePlugin = (editor) => {
    let autocompleteDropdown = null;
    let currentSuggestions = [];
    let selectedIndex = 0;
    let currentRange = null;
    let subject = 'mathematics'; // Default subject

    // Create autocomplete dropdown
    const createAutocompleteDropdown = () => {
        const dropdown = document.createElement('div');
        dropdown.className = 'latex-autocomplete-dropdown';
        dropdown.style.cssText = `
            position: absolute;
            background: white;
            border: 2px solid #e5e7eb;
            border-radius: 12px;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            z-index: 10000;
            max-height: 300px;
            min-width: 280px;
            overflow-y: auto;
            font-family: system-ui, -apple-system, sans-serif;
            display: none;
            backdrop-filter: blur(8px);
        `;

        // Add to editor container or body
        const editorContainer = editor.getContainer();
        if (editorContainer) {
            editorContainer.appendChild(dropdown);
        } else {
            document.body.appendChild(dropdown);
        }

        return dropdown;
    };

    // Update dropdown content
    const updateDropdownContent = (suggestions) => {
        if (!autocompleteDropdown) return;

        if (suggestions.length === 0) {
            autocompleteDropdown.style.display = 'none';
            return;
        }

        autocompleteDropdown.innerHTML = '';

        // Header
        const header = document.createElement('div');
        header.style.cssText = `
            padding: 12px 16px;
            border-bottom: 1px solid #f3f4f6;
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            border-radius: 10px 10px 0 0;
        `;
        header.innerHTML = `
            <div style="display: flex; items-center: center; font-size: 13px; font-weight: 600; color: #374151;">
                <span style="margin-right: 8px;">⚡</span>
                LaTeX Commands
                <span style="margin-left: auto; font-size: 11px; color: #6b7280; font-weight: normal;">
                    ${suggestions.length} suggestions
                </span>
            </div>
        `;
        autocompleteDropdown.appendChild(header);

        // Suggestions list
        suggestions.forEach((suggestion, index) => {
            const item = document.createElement('div');
            item.className = 'autocomplete-item';
            item.style.cssText = `
                padding: 12px 16px;
                cursor: pointer;
                border-bottom: 1px solid #f3f4f6;
                transition: all 0.15s ease;
                ${
                    index === selectedIndex
                        ? `
                    background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
                    border-left: 4px solid #3b82f6;
                `
                        : 'background: white;'
                }
            `;

            item.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
                    <code style="
                        font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; 
                        font-size: 14px; 
                        font-weight: 600; 
                        color: #1e40af;
                        background: rgba(59, 130, 246, 0.1);
                        padding: 2px 6px;
                        border-radius: 4px;
                    ">${suggestion.command}</code>
                    <span style="font-size: 11px; color: #6b7280; margin-left: 12px;">
                        ${suggestion.description}
                    </span>
                </div>
                <div style="font-size: 12px; color: #6b7280; margin-top: 4px;">
                    Example: <code style="
                        font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
                        background: #f3f4f6;
                        padding: 1px 4px;
                        border-radius: 3px;
                        font-size: 11px;
                    ">${suggestion.example}</code>
                </div>
            `;

            // Hover effects
            item.onmouseenter = () => {
                selectedIndex = index;
                updateDropdownContent(suggestions);
            };

            item.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                selectSuggestion(suggestion);
            };

            autocompleteDropdown.appendChild(item);
        });

        // Footer with keyboard hints
        const footer = document.createElement('div');
        footer.style.cssText = `
            padding: 8px 16px;
            background: #f9fafb;
            border-radius: 0 0 10px 10px;
            border-top: 1px solid #f3f4f6;
            font-size: 11px;
            color: #6b7280;
            text-align: center;
        `;
        footer.innerHTML = `
            <span style="margin-right: 12px;">↑↓ Navigate</span>
            <span style="margin-right: 12px;">⏎ Select</span>
            <span>⎋ Close</span>
        `;
        autocompleteDropdown.appendChild(footer);

        autocompleteDropdown.style.display = 'block';
    };

    // Position dropdown near cursor
    const positionDropdown = () => {
        if (!autocompleteDropdown || !currentRange) return;

        const rects = currentRange.getClientRects();
        if (rects.length === 0) return;

        const rect = rects[0];
        const editorRect = editor.getContainer().getBoundingClientRect();

        // Position dropdown below cursor
        autocompleteDropdown.style.left = `${rect.left - editorRect.left}px`;
        autocompleteDropdown.style.top = `${rect.bottom - editorRect.top + 5}px`;

        // Check if dropdown goes outside editor bounds and adjust
        const dropdownRect = autocompleteDropdown.getBoundingClientRect();
        const containerRect = editor.getContainer().getBoundingClientRect();

        if (dropdownRect.right > containerRect.right) {
            autocompleteDropdown.style.left = `${containerRect.right - editorRect.left - dropdownRect.width}px`;
        }

        if (dropdownRect.bottom > containerRect.bottom) {
            autocompleteDropdown.style.top = `${rect.top - editorRect.top - dropdownRect.height - 5}px`;
        }
    };

    // Get LaTeX suggestions based on current input
    const getSuggestions = (input, cursorPos) => {
        const beforeCursor = input.substring(0, cursorPos);
        const lastBackslash = beforeCursor.lastIndexOf('\\');

        if (lastBackslash === -1) return [];

        const commandPart = beforeCursor.substring(lastBackslash);
        const spaceIndex = commandPart.indexOf(' ');

        if (spaceIndex !== -1) return []; // Command already completed

        // Get relevant commands based on subject
        const relevantCommands = [
            ...(latexCommands[subject] || []),
            ...latexCommands.mathematics, // Always include math commands
        ];

        // Filter and sort suggestions
        return relevantCommands
            .filter((cmd) => cmd.command.startsWith(commandPart))
            .sort((a, b) => {
                // Exact match first
                if (a.command === commandPart) return -1;
                if (b.command === commandPart) return 1;
                // Then by length
                return a.command.length - b.command.length;
            })
            .slice(0, 8); // Limit suggestions
    };

    // Select a suggestion
    const selectSuggestion = (suggestion) => {
        if (!currentRange) return;

        // Find the LaTeX command to replace
        const textNode = currentRange.startContainer;
        const textContent = textNode.textContent;
        const cursorPos = currentRange.startOffset;

        const beforeCursor = textContent.substring(0, cursorPos);
        const lastBackslash = beforeCursor.lastIndexOf('\\');

        if (lastBackslash !== -1) {
            // Replace the partial command with the selected suggestion
            const beforeCommand = textContent.substring(0, lastBackslash);
            const afterCursor = textContent.substring(cursorPos);

            const newText = beforeCommand + suggestion.usage + afterCursor;
            textNode.textContent = newText;

            // Position cursor at the end of the inserted command
            const newCursorPos = lastBackslash + suggestion.usage.length;
            currentRange.setStart(textNode, newCursorPos);
            currentRange.setEnd(textNode, newCursorPos);
            editor.selection.setRng(currentRange);
        }

        hideAutocomplete();
        editor.fire('change');
    };

    // Hide autocomplete
    const hideAutocomplete = () => {
        if (autocompleteDropdown) {
            autocompleteDropdown.style.display = 'none';
        }
        currentSuggestions = [];
        selectedIndex = 0;
    };

    // Handle keyboard navigation
    const handleKeyDown = (e) => {
        if (
            autocompleteDropdown.style.display === 'none' ||
            currentSuggestions.length === 0
        ) {
            return;
        }

        switch (e.keyCode) {
            case 38: // ArrowUp
                e.preventDefault();
                selectedIndex = Math.max(0, selectedIndex - 1);
                updateDropdownContent(currentSuggestions);
                break;

            case 40: // ArrowDown
                e.preventDefault();
                selectedIndex = Math.min(
                    currentSuggestions.length - 1,
                    selectedIndex + 1,
                );
                updateDropdownContent(currentSuggestions);
                break;

            case 13: // Enter
                e.preventDefault();
                if (currentSuggestions[selectedIndex]) {
                    selectSuggestion(currentSuggestions[selectedIndex]);
                }
                break;

            case 27: // Escape
                e.preventDefault();
                hideAutocomplete();
                break;
        }
    };

    // Handle input changes
    const handleInput = (e) => {
        const range = editor.selection.getRng();
        const textNode = range.startContainer;

        if (textNode.nodeType !== Node.TEXT_NODE) {
            hideAutocomplete();
            return;
        }

        const textContent = textNode.textContent;
        const cursorPos = range.startOffset;

        currentRange = range;

        const suggestions = getSuggestions(textContent, cursorPos);

        if (suggestions.length > 0) {
            currentSuggestions = suggestions;
            selectedIndex = 0;
            updateDropdownContent(suggestions);
            positionDropdown();
        } else {
            hideAutocomplete();
        }
    };

    // Plugin initialization
    const init = () => {
        autocompleteDropdown = createAutocompleteDropdown();

        // Listen for input events
        editor.on('keyup', (e) => {
            // Don't trigger on navigation keys when dropdown is open
            const navigationKeys = [38, 40, 13, 27];
            if (
                autocompleteDropdown.style.display !== 'none' &&
                navigationKeys.includes(e.keyCode)
            ) {
                return;
            }
            handleInput(e);
        });

        editor.on('keydown', handleKeyDown);

        // Hide autocomplete when clicking elsewhere
        editor.on('click', hideAutocomplete);

        // Handle window scroll/resize
        window.addEventListener('scroll', positionDropdown);
        window.addEventListener('resize', hideAutocomplete);

        // Set subject based on editor options
        const editorSubject = editor.options.get('latex_subject');
        if (editorSubject) {
            subject = editorSubject;
        }

        // Expose API for changing subject
        editor.latexAutocomplete = {
            setSubject: (newSubject) => {
                subject = newSubject;
            },
            hide: hideAutocomplete,
        };
    };

    // Cleanup on editor remove
    const destroy = () => {
        if (autocompleteDropdown && autocompleteDropdown.parentNode) {
            autocompleteDropdown.parentNode.removeChild(autocompleteDropdown);
        }
        window.removeEventListener('scroll', positionDropdown);
        window.removeEventListener('resize', hideAutocomplete);
    };

    // Return plugin API
    return {
        init,
        destroy,
    };
};

// Register plugin
if (typeof tinymce !== 'undefined') {
    tinymce.PluginManager.add('latex-autocomplete', LatexAutocompletePlugin);
}

export default LatexAutocompletePlugin;
