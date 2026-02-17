import { Editor } from '@tinymce/tinymce-react';

// TinyMCE imports (same as original)
import 'tinymce/icons/default';
import 'tinymce/models/dom/model';
import 'tinymce/skins/ui/oxide/skin';
import 'tinymce/themes/silver';
import 'tinymce/tinymce';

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
import './add-eqneditor';

import 'tinymce/plugins/emoticons/js/emojis';
import 'tinymce/skins/content/default/content';
import 'tinymce/skins/ui/oxide/content';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import CompactEquationEditor from './CompactEquationEditor';

const LICENSE_KEY = 'GPL';

export default function CompactTinyMCE({
    value,
    onEditorChange,
    height,
    placeholder,
    subject = 'mathematics',
}) {
    const apiKey = import.meta.env.VITE_TINYMCE_API_KEY;
    const editorRef = useRef(null);
    const [isLayoutReady, setIsLayoutReady] = useState(false);

    useEffect(() => {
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
                'wordcount',
            ],
            external_plugins: {
                eqneditor: './add-eqneditor.js',
            },
            toolbar: `
                undo redo | blocks fontfamily fontsize | 
                compact-equation eqneditor | 
                bold italic underline strikethrough | 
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
                }
                .equation-image { 
                    cursor: pointer; 
                    border: 2px solid transparent; 
                    border-radius: 4px; 
                    padding: 2px;
                    transition: border-color 0.2s;
                }
                .equation-image:hover { 
                    border-color: #007cba; 
                    background-color: #f0f8ff;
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
                // Add compact equation editor button
                editor.ui.registry.addButton('compact-equation', {
                    title: 'Quick Equation Builder',
                    icon: 'equation',
                    tooltip: 'Insert equations with templates',
                    onAction: function () {
                        showCompactEditor();
                    },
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
                                    icon: 'equation',
                                    onAction: function () {
                                        const latex =
                                            element.getAttribute('data-latex');
                                        showCompactEditor(latex || '');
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
                        const latex = e.target.getAttribute('data-latex');
                        showCompactEditor(latex || '');
                    }
                });

                function showCompactEditor(initialValue = '') {
                    // Create overlay
                    const overlay = document.createElement('div');
                    overlay.style.cssText = `
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: rgba(0, 0, 0, 0.5);
                        z-index: 10000;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 20px;
                        box-sizing: border-box;
                    `;

                    document.body.appendChild(overlay);

                    // Create React root and render compact editor
                    const root = createRoot(overlay);

                    const handleInsert = (latex) => {
                        if (latex.trim()) {
                            const equationHtml = `<img src="https://latex.codecogs.com/svg.image?${encodeURIComponent(latex)}" alt="${latex}" class="equation-image" data-latex="${latex}" style="vertical-align: middle; max-width: 100%; height: auto; margin: 0 4px;" />`;
                            editor.execCommand(
                                'mceInsertContent',
                                false,
                                equationHtml,
                            );
                        }
                        closeEditor();
                    };

                    const closeEditor = () => {
                        root.unmount();
                        if (overlay.parentNode) {
                            overlay.parentNode.removeChild(overlay);
                        }
                    };

                    // Close on overlay click
                    overlay.addEventListener('click', (e) => {
                        if (e.target === overlay) {
                            closeEditor();
                        }
                    });

                    root.render(
                        React.createElement(CompactEquationEditor, {
                            onInsert: handleInsert,
                            onClose: closeEditor,
                            initialValue: initialValue,
                            subject: subject,
                        }),
                    );
                }
            },
        };
    }, [isLayoutReady, value, placeholder, height, subject]);

    const handleEditorChange = (content) => {
        onEditorChange(content);
    };

    return (
        <>
            {editorConfig && (
                <div className="compact-tinymce-container">
                    <Editor
                        apiKey={apiKey}
                        value={value}
                        init={editorConfig}
                        onInit={(evt, editor) => {
                            editorRef.current = editor;
                        }}
                        onEditorChange={handleEditorChange}
                    />

                    {/* Compact helper info */}
                    <div className="mt-1 text-xs text-gray-500">
                        💡 Use the Quick Equation Builder (⚡) for easy equation
                        creation
                    </div>
                </div>
            )}
        </>
    );
}
