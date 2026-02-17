import { Editor } from '@tinymce/tinymce-react';

// TinyMCE imports (load in correct order)
import tinymce from 'tinymce/tinymce';
import 'tinymce/models/dom/model';
import 'tinymce/themes/silver';
import 'tinymce/skins/ui/oxide/skin';
import 'tinymce/icons/default';

// Ensure tinymce is globally available for external plugins with multiple assignment methods
if (typeof window !== 'undefined') {
    window.tinymce = tinymce;
    globalThis.tinymce = tinymce;
}
console.log('AdvancedTinyMCE: global tinymce setup complete', {
    windowTinymce: !!window.tinymce,
    globalTinymce: !!globalThis.tinymce,
    directTinymce: !!tinymce
});

import 'tinymce/plugins/advlist';
import 'tinymce/plugins/anchor';
import 'tinymce/plugins/autolink';
import 'tinymce/plugins/autoresize';
import 'tinymce/plugins/autosave';
import 'tinymce/plugins/charmap';
import 'tinymce/plugins/code';
import 'tinymce/plugins/codesample';
import 'tinymce/plugins/directionality';
import 'tinymce/plugins/emoticons';
import 'tinymce/plugins/fullscreen';
import 'tinymce/plugins/help';
import 'tinymce/plugins/help/js/i18n/keynav/en';
import 'tinymce/plugins/image';
import 'tinymce/plugins/importcss';
import 'tinymce/plugins/insertdatetime';
import 'tinymce/plugins/link';
import 'tinymce/plugins/lists';
import 'tinymce/plugins/media';
import 'tinymce/plugins/nonbreaking';
import 'tinymce/plugins/pagebreak';
import 'tinymce/plugins/preview';
import 'tinymce/plugins/quickbars';
import 'tinymce/plugins/save';
import 'tinymce/plugins/searchreplace';
import 'tinymce/plugins/table';
import 'tinymce/plugins/visualblocks';
import 'tinymce/plugins/visualchars';
import 'tinymce/plugins/wordcount';

// Original equation editor
// import './add-eqneditor'; // Temporarily disabled - using Template Library only

import 'tinymce/plugins/emoticons/js/emojis';
import 'tinymce/skins/content/default/content';
import 'tinymce/skins/ui/oxide/content';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AdvancedEquationEditor from './AdvancedEquationEditor';

const LICENSE_KEY = 'GPL';

export default function AdvancedTinyMCE({
    value,
    onEditorChange,
    height,
    placeholder,
    subject = 'mathematics',
    enableAdvancedEquations = true,
}) {
    const apiKey = import.meta.env.VITE_TINYMCE_API_KEY;
    const editorRef = useRef(null);
    const [isLayoutReady, setIsLayoutReady] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        setIsLayoutReady(true);

        // Detect mobile
        const checkMobile = () => {
            setIsMobile(window.innerWidth <= 768 || 'ontouchstart' in window);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => {
            setIsLayoutReady(false);
            window.removeEventListener('resize', checkMobile);
        };
    }, []);

    const editorConfig = useMemo(() => {
        if (!isLayoutReady) return null;

        return {
            height: height ?? 400,
            menubar: true,
            placeholder: placeholder ?? 'Type or paste your content here!',
            mobile: {
                theme: 'silver',
                plugins: [
                    'advlist',
                    'autolink',
                    'lists',
                    'link',
                    'image',
                    'charmap',
                    'preview',
                    'anchor',
                    'searchreplace',
                    'visualblocks',
                    'code',
                    'fullscreen',
                    'insertdatetime',
                    'media',
                    'table',
                    'help',
                    'wordcount',
                ],
                toolbar: isMobile
                    ? 'undo redo | advanced-equation eqneditor | bold italic | alignleft aligncenter alignright | bullist numlist | link image'
                    : undefined,
            },
            plugins: [
                'advlist',
                'anchor',
                'autolink',
                'autosave',
                'charmap',
                'code',
                'codesample',
                'directionality',
                'emoticons',
                'fullscreen',
                'image',
                'insertdatetime',
                'link',
                'lists',
                'media',
                'pagebreak',
                'preview',
                'quickbars',
                'save',
                'searchreplace',
                'table',
                'visualblocks',
                'visualchars',
                'wordcount',
            ],
            external_plugins: {
                eqneditor: './add-eqneditor.js?v=' + Date.now(),
            },
            toolbar: `
                undo redo | blocks fontfamily fontsize | 
                ${enableAdvancedEquations ? 'advanced-equation |' : ''}
                eqneditor | bold italic underline strikethrough | 
                align numlist bullist | 
                link image | table media | 
                forecolor backcolor removeformat | 
                code fullscreen preview
            `,
            license_key: LICENSE_KEY,
            valid_elements: '*[*]',
            content_style: `
                body { 
                    font-family: Helvetica, Arial, sans-serif; 
                    font-size: 14px; 
                    line-height: 1.6;
                }
                .equation-image { 
                    cursor: pointer; 
                    border: 2px solid transparent; 
                    border-radius: 4px; 
                    padding: 4px;
                    margin: 0 4px;
                    transition: all 0.2s;
                    vertical-align: middle;
                    max-width: 100%;
                    height: auto;
                }
                .equation-image:hover { 
                    border-color: #007cba; 
                    background-color: #f0f8ff;
                    box-shadow: 0 2px 8px rgba(0,123,186,0.15);
                }
                .equation-image.selected {
                    border-color: #007cba;
                    box-shadow: 0 0 0 2px rgba(0,123,186,0.2);
                }
                
                /* Better mobile responsiveness */
                @media (max-width: 768px) {
                    body {
                        font-size: 16px; /* Prevent zoom on iOS */
                    }
                    .equation-image {
                        max-width: 100%;
                        height: auto;
                    }
                }
            `,
            file_picker_callback: function (callback, value, meta) {
                if (meta.filetype === 'image') {
                    callback(
                        'https://drive.googleusercontent.com/uc?id=1qt_9WEyKxFZ8HPw9weAQmpnV_UvD4Wfl',
                        {
                            alt: 'Google Drive Image',
                        },
                    );
                }
            },
            setup: function (editor) {

                // Advanced equation editor button
                if (enableAdvancedEquations) {
                    editor.ui.registry.addButton('advanced-equation', {
                        text: 'Template Library',
                        icon: 'template',
                        tooltip: 'Open LaTeX Template Library - Smart equation builder with templates and auto-completion',
                        onAction: function () {
                            showAdvancedEditor();
                        },
                    });

                    // Add context menu for equations
                    editor.ui.registry.addContextMenu('equation-advanced', {
                        update: function (element) {
                            if (
                                element.classList &&
                                element.classList.contains('equation-image')
                            ) {
                                return [
                                    {
                                        type: 'menuitem',
                                        text: 'Edit with LaTeX Template Library',
                                        icon: 'equation',
                                        onAction: function () {
                                            const latex =
                                                element.getAttribute(
                                                    'data-latex',
                                                );
                                            // Set editor type to advanced when editing with Template Library
                                            showAdvancedEditor(latex || '');
                                        },
                                    },
                                    {
                                        type: 'menuitem',
                                        text: 'Copy LaTeX Code',
                                        icon: 'copy',
                                        onAction: function () {
                                            const latex =
                                                element.getAttribute(
                                                    'data-latex',
                                                );
                                            if (latex) {
                                                navigator.clipboard.writeText(
                                                    latex,
                                                );
                                                editor.notificationManager.open(
                                                    {
                                                        text: 'LaTeX code copied to clipboard',
                                                        type: 'success',
                                                        timeout: 2000,
                                                    },
                                                );
                                            }
                                        },
                                    },
                                    {
                                        type: 'separator',
                                    },
                                    {
                                        type: 'menuitem',
                                        text: 'Delete Equation',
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

                    // Double-click to edit equations
                    editor.on('dblclick', function (e) {
                        if (
                            e.target.classList &&
                            e.target.classList.contains('equation-image')
                        ) {
                            const editorType = e.target.getAttribute('data-editor-type');
                            // Only handle equations created with the advanced editor
                            if (editorType === 'advanced') {
                                const latex = e.target.getAttribute('data-latex');
                                showAdvancedEditor(latex || '');
                            }
                        }
                    });

                    // Keyboard shortcuts
                    editor.addShortcut(
                        'Ctrl+Shift+E',
                        'Open Advanced Equation Editor',
                        function () {
                            showAdvancedEditor();
                        },
                    );

                    // Smart LaTeX detection
                    editor.on('keyup', function (e) {
                        const content = editor.getContent({ format: 'text' });
                        const cursorPos = editor.selection.getRng().startOffset;

                        // Detect LaTeX patterns like \frac{...}{...}
                        const beforeCursor = content.substring(0, cursorPos);
                        const latexPattern = /\\[a-zA-Z]+(\{[^}]*\})*$/;

                        if (latexPattern.test(beforeCursor)) {
                            // Could show inline LaTeX suggestions here
                        }
                    });

                    function showAdvancedEditor(initialValue = '') {
                        // Close any existing CodeCogs equation editor popups
                        const existingCodeCogs = document.querySelectorAll('.codecogs-equation-popup, [id*="codecogs"], [class*="codecogs"]');
                        existingCodeCogs.forEach(popup => popup.remove());
                        
                        // Close any TinyMCE dialogs that might be open (but not equation editor dialogs)
                        const existingDialogs = document.querySelectorAll('.tox-dialog:not([aria-label*="Equation"]), .tox-dialog__backdrop');
                        existingDialogs.forEach(dialog => {
                            if (!dialog.closest('.tox-dialog[aria-label*="Equation"]')) {
                                dialog.remove();
                            }
                        });
                        
                        // Create overlay
                        const overlay = document.createElement('div');
                        overlay.style.cssText = `
                            position: fixed;
                            top: 0;
                            left: 0;
                            width: 100%;
                            height: 100%;
                            background: rgba(0, 0, 0, 0.6);
                            backdrop-filter: blur(4px);
                            z-index: 100000;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            padding: 1rem;
                            box-sizing: border-box;
                            overflow: auto;
                        `;

                        document.body.appendChild(overlay);
                        document.body.style.overflow = 'hidden';

                        // Create React root and render advanced editor
                        const root = createRoot(overlay);

                        const handleInsert = (latex) => {
                            if (latex.trim()) {
                                const equationHtml = `<img src="https://latex.codecogs.com/svg.image?${encodeURIComponent(latex)}" alt="${latex}" class="equation-image" data-latex="${latex}" data-editor-type="advanced" style="vertical-align: middle; max-width: 100%; height: auto; margin: 0 4px;" />`;
                                editor.execCommand(
                                    'mceInsertContent',
                                    false,
                                    equationHtml,
                                );

                                // Show success notification
                                editor.notificationManager.open({
                                    text: 'Equation inserted successfully',
                                    type: 'success',
                                    timeout: 2000,
                                });
                            }
                            closeEditor();
                        };

                        const closeEditor = () => {
                            root.unmount();
                            if (overlay.parentNode) {
                                overlay.parentNode.removeChild(overlay);
                            }
                            document.body.style.overflow = 'unset'; // Restore scrolling
                            editor.focus(); // Return focus to editor
                        };

                        // Close on overlay click
                        overlay.addEventListener('click', (e) => {
                            if (e.target === overlay) {
                                closeEditor();
                            }
                        });

                        // Close on Escape key
                        const handleEscape = (e) => {
                            if (e.key === 'Escape') {
                                closeEditor();
                                document.removeEventListener(
                                    'keydown',
                                    handleEscape,
                                );
                            }
                        };
                        document.addEventListener('keydown', handleEscape);

                        root.render(
                            React.createElement(AdvancedEquationEditor, {
                                onInsert: handleInsert,
                                onClose: closeEditor,
                                initialValue: initialValue,
                                subject: subject,
                                isMobile: isMobile,
                            }),
                        );
                    }
                }

                // Enhanced image handling for equations
                editor.on('init', function () {
                    // Add equation-specific styles
                    const style = editor.dom.create(
                        'style',
                        {
                            type: 'text/css',
                        },
                        `
                        .mce-content-body .equation-image {
                            transition: all 0.2s ease;
                        }
                    `,
                    );
                    editor.dom.add(editor.getDoc().head, style);
                });

                // Improve equation image loading
                editor.on('SetContent', function () {
                    const images = editor.dom.select('img.equation-image');
                    images.forEach((img) => {
                        img.addEventListener('error', function () {
                            img.style.border = '2px dashed #ff6b6b';
                            img.title = 'Failed to load equation';
                        });

                        img.addEventListener('load', function () {
                            img.style.border = '2px solid transparent';
                        });
                    });
                });

                // Auto-save functionality
                editor.on('change', function () {
                    // Could implement auto-save here
                    const content = editor.getContent();
                    localStorage.setItem(
                        'tinymce-autosave-' + Date.now(),
                        content,
                    );
                });

                // LaTeX autocomplete functionality has been removed
                // Users will now use the popup equation editor for all LaTeX input
            },
        };
    }, [
        isLayoutReady,
        value,
        placeholder,
        height,
        subject,
        enableAdvancedEquations,
        isMobile,
    ]);

    const handleEditorChange = (content) => {
        onEditorChange(content);
    };

    return (
        <>
            {editorConfig && (
                <div className="advanced-tinymce-container">
                    <Editor
                        apiKey={apiKey}
                        value={value}
                        init={editorConfig}
                        onInit={(evt, editor) => {
                            editorRef.current = editor;
                        }}
                        onEditorChange={handleEditorChange}
                    />

                </div>
            )}
        </>
    );
}
