import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Tab } from '@headlessui/react';

const CSVUploadHelp = ({ isOpen, onClose }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedSections, setExpandedSections] = useState({});

    // Sample CSV templates
    const sampleTemplates = {
        mcq4Options: {
            name: "MCQ with 4 Options",
            description: "Standard multiple choice questions with 4 answer options",
            downloadName: "mcq_4_options_template.csv",
            preview: [
                ["code", "type", "tags", "subject", "question", "option_1", "option_2", "option_3", "option_4", "option_5", "option_is_correct", "solution", "answer", "answer_alternative", "answer_case_sensitive"],
                ["PHY001", "mcq", "kinematics,physics,motion", "Physics", "What is the SI unit of velocity?", "m/s", "km/h", "m/s²", "N", "", "1", "Velocity is displacement per unit time. SI unit is meters per second.", "", "", ""],
                ["", "mcq", "thermodynamics,heat", "Physics", "Which law states that energy cannot be created or destroyed?", "Newton's First Law", "First Law of Thermodynamics", "Second Law of Thermodynamics", "Law of Conservation of Mass", "", "2", "The First Law of Thermodynamics is the law of conservation of energy.", "", "", ""]
            ]
        },
        mcq5Options: {
            name: "MCQ with 5 Options",
            description: "Multiple choice questions with 5 answer options for increased difficulty",
            downloadName: "mcq_5_options_template.csv",
            preview: [
                ["code", "type", "tags", "subject", "question", "option_1", "option_2", "option_3", "option_4", "option_5", "option_is_correct", "solution", "answer", "answer_alternative", "answer_case_sensitive"],
                ["CHEM001", "mcq", "organic,chemistry", "Chemistry", "Which is an alkane?", "C2H4", "C2H2", "C2H6", "C6H6", "C3H6", "3", "Alkanes have general formula CnH2n+2. C2H6 is ethane.", "", "", ""],
                ["", "mcq", "periodic-table,elements", "Chemistry", "Which element has atomic number 6?", "Oxygen", "Nitrogen", "Carbon", "Boron", "Fluorine", "3", "Carbon has atomic number 6 and is in group 14.", "", "", ""]
            ]
        },
        fillInBlanks: {
            name: "Fill in the Blanks",
            description: "Questions where students type the answer",
            downloadName: "fill_in_blanks_template.csv",
            preview: [
                ["code", "type", "tags", "subject", "question", "option_1", "option_2", "option_3", "option_4", "option_5", "option_is_correct", "solution", "answer", "answer_alternative", "answer_case_sensitive"],
                ["MATH001", "blanks", "algebra,equations", "Mathematics", "The value of x in equation 2x + 4 = 10 is _____", "", "", "", "", "", "", "Solve: 2x = 10 - 4 = 6, so x = 3", "3", "three", "No"],
                ["", "blanks", "geometry,shapes", "Mathematics", "A polygon with 5 sides is called a _____", "", "", "", "", "", "", "A 5-sided polygon is a pentagon.", "pentagon", "Pentagon", "No"]
            ]
        },
        multipleCorrect: {
            name: "Multiple Correct Answers",
            description: "MCQ questions where multiple options can be correct",
            downloadName: "multiple_correct_template.csv",
            preview: [
                ["code", "type", "tags", "subject", "question", "option_1", "option_2", "option_3", "option_4", "option_5", "option_is_correct", "solution", "answer", "answer_alternative", "answer_case_sensitive"],
                ["BIO001", "mcq", "cell-biology,organelles", "Biology", "Which of the following are found in plant cells? (Select all)", "Cell wall", "Chloroplast", "Mitochondria", "Nucleus", "", "1,2,3,4", "Plant cells have cell walls, chloroplasts, mitochondria, and nucleus.", "", "", ""],
                ["", "mcq", "genetics,dna", "Biology", "Which are nucleotide bases in DNA?", "Adenine", "Uracil", "Thymine", "Cytosine", "Guanine", "1,3,4,5", "DNA contains A, T, C, G. Uracil is found in RNA.", "", "", ""]
            ]
        },
        mixedTypes: {
            name: "Mixed Question Types",
            description: "Template with both MCQ and Fill in the Blanks questions",
            downloadName: "mixed_types_template.csv",
            preview: [
                ["code", "type", "tags", "subject", "question", "option_1", "option_2", "option_3", "option_4", "option_5", "option_is_correct", "solution", "answer", "answer_alternative", "answer_case_sensitive"],
                ["Q001", "mcq", "basics", "Physics", "What is acceleration?", "Change in velocity", "Rate of change of velocity", "Speed", "Force", "", "2", "Acceleration is the rate of change of velocity with time.", "", "", ""],
                ["Q002", "blanks", "formulas", "Physics", "The formula for force is F = _____", "", "", "", "", "", "", "Newton's second law: Force = mass × acceleration", "ma", "m×a", "No"]
            ]
        }
    };

    // FAQ items with categories
    const faqCategories = {
        "Getting Started": [
            {
                question: "What file format should I use for importing questions?",
                answer: "You must use CSV (Comma-Separated Values) format. Excel files (.xlsx) are not supported. Save your spreadsheet as CSV before uploading.",
                tags: ["format", "csv", "excel"]
            },
            {
                question: "How do I download the sample CSV template?",
                answer: "Click the 'Download Sample CSV' button on the import page. This template includes all required columns and example data.",
                tags: ["template", "download", "sample"]
            },
            {
                question: "What is the maximum file size for CSV uploads?",
                answer: "The maximum file size is typically 10MB. For larger imports, split your questions into multiple files.",
                tags: ["size", "limit", "large"]
            }
        ],
        "Column Requirements": [
            {
                question: "Which columns are required for MCQ questions?",
                answer: "Required columns: type (must be 'mcq'), tags, subject, question, option_1 through option_4, and option_is_correct. Optional: code, option_5, solution.",
                tags: ["mcq", "columns", "required"]
            },
            {
                question: "Which columns are required for Fill in the Blanks?",
                answer: "Required columns: type (must be 'blanks'), tags, subject, question, answer, and answer_case_sensitive. Optional: code, answer_alternative, solution.",
                tags: ["blanks", "columns", "required"]
            },
            {
                question: "What should I put in the 'code' column?",
                answer: "The code column is optional. If provided, it must be unique across all questions. If left empty, the system will auto-generate a code. Use codes like 'PHY001', 'CHEM002' for organization.",
                tags: ["code", "unique", "optional"]
            },
            {
                question: "How do I specify multiple correct answers for MCQ?",
                answer: "In the option_is_correct column, use comma-separated numbers. For example: '1,3' means options 1 and 3 are correct.",
                tags: ["mcq", "multiple", "correct"]
            }
        ],
        "Common Errors": [
            {
                question: "Why am I getting 'double quotes not allowed' error?",
                answer: "Remove all double quotes (\") from your content. Use single quotes (') instead. Excel sometimes adds quotes automatically - open in a text editor to check.",
                tags: ["quotes", "error", "format"]
            },
            {
                question: "Why is my subject not being recognized?",
                answer: "Subjects must exactly match existing subjects in the system (case-sensitive). Check available subjects: Physics, Chemistry, Mathematics, Biology.",
                tags: ["subject", "error", "case"]
            },
            {
                question: "Why are my images not displaying?",
                answer: "Image URLs must include the file extension (.jpg, .png, etc.) and be publicly accessible. Example: https://example.com/image.jpg",
                tags: ["images", "url", "extension"]
            },
            {
                question: "What does 'duplicate question' mean?",
                answer: "A question with the same type, text, and subject already exists. You can either modify the question text or update the existing question if it's in pending status.",
                tags: ["duplicate", "error", "existing"]
            }
        ],
        "Formatting Tips": [
            {
                question: "How do I include mathematical formulas?",
                answer: "Use LaTeX notation enclosed in $ symbols. For inline: $x^2$. For display: $$\\frac{a}{b}$$. The system will render them properly.",
                tags: ["math", "latex", "formula"]
            },
            {
                question: "Can I use HTML in questions?",
                answer: "Basic HTML tags are supported: <b>bold</b>, <i>italic</i>, <sub>subscript</sub>, <sup>superscript</sup>. Avoid complex HTML.",
                tags: ["html", "formatting", "tags"]
            },
            {
                question: "How do I handle special characters?",
                answer: "Most special characters are allowed except double quotes. For formulas use: × for multiplication, ÷ for division, ± for plus-minus.",
                tags: ["special", "characters", "symbols"]
            },
            {
                question: "How should I format the tags column?",
                answer: "Use comma-separated values without spaces after commas. Example: 'physics,kinematics,motion' not 'physics, kinematics, motion'.",
                tags: ["tags", "format", "comma"]
            }
        ],
        "Import Process": [
            {
                question: "How long does the import process take?",
                answer: "Import time depends on file size. Typically: 100 questions = 1-2 minutes, 1000 questions = 5-10 minutes. You can monitor progress on the detail page.",
                tags: ["time", "process", "duration"]
            },
            {
                question: "Can I cancel an import in progress?",
                answer: "Once started, imports cannot be cancelled. However, you can delete the imported questions later if needed.",
                tags: ["cancel", "stop", "progress"]
            },
            {
                question: "What happens if some rows have errors?",
                answer: "Valid rows will be imported successfully. Rows with errors will be skipped and listed in the error report for you to fix and re-import.",
                tags: ["errors", "partial", "skip"]
            },
            {
                question: "How do I fix and re-import failed rows?",
                answer: "Download the error report, fix the issues in your CSV, create a new file with only the corrected rows, and import again.",
                tags: ["fix", "retry", "errors"]
            }
        ]
    };

    // Field tooltips
    const fieldTooltips = {
        code: {
            label: "Question Code",
            help: "Optional unique identifier for the question. Leave empty for auto-generation.",
            example: "PHY001, MATH_Q1",
            validation: "Must be unique, max 50 characters"
        },
        type: {
            label: "Question Type",
            help: "The format of the question",
            example: "mcq or blanks",
            validation: "Required, must be exactly 'mcq' or 'blanks'"
        },
        tags: {
            label: "Tags",
            help: "Keywords for categorizing and searching questions",
            example: "physics,motion,kinematics",
            validation: "Required, comma-separated, no spaces after commas"
        },
        subject: {
            label: "Subject",
            help: "The subject category for this question",
            example: "Physics, Chemistry, Mathematics, Biology",
            validation: "Required, must match existing subjects exactly"
        },
        question: {
            label: "Question Text",
            help: "The main question content",
            example: "What is the SI unit of force?",
            validation: "Required, supports HTML and LaTeX"
        },
        option_1: {
            label: "Option 1",
            help: "First answer choice for MCQ",
            example: "Newton",
            validation: "Required for MCQ"
        },
        option_is_correct: {
            label: "Correct Option(s)",
            help: "Which option numbers are correct",
            example: "1 or 1,3 for multiple",
            validation: "Required for MCQ, numbers 1-5"
        },
        answer: {
            label: "Answer",
            help: "The correct answer for fill-in-the-blanks",
            example: "Newton",
            validation: "Required for blanks type"
        },
        answer_alternative: {
            label: "Alternative Answer",
            help: "Alternative acceptable answer",
            example: "N",
            validation: "Optional for blanks type"
        },
        answer_case_sensitive: {
            label: "Case Sensitive",
            help: "Whether answer matching is case-sensitive",
            example: "Yes or No",
            validation: "Required for blanks, must be 'Yes' or 'No'"
        },
        solution: {
            label: "Solution/Explanation",
            help: "Detailed explanation of the answer",
            example: "Force = mass × acceleration, SI unit is Newton (N)",
            validation: "Optional but recommended"
        }
    };

    // Filter FAQ based on search
    const filteredFAQ = searchTerm
        ? Object.entries(faqCategories).reduce((acc, [category, items]) => {
            const filtered = items.filter(item =>
                item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
            );
            if (filtered.length > 0) {
                acc[category] = filtered;
            }
            return acc;
        }, {})
        : faqCategories;

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
            <div className="absolute right-0 top-0 h-full w-full max-w-4xl bg-white dark:bg-gray-800 shadow-xl overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-10">
                    <div className="flex items-center justify-between p-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            CSV Upload Help & Documentation
                        </h2>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <FontAwesomeIcon icon="fas fa-times" className="text-xl" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    <Tab.Group>
                        <Tab.List className="flex space-x-2 rounded-xl bg-blue-900/20 p-1 mb-6">
                            <Tab className={({ selected }) =>
                                `w-full rounded-lg py-2.5 text-sm font-medium leading-5
                                ${selected
                                    ? 'bg-white text-blue-700 shadow'
                                    : 'text-gray-700 hover:bg-white/[0.12] hover:text-gray-900'
                                }`
                            }>
                                <FontAwesomeIcon icon="fas fa-book" className="mr-2" />
                                Documentation
                            </Tab>
                            <Tab className={({ selected }) =>
                                `w-full rounded-lg py-2.5 text-sm font-medium leading-5
                                ${selected
                                    ? 'bg-white text-blue-700 shadow'
                                    : 'text-gray-700 hover:bg-white/[0.12] hover:text-gray-900'
                                }`
                            }>
                                <FontAwesomeIcon icon="fas fa-file-csv" className="mr-2" />
                                Sample Templates
                            </Tab>
                            <Tab className={({ selected }) =>
                                `w-full rounded-lg py-2.5 text-sm font-medium leading-5
                                ${selected
                                    ? 'bg-white text-blue-700 shadow'
                                    : 'text-gray-700 hover:bg-white/[0.12] hover:text-gray-900'
                                }`
                            }>
                                <FontAwesomeIcon icon="fas fa-question-circle" className="mr-2" />
                                FAQ
                            </Tab>
                            <Tab className={({ selected }) =>
                                `w-full rounded-lg py-2.5 text-sm font-medium leading-5
                                ${selected
                                    ? 'bg-white text-blue-700 shadow'
                                    : 'text-gray-700 hover:bg-white/[0.12] hover:text-gray-900'
                                }`
                            }>
                                <FontAwesomeIcon icon="fas fa-video" className="mr-2" />
                                Video Tutorials
                            </Tab>
                        </Tab.List>

                        <Tab.Panels>
                            {/* Documentation Tab */}
                            <Tab.Panel className="space-y-6">
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                                    <h3 className="text-lg font-semibold mb-2">Quick Start Guide</h3>
                                    <ol className="list-decimal list-inside space-y-2">
                                        <li>Download the sample CSV template</li>
                                        <li>Open in Excel or any spreadsheet software</li>
                                        <li>Fill in your questions following the format</li>
                                        <li>Save as CSV format (not Excel format)</li>
                                        <li>Upload the file and monitor progress</li>
                                    </ol>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-4">Column Documentation</h3>
                                    <div className="space-y-4">
                                        {Object.entries(fieldTooltips).map(([field, info]) => (
                                            <div key={field} className="border rounded-lg p-4">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <h4 className="font-semibold text-blue-600 dark:text-blue-400">
                                                            {info.label}
                                                        </h4>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                            {info.help}
                                                        </p>
                                                        <div className="mt-2 space-y-1">
                                                            <p className="text-xs">
                                                                <span className="font-semibold">Example:</span> {info.example}
                                                            </p>
                                                            <p className="text-xs">
                                                                <span className="font-semibold">Validation:</span> {info.validation}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="ml-4">
                                                        <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                            {field}
                                                        </code>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </Tab.Panel>

                            {/* Sample Templates Tab */}
                            <Tab.Panel className="space-y-6">
                                {Object.entries(sampleTemplates).map(([key, template]) => (
                                    <div key={key} className="border rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <div>
                                                <h4 className="font-semibold text-lg">{template.name}</h4>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    {template.description}
                                                </p>
                                            </div>
                                            <button className="btn btn-primary btn-sm">
                                                <FontAwesomeIcon icon="fas fa-download" className="mr-2" />
                                                Download
                                            </button>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full text-xs">
                                                <thead>
                                                    <tr className="bg-gray-100 dark:bg-gray-700">
                                                        {template.preview[0].map((header, idx) => (
                                                            <th key={idx} className="px-2 py-1 text-left font-medium">
                                                                {header}
                                                            </th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {template.preview.slice(1).map((row, rowIdx) => (
                                                        <tr key={rowIdx} className="border-b">
                                                            {row.map((cell, cellIdx) => (
                                                                <td key={cellIdx} className="px-2 py-1">
                                                                    {cell || '-'}
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ))}
                            </Tab.Panel>

                            {/* FAQ Tab */}
                            <Tab.Panel className="space-y-6">
                                <div className="mb-4">
                                    <input
                                        type="text"
                                        placeholder="Search FAQ..."
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                {Object.entries(filteredFAQ).map(([category, items]) => (
                                    <div key={category} className="border rounded-lg">
                                        <button
                                            onClick={() => toggleSection(category)}
                                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 text-left font-semibold flex items-center justify-between"
                                        >
                                            {category}
                                            <FontAwesomeIcon
                                                icon={expandedSections[category] ? "fas fa-chevron-up" : "fas fa-chevron-down"}
                                            />
                                        </button>
                                        {(expandedSections[category] !== false) && (
                                            <div className="p-4 space-y-4">
                                                {items.map((item, idx) => (
                                                    <div key={idx} className="border-l-4 border-blue-500 pl-4">
                                                        <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                                                            {item.question}
                                                        </h4>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            {item.answer}
                                                        </p>
                                                        <div className="mt-2">
                                                            {item.tags.map(tag => (
                                                                <span key={tag} className="inline-block text-xs bg-gray-200 dark:bg-gray-600 rounded px-2 py-1 mr-2">
                                                                    {tag}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </Tab.Panel>

                            {/* Video Tutorials Tab */}
                            <Tab.Panel className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="border rounded-lg p-4">
                                        <div className="bg-gray-200 dark:bg-gray-700 rounded-lg h-40 flex items-center justify-center mb-4">
                                            <FontAwesomeIcon icon="fas fa-play-circle" className="text-4xl text-gray-400" />
                                        </div>
                                        <h4 className="font-semibold mb-2">Getting Started with CSV Uploads</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                            Learn the basics of preparing and uploading CSV files
                                        </p>
                                        <div className="text-xs text-gray-500">Duration: 5:30</div>
                                    </div>

                                    <div className="border rounded-lg p-4">
                                        <div className="bg-gray-200 dark:bg-gray-700 rounded-lg h-40 flex items-center justify-center mb-4">
                                            <FontAwesomeIcon icon="fas fa-play-circle" className="text-4xl text-gray-400" />
                                        </div>
                                        <h4 className="font-semibold mb-2">Formatting MCQ Questions</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                            How to properly format multiple choice questions
                                        </p>
                                        <div className="text-xs text-gray-500">Duration: 7:15</div>
                                    </div>

                                    <div className="border rounded-lg p-4">
                                        <div className="bg-gray-200 dark:bg-gray-700 rounded-lg h-40 flex items-center justify-center mb-4">
                                            <FontAwesomeIcon icon="fas fa-play-circle" className="text-4xl text-gray-400" />
                                        </div>
                                        <h4 className="font-semibold mb-2">Adding Mathematical Formulas</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                            Using LaTeX notation for mathematical expressions
                                        </p>
                                        <div className="text-xs text-gray-500">Duration: 8:45</div>
                                    </div>

                                    <div className="border rounded-lg p-4">
                                        <div className="bg-gray-200 dark:bg-gray-700 rounded-lg h-40 flex items-center justify-center mb-4">
                                            <FontAwesomeIcon icon="fas fa-play-circle" className="text-4xl text-gray-400" />
                                        </div>
                                        <h4 className="font-semibold mb-2">Troubleshooting Common Errors</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                            Fix common CSV upload issues and errors
                                        </p>
                                        <div className="text-xs text-gray-500">Duration: 10:20</div>
                                    </div>
                                </div>

                                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                                    <h4 className="font-semibold mb-2">
                                        <FontAwesomeIcon icon="fas fa-info-circle" className="mr-2" />
                                        Video Tutorials Coming Soon
                                    </h4>
                                    <p className="text-sm">
                                        We're creating comprehensive video tutorials to help you master CSV uploads.
                                        In the meantime, please refer to the documentation and FAQ sections.
                                    </p>
                                </div>
                            </Tab.Panel>
                        </Tab.Panels>
                    </Tab.Group>
                </div>
            </div>
        </div>
    );
};

export default CSVUploadHelp;