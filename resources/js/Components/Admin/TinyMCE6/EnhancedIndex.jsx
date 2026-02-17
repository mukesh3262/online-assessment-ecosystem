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

// Import both equation editors
import './add-eqneditor';
import './enhanced-eqneditor';

// importing plugin resources
import 'tinymce/plugins/emoticons/js/emojis';

// Content styles
import 'tinymce/skins/content/default/content';
import 'tinymce/skins/ui/oxide/content';

import { useEffect, useMemo, useRef, useState } from 'react';

const LICENSE_KEY = 'GPL';

export default function EnhancedEqnEditor({
    value,
    onEditorChange,
    height,
    placeholder,
    useEnhancedEditor = true, // New prop to toggle enhanced editor
    subject = 'mathematics', // New prop for subject-specific features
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

        // Base configuration
        const baseConfig = {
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
                .mce-tooltip {
                    font-size: 12px;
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
            // Enhanced context menu
            contextmenu: 'link image table equation',
            // Custom CSS for better equation styling
            content_css: [
                '//fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap',
            ],
        };

        // Configure equation editor based on preference
        if (useEnhancedEditor) {
            // Use enhanced equation editor
            baseConfig.external_plugins = {
                'enhanced-eqneditor': './enhanced-eqneditor.js',
                eqneditor: './add-eqneditor.js?v=' + Date.now(), // Keep original as fallback
            };

            // Enhanced toolbar with both editors
            baseConfig.toolbar = `
                undo redo | blocks fontfamily fontsize | 
                enhanced-eqneditor eqneditor | 
                bold italic underline strikethrough | 
                align numlist bullist | 
                link image | table media | 
                forecolor backcolor removeformat | 
                code fullscreen preview | 
                help
            `;

            // Add enhanced menu items
            baseConfig.menu = {
                file: {
                    title: 'File',
                    items: 'newdocument restoredraft | preview | export print | deleteallconversations',
                },
                edit: {
                    title: 'Edit',
                    items: 'undo redo | cut copy paste | selectall | searchreplace',
                },
                view: {
                    title: 'View',
                    items: 'code | visualaid visualchars visualblocks | preview fullscreen',
                },
                insert: {
                    title: 'Insert',
                    items: 'image link media | template codesample inserttable | charmap emoticons hr | pagebreak nonbreaking anchor | insertdatetime',
                },
                format: {
                    title: 'Format',
                    items: 'bold italic underline strikethrough superscript subscript codeformat | align lineheight | forecolor backcolor | removeformat',
                },
                tools: {
                    title: 'Tools',
                    items: 'spellchecker spellcheckerlanguage | code wordcount',
                },
                equation: {
                    title: 'Equations',
                    items: 'enhanced-eqneditor eqneditor',
                },
            };

            // Subject-specific customizations
            if (subject === 'chemistry') {
                baseConfig.toolbar += ' | charmap';
                // Add chemistry-specific character map
                baseConfig.charmap_append = [
                    [0x2192, 'rightwards arrow'],
                    [0x21cc, 'rightwards harpoon over leftwards harpoon'],
                    [0x2013, 'en dash'],
                    [0x00b7, 'middle dot'],
                ];
            }
        } else {
            // Use original equation editor
            baseConfig.external_plugins = {
                eqneditor: './add-eqneditor.js?v=' + Date.now(),
            };

            baseConfig.toolbar = `
                undo redo | blocks fontfamily fontsize | eqneditor | 
                bold italic underline strikethrough | 
                align numlist bullist | 
                link image | table media | 
                forecolor backcolor removeformat | 
                code fullscreen preview | 
                save print | pagebreak anchor codesample
            `;
        }

        return baseConfig;
    }, [isLayoutReady, value, placeholder, height, useEnhancedEditor, subject]);

    const handleEditorChange = (content) => {
        onEditorChange(content);
    };

    // Add helper functions for equation management
    const insertEquation = (latex) => {
        if (editorRef.current) {
            const equationHtml = `<img src="https://latex.codecogs.com/svg.image?${encodeURIComponent(latex)}" alt="${latex}" class="equation-image" data-latex="${latex}" style="vertical-align: middle; max-width: 100%; height: auto;" />`;
            editorRef.current.execCommand(
                'mceInsertContent',
                false,
                equationHtml,
            );
        }
    };

    // Expose methods for external use
    useEffect(() => {
        if (editorRef.current) {
            // Add custom methods to editor instance
            editorRef.current.insertEquation = insertEquation;
        }
    }, []);

    return (
        <>
            {editorConfig && (
                <div className="enhanced-tinymce-container">
                    {/* Optional toolbar info */}
                    {useEnhancedEditor && (
                        <div className="mb-2 flex items-center justify-between text-sm text-gray-600">
                            <span>
                                💡 <strong>Enhanced Editor:</strong> Use
                                templates, symbols, and Ctrl+Shift+E for
                                equations
                            </span>
                            <span className="text-xs">Subject: {subject}</span>
                        </div>
                    )}

                    <Editor
                        apiKey={apiKey}
                        value={value}
                        init={editorConfig}
                        onInit={(evt, editor) => {
                            editorRef.current = editor;

                            // Add custom event listeners
                            editor.on('focus', () => {
                                // Could add focus-specific enhancements
                            });

                            editor.on('blur', () => {
                                // Could add blur-specific cleanup
                            });

                            // Add equation-specific shortcuts
                            if (useEnhancedEditor) {
                                editor.addShortcut(
                                    'ctrl+shift+f',
                                    'Insert Fraction',
                                    () => {
                                        insertEquation('\\frac{a}{b}');
                                    },
                                );

                                editor.addShortcut(
                                    'ctrl+shift+s',
                                    'Insert Square Root',
                                    () => {
                                        insertEquation('\\sqrt{x}');
                                    },
                                );

                                editor.addShortcut(
                                    'ctrl+shift+i',
                                    'Insert Integral',
                                    () => {
                                        insertEquation('\\int f(x) dx');
                                    },
                                );
                            }
                        }}
                        onEditorChange={handleEditorChange}
                    />

                    {/* Optional status bar */}
                    {useEnhancedEditor && (
                        <div className="mt-2 flex justify-between text-xs text-gray-500">
                            <span>
                                Keyboard shortcuts: Ctrl+Shift+F (fraction),
                                Ctrl+Shift+S (square root), Ctrl+Shift+I
                                (integral)
                            </span>
                            <span>Double-click equations to edit</span>
                        </div>
                    )}
                </div>
            )}

            <style jsx>{`
                .enhanced-tinymce-container .tox-toolbar__primary {
                    flex-wrap: wrap;
                }

                .enhanced-tinymce-container .tox-toolbar-overlord {
                    background: #f8f9fa;
                }

                .enhanced-tinymce-container .equation-image {
                    max-width: 100%;
                    height: auto;
                    vertical-align: middle;
                }
            `}</style>
        </>
    );
}
