/*
 * Enhanced Equation Editor Plugin for TinyMCE 6.3+
 *
 * Features:
 * - Template-based equation insertion
 * - Symbol palette with click-to-insert
 * - Subject-specific templates (Math, Physics, Chemistry)
 * - LaTeX help and examples
 * - Improved user interface
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import EnhancedEquationEditor from './EnhancedEquationEditor.jsx';

tinymce.PluginManager.add('enhanced-eqneditor', function (editor, url) {
    let reactContainer = null;
    let reactRoot = null;

    // Add custom icons
    editor.ui.registry.addIcon(
        'enhanced-equation',
        `
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 8h4l2-4 2 4h4M4 12h10M6 4v8M12 4v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M14 2c.5.5 1 1 1 2s-.5 1.5-1 2M16 1c.5.5 1.5 1.5 1.5 3s-1 2.5-1.5 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `,
    );

    // Show the enhanced equation editor dialog
    function showEnhancedEditor(initialValue = '') {
        // Create container for React component
        reactContainer = document.createElement('div');
        reactContainer.style.position = 'fixed';
        reactContainer.style.top = '0';
        reactContainer.style.left = '0';
        reactContainer.style.width = '100%';
        reactContainer.style.height = '100%';
        reactContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        reactContainer.style.zIndex = '10000';
        reactContainer.style.display = 'flex';
        reactContainer.style.alignItems = 'center';
        reactContainer.style.justifyContent = 'center';

        document.body.appendChild(reactContainer);

        // Create React root and render component
        reactRoot = createRoot(reactContainer);

        const handleInsert = (latex) => {
            if (latex.trim()) {
                // Generate the equation image HTML
                const equationHtml = `<img src="https://latex.codecogs.com/svg.image?${encodeURIComponent(latex)}" alt="${latex}" class="equation-image" data-latex="${latex}" style="vertical-align: middle; max-width: 100%; height: auto;" />`;

                // Insert into TinyMCE
                editor.execCommand('mceInsertContent', false, equationHtml);
            }
            closeDialog();
        };

        const closeDialog = () => {
            if (reactRoot) {
                reactRoot.unmount();
                reactRoot = null;
            }
            if (reactContainer && reactContainer.parentNode) {
                reactContainer.parentNode.removeChild(reactContainer);
                reactContainer = null;
            }
        };

        reactRoot.render(
            React.createElement(EnhancedEquationEditor, {
                onInsert: handleInsert,
                onClose: closeDialog,
                initialValue: initialValue,
            }),
        );
    }

    // Register the enhanced equation button
    editor.ui.registry.addButton('enhanced-eqneditor', {
        title: 'Enhanced Equation Editor',
        icon: 'enhanced-equation',
        tooltip: 'Insert/Edit Equation with Templates',
        onAction: () => {
            showEnhancedEditor();
        },
    });

    // Register menu item
    editor.ui.registry.addMenuItem('enhanced-eqneditor', {
        text: 'Enhanced Equation',
        icon: 'enhanced-equation',
        onAction: () => {
            showEnhancedEditor();
        },
    });

    // Handle double-click on existing equations for editing
    editor.on('dblclick', function (e) {
        if (e.target.classList.contains('equation-image')) {
            const latex = e.target.getAttribute('data-latex');
            if (latex) {
                showEnhancedEditor(latex);
            }
        }
    });

    // Add context menu for equations
    editor.ui.registry.addContextMenu('equation', {
        update: function (element) {
            if (
                element.classList &&
                element.classList.contains('equation-image')
            ) {
                return [
                    {
                        type: 'menuitem',
                        text: 'Edit Equation',
                        icon: 'enhanced-equation',
                        onAction: function () {
                            const latex = element.getAttribute('data-latex');
                            showEnhancedEditor(latex || '');
                        },
                    },
                    {
                        type: 'separator',
                    },
                    {
                        type: 'menuitem',
                        text: 'Remove Equation',
                        icon: 'remove',
                        onAction: function () {
                            element.remove();
                        },
                    },
                ];
            }
            return [];
        },
    });

    // Add keyboard shortcut
    editor.addShortcut('ctrl+shift+e', 'Open Enhanced Equation Editor', () => {
        showEnhancedEditor();
    });

    // Clean up on editor destruction
    editor.on('remove', function () {
        if (reactRoot) {
            reactRoot.unmount();
        }
        if (reactContainer && reactContainer.parentNode) {
            reactContainer.parentNode.removeChild(reactContainer);
        }
    });

    // Plugin metadata
    return {
        getMetadata: () => ({
            name: 'Enhanced Equation Editor',
            version: '1.0.0',
            url: 'https://your-domain.com/enhanced-equation-editor',
        }),
    };
});
