import { Editor } from '@tinymce/tinymce-react';

// TinyMCE so the global var exists
import 'tinymce/tinymce';
// DOM model
import 'tinymce/models/dom/model';
// Theme
import 'tinymce/themes/silver';
// Editor styles
import 'tinymce/skins/ui/oxide/skin';
// Toolbar icons (load after tinymce is initialized)
import 'tinymce/icons/default';

// importing the plugin js.
// if you use a plugin that is not listed here the editor will fail to load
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
import './add-eqneditor';

// importing plugin resources
import 'tinymce/plugins/emoticons/js/emojis';

// Content styles, including inline UI like fake cursors
import 'tinymce/skins/content/default/content';
import 'tinymce/skins/ui/oxide/content';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AdvancedEquationEditor from './AdvancedEquationEditor';

const LICENSE_KEY = 'GPL'; // or <YOUR_LICENSE_KEY>.
export default function EqnEditor({
    value,
    onEditorChange,
    height,
    placeholder,
}) {
    const apiKey = import.meta.env.VITE_TINYMCE_API_KEY;
    const editorRef = useRef(null);
    const [isLayoutReady, setIsLayoutReady] = useState(false);

    useEffect(() => {
        var win = typeof window !== 'undefined' ? window : null;
        setIsLayoutReady(true);
        return () => {
            setIsLayoutReady(false);
        };
    }, []);

    const editorConfig = useMemo(() => {
        if (!isLayoutReady) return null;

        return {
            height: height ?? 400,
            menubar: true,
            placeholder: placeholder ?? 'Type or paste your content here!',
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
            ],
            external_plugins: {
                eqneditor: './add-eqneditor.js?v=' + Date.now(),
            },
            toolbar:
                'undo redo | blocks fontfamily fontsize | advanced-equation eqneditor | bold italic underline strikethrough | align numlist bullist | link image | table media | forecolor backcolor removeformat | code fullscreen preview | save print | pagebreak anchor codesample',
            content_style:
                'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
            license_key: LICENSE_KEY,
            valid_elements: '*[*]',
            // content_security_policy: "img-src 'self' https://drive.usercontent.google.com/;",
            file_picker_callback: function (callback, value, meta) {
                if (meta.filetype === 'image') {
                    callback(
                        'https://drive.googleusercontent.com/uc?id=1qt_9WEyKxFZ8HPw9weAQmpnV_UvD4Wfl',
                        { alt: 'Google Drive Image' },
                    );
                }
            },
        };
    }, [isLayoutReady, value, placeholder, height]);

    const handleEditorChange = (content) => {
        onEditorChange(content); // Propagate content change
    };

    const setupAdvancedEquationEditor = (editor) => {
        // Add advanced equation editor button
        editor.ui.registry.addButton('advanced-equation', {
            text: 'Template Library',
            icon: 'template',
            tooltip: 'Open LaTeX Template Library - Smart equation builder with templates and auto-completion',
            onAction: function () {
                showAdvancedEditor(editor);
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
                                const latex = element.getAttribute('data-latex');
                                showAdvancedEditor(editor, latex || '');
                            },
                        },
                        {
                            type: 'menuitem',
                            text: 'Copy LaTeX Code',
                            icon: 'copy',
                            onAction: function () {
                                const latex = element.getAttribute('data-latex');
                                if (latex) {
                                    navigator.clipboard.writeText(latex).then(() => {
                                        editor.notificationManager.open({
                                            text: 'LaTeX code copied to clipboard',
                                            type: 'success',
                                            timeout: 2000,
                                        });
                                    });
                                }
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
                    showAdvancedEditor(editor, latex || '');
                }
            }
        });
    };

    const showAdvancedEditor = (editor, initialValue = '') => {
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
            document.body.style.overflow = 'unset';
            editor.focus();
        };

        root.render(
            <AdvancedEquationEditor
                onInsert={handleInsert}
                onClose={closeEditor}
                initialValue={initialValue}
                subject="mathematics"
            />
        );
    };

    return (
        <>
            {editorConfig && (
                <Editor
                    apiKey={apiKey}
                    value={value}
                    init={editorConfig}
                    onInit={(evt, editor) => {
                        editorRef.current = editor;
                        
                        // Setup advanced equation editor
                        setupAdvancedEquationEditor(editor);
                    }}
                    onEditorChange={handleEditorChange}
                />
            )}
        </>
    );
}
