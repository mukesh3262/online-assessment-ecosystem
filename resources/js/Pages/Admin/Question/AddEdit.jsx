import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TagInput from '@/Components/Admin/Form/TagInput';
import TextInput from '@/Components/Admin/Form/TextInput';
import Modal from '@/Components/Admin/Modals/Modal';
import SimpleTour, { TourButton } from '@/Components/Admin/GuidedTour/SimpleTour';
import AdvancedTinyMCE from '@/Components/Admin/TinyMCE6/AdvancedTinyMCE';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import Select, { components } from 'react-select';
import AnswerInput from './Partials/AnswerInput';
import CreateChapter from './Partials/CreateChapter';
import CreateSubject from './Partials/CreateSubject';
import OptionInput from './Partials/OptionInput';
import QuestionPreview from './Partials/QuestionPreview';

export default function QuestionAddEdit({
    auth,
    question: { data: question } = {},
    suggestedTags = [],
    questionTypes,
    selectedTags = [],
    selectedQuestionType = questionTypes?.[0],
    success,
    error,
    uuid,
    subjects,
    chapters,
}) {
    const [isPreview, setIsPreview] = useState(false);
    const [tags, setTags] = useState(selectedTags);
    const [tagError, setTagError] = useState('');
    const fieldRefs = useRef({}); // Store refs
    const [showSubjectModal, setShowSubjectModal] = useState(false);
    const [showChapterModal, setShowChapterModal] = useState(false);
    const [startTourFunction, setStartTourFunction] = useState(null);

    // Debug when tour function is set
    useEffect(() => {
        console.log('AddEdit: startTourFunction state changed:', { 
            hasFunction: !!startTourFunction, 
            type: typeof startTourFunction,
            isFunction: typeof startTourFunction === 'function'
        });
    }, [startTourFunction]);

    // Tour steps for Manual Question Creation
    const questionTourSteps = [
        {
            selector: '[data-tour="question-welcome"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Welcome to Question Creation!</h3>
                    <p>Let's create a question step by step. You can make MCQ (multiple choice) or Fill-in-the-blanks questions here.</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="question-type"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Choose Question Type</h3>
                    <p><strong>MCQ:</strong> Students select from multiple options<br/>
                    <strong>Blanks:</strong> Students type the answer</p>
                    <p className="mt-2 text-sm text-gray-600">Choose this first as it affects what fields you'll see next!</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="tags"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Add Tags</h3>
                    <p>Tags help categorize your question. Examples: "algebra", "chapter-1", "easy"</p>
                    <p className="mt-2 text-sm text-gray-600">Type and press Enter to add tags. Use consistent naming!</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="subject"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Select Subject</h3>
                    <p>Choose the subject this question belongs to. You can also add new subjects using the "+ Add New Subject" option.</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="question-content"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Write Your Question</h3>
                    <p>Use this rich text editor to write your question. You can add:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>Mathematical equations and symbols</li>
                        <li>Images and diagrams</li>
                        <li>Formatted text (bold, italic, etc.)</li>
                    </ul>
                </div>
            ),
        },
        {
            selector: '[data-tour="solution"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Add Solution (Optional)</h3>
                    <p>Explain how to solve this question. This helps students learn when they review their results.</p>
                    <p className="mt-2 text-sm text-gray-600">This appears in the "View Solution" section after exam completion.</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="actions"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Save & Preview</h3>
                    <p><strong>Save:</strong> Saves your question as "Pending" status<br/>
                    <strong>Preview:</strong> See how students will see this question</p>
                    <p className="mt-2 text-sm text-gray-600">Questions need to be approved before they can be used in exams!</p>
                </div>
            ),
        },
    ];

    // state for question type
    const [selectedType, setSelectedType] = useState(
        selectedQuestionType ?? null,
    );

    const addOption = () => {
        const nextCharCode = 65 + options.length; // 'A', 'B', etc.
        const newOption = {
            id: null,
            label: String.fromCharCode(nextCharCode),
            value: '',
            is_correct: false,
            is_file: false,
            file_url: null,
        };

        const updatedOptions = [...options, newOption];
        setOptions(updatedOptions);
        setData('options', updatedOptions); // ✅ Sync with form
    };

    const handleRemoveOption = (indexToRemove) => {
        const updated = [...options];
        updated.splice(indexToRemove, 1);

        // Recalculate labels (A, B, C, ...) to stay sequential
        const relabeled = updated.map((opt, index) => ({
            ...opt,
            label: String.fromCharCode(65 + index),
        }));

        setOptions(relabeled);
        setData('options', relabeled); // ✅ Sync with form
    };

    // state for options
    const [options, setOptions] = useState(
        question?.options ?? [
            {
                id: null,
                label: 'A',
                value: '',
                is_correct: true,
                is_file: false,
                file_url: null,
            },
            {
                id: null,
                label: 'B',
                value: '',
                is_correct: false,
                is_file: false,
                file_url: null,
            },
            {
                id: null,
                label: 'C',
                value: '',
                is_correct: false,
                is_file: false,
                file_url: null,
            },
            {
                id: null,
                label: 'D',
                value: '',
                is_correct: false,
                is_file: false,
                file_url: null,
            },
        ],
    );

    // state for answer (fill in the blanks)
    const [answer, setAnswer] = useState(
        question?.answer ?? {
            id: null,
            correct_answer: '',
            alternative_answer: '',
            case_sensitive: false,
        },
    );

    // state for form
    const { data, setData, post, errors, processing } = useForm({
        id: question?.id ?? '',
        question_type: question?.type?.value ?? selectedType?.value,
        tags: selectedTags ?? [],
        question: question?.question ?? '',
        solution: question?.solution ?? '',
        options: question?.options ?? null,
        answer: question?.answer ?? null,
        subject: question?.subject_id ?? null,
        sub_topic: question?.sub_topic ?? '',
        complexity: question?.complexity ?? null,
        chapter: question?.chapter_id ?? null,
    });

    // handle option value change
    const handleOptionChange = (index, newValue) => {
        const updatedOptions = options.map((option, i) =>
            i === index
                ? {
                      ...option,
                      value: newValue,
                  }
                : option,
        );
        setOptions(updatedOptions);

        // set updated options
        setData('options', updatedOptions);
    };

    // handle option type change, file/text
    const handleFileTypeChange = (index, value) => {
        const updatedOptions = options.map((option, i) =>
            i === index
                ? {
                      ...option,
                      is_file: value,
                      value: '', //Reset value on type toggle
                  }
                : option,
        );
        setOptions(updatedOptions);

        // set updated options
        setData('options', updatedOptions);
    };

    // handle correct choice
    const handleCorrectChoice = (index) => {
        const updatedOptions = options.map((option, i) =>
            i === index
                ? { ...option, is_correct: !option.is_correct } // ✅ toggle the checkbox
                : option,
        );
        setOptions(updatedOptions);
        setData('options', updatedOptions);
    };

    const scrollToError = () => {
        for (const key in errors) {
            let scrollKey = key;

            // Handle nested errors like options.0.value => scroll to options section
            if (key.startsWith('options')) {
                scrollKey = 'options';
            } else if (key.startsWith('answer')) {
                scrollKey = 'answer';
            }

            const ref = fieldRefs.current[scrollKey];
            if (ref && typeof ref.scrollIntoView === 'function') {
                ref.scrollIntoView({ behavior: 'smooth', block: 'center' });
                ref.focus?.();
                break;
            }
        }
    };

    // handle form submit
    const handleSubmit = (e) => {
        e.preventDefault();
        if (question?.id) {
            post(route('admin.questions.update', question.id), {
                forceFormData: true,
                preserveScroll: true,
            });
        } else {
            post(route('admin.questions.store'), {
                forceFormData: true,
                preserveScroll: true,
            });
        }
    };

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            scrollToError();
        }
    }, [errors]);

    useEffect(() => {
        if (question?.options?.length) {
            setOptions(question.options);
        }
    }, [question]);

    const enhancedSubjects = [
        { label: '+ Add New Subject', value: '__add_new__' },
        ...subjects,
    ];

    const enhancedChapters = [
        { label: '+ Add New Chapter', value: '__add_new__' },
        ...chapters,
    ];

    const CustomOption = (props) => {
        const { data, innerRef, innerProps } = props;
        const isAddNew = data.value === '__add_new__';
        return (
            <components.Option {...props}>
                <div
                    className={
                        isAddNew
                            ? 'cursor-pointer font-medium text-blue-600'
                            : ''
                    }
                >
                    {props.data.label}
                </div>
            </components.Option>
        );
    };

    const complexityOptions = Array.from({ length: 10 }, (_, i) => ({
        value: i + 1,
        label: `${i + 1}`,
    }));

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title={`Questions ${question?.id ? 'Edit' : 'Add'}`} />

            <div className="flex items-center justify-between">
                <Breadcrumb
                    breadcrumbs={[
                        {
                            to: route('admin.questions.index'),
                            label: 'Questions',
                        },
                        { label: question?.id ? 'Edit' : 'Add' },
                    ]}
                />
                
                <div className="ml-auto">
                    {startTourFunction ? (
                        <TourButton onStartTour={startTourFunction} tourKey="manual-question" />
                    ) : (
                        <button 
                            className="btn btn-outline-info btn-sm" 
                            disabled 
                            title="Tour is loading..."
                        >
                            <FontAwesomeIcon icon="fas fa-question-circle" className="mr-2" />
                            Help Tour (Loading...)
                        </button>
                    )}
                </div>
            </div>

            <SimpleTour 
                tourKey="manual-question" 
                steps={questionTourSteps}
                onTourControlReady={(tourFunction) => {
                    console.log('AddEdit: Received function from SimpleTour');
                    setStartTourFunction(() => tourFunction);
                    console.log('AddEdit: Function stored using functional update');
                }}
            >
                {/* Main Content */}
                <div className="pt-5" data-tour="question-welcome">
                    <div className="panel space-y-8">
                        <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                            <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                                Question {question?.id ? 'Edit' : 'Add'}
                            </h5>
                        </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Question Type */}
                            <div
                                className="mb-3"
                                ref={(el) =>
                                    (fieldRefs.current['question_type'] = el)
                                }
                                data-tour="question-type"
                            >
                                <InputLabel
                                    htmlFor="question_type"
                                    value="Question Type"
                                    required
                                />
                                <Select
                                    id="question_type"
                                    defaultValue={selectedType}
                                    value={selectedType}
                                    options={questionTypes}
                                    isDisabled={question?.id ? true : false}
                                    placeholder={'Select Question Type'}
                                    onChange={(selected) => {
                                        setData(
                                            'question_type',
                                            selected?.value,
                                        );
                                        setSelectedType(selected);
                                    }}
                                    noOptionsMessage={() =>
                                        'No Question Type Found'
                                    }
                                    menuPortalTarget={document.body} // Render in body to avoid overlap
                                    isSearchable={false}
                                />

                                <InputError
                                    message={errors.question_type}
                                    className="mt-2"
                                />
                            </div>

                            {/* Tags */}
                            <div
                                className="mb-3"
                                ref={(el) => (fieldRefs.current['tags'] = el)}
                                data-tour="tags"
                            >
                                <InputLabel
                                    htmlFor="tags"
                                    value="Tags"
                                    required
                                />

                                <TagInput
                                    suggestions={suggestedTags}
                                    tags={tags}
                                    setTags={(tags) => {
                                        setTags(tags);
                                        setData('tags', tags);
                                    }}
                                    setTagError={setTagError} // ✅ Pass setTagError correctly
                                />

                                <InputError
                                    message={tagError || errors.tags} // Show tagError if it exists, otherwise show errors.tags
                                    className="mt-2"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Subjects */}
                            <div
                                className="mb-3"
                                ref={(el) =>
                                    (fieldRefs.current['subject'] = el)
                                }
                                data-tour="subject"
                            >
                                <InputLabel
                                    htmlFor="subject"
                                    value="Subject"
                                    required
                                />
                                <Select
                                    id="subject"
                                    value={
                                        enhancedSubjects.find(
                                            (option) =>
                                                option.value === data.subject,
                                        ) || null
                                    }
                                    options={enhancedSubjects}
                                    placeholder="Select Subject"
                                    onChange={(option) => {
                                        if (option?.value === '__add_new__') {
                                            setShowSubjectModal(
                                                (prev) => !prev,
                                            );
                                        } else {
                                            setData(
                                                'subject',
                                                option?.value || '',
                                            );
                                        }
                                    }}
                                    noOptionsMessage={() => 'No Subject Found'}
                                    menuPortalTarget={document.body}
                                    isSearchable={false}
                                    className="menu-select-container"
                                    classNamePrefix="menu-select"
                                    components={{ Option: CustomOption }}
                                />
                                <InputError
                                    message={errors.subject}
                                    className="mt-2"
                                />
                            </div>

                            {/* Chapter */}
                            <div
                                className="mb-3"
                                ref={(el) =>
                                    (fieldRefs.current['chapter'] = el)
                                }
                            >
                                <InputLabel htmlFor="chapter" value="Chapter" />
                                <Select
                                    id="chapter"
                                    value={
                                        enhancedChapters.find(
                                            (option) =>
                                                option.value === data.chapter,
                                        ) || null
                                    }
                                    options={enhancedChapters}
                                    placeholder="Select Chapter"
                                    onChange={(option) => {
                                        if (option?.value === '__add_new__') {
                                            setShowChapterModal(
                                                (prev) => !prev,
                                            );
                                        } else {
                                            setData(
                                                'chapter',
                                                option?.value || '',
                                            );
                                        }
                                    }}
                                    noOptionsMessage={() => 'No Chapter Found'}
                                    menuPortalTarget={document.body}
                                    isSearchable={false}
                                    className="menu-select-container"
                                    classNamePrefix="menu-select"
                                    components={{ Option: CustomOption }}
                                />
                                <InputError
                                    message={errors.chapter}
                                    className="mt-2"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Sub Topic */}
                            <div
                                className="mb-3"
                                ref={(el) =>
                                    (fieldRefs.current['sub_topic'] = el)
                                }
                            >
                                <InputLabel
                                    htmlFor="sub_topic"
                                    value="Sub Topic"
                                />
                                <TextInput
                                    id="sub_topic"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.sub_topic}
                                    onChange={(e) =>
                                        setData('sub_topic', e.target.value)
                                    }
                                    placeholder="Enter Sub Topic"
                                />

                                <InputError
                                    message={errors.sub_topic}
                                    className="mt-2"
                                />
                            </div>

                            {/* Complexity */}
                            <div
                                className="mb-3"
                                ref={(el) =>
                                    (fieldRefs.current['complexity'] = el)
                                }
                            >
                                <InputLabel
                                    htmlFor="complexity"
                                    value="Complexity"
                                />

                                <Select
                                    id="complexity"
                                    value={
                                        complexityOptions.find(
                                            (option) =>
                                                option.value ===
                                                data.complexity,
                                        ) || null
                                    }
                                    onChange={(selectedOption) =>
                                        setData(
                                            'complexity',
                                            selectedOption?.value || '',
                                        )
                                    }
                                    options={complexityOptions}
                                    placeholder="Select Complexity"
                                    className="menu-select-container z-50"
                                    classNamePrefix="menu-select"
                                    isSearchable={false}
                                />

                                <InputError
                                    message={errors.complexity}
                                    className="mt-2"
                                />
                            </div>
                        </div>

                        {/* Question */}
                        <div
                            className="mb-3"
                            ref={(el) => (fieldRefs.current['question'] = el)}
                            data-tour="question-content"
                        >
                            <InputLabel
                                htmlFor="question"
                                value="Question"
                                required
                            />

                            <AdvancedTinyMCE
                                value={data?.question}
                                onEditorChange={(value) =>
                                    setData('question', value)
                                }
                                height="400px"
                                subject="mathematics"
                                enableAdvancedFeatures={true}
                                placeholder="Enter your question here. Use the Template Library and Classic Editor buttons for equations..."
                            />

                            <InputError
                                message={errors.question}
                                className="mt-2"
                            />
                        </div>

                        {/* MCQ Options */}
                        {selectedType?.value === 'mcq' && (
                            <div
                                className="mb-3"
                                ref={(el) =>
                                    (fieldRefs.current['options'] = el)
                                }
                                data-tour="options"
                            >
                                <div className="mb-3 grid grid-cols-2 items-center gap-4">
                                    <div className="flex">
                                        <InputLabel value="Options" required />
                                    </div>
                                    <div className="flex justify-center">
                                        <InputLabel value="Correct Choice" />
                                    </div>
                                </div>
                                {options.map((option, index) => (
                                    <div className="mb-3" key={option.label}>
                                        <OptionInput
                                            option={option}
                                            onChange={(value) =>
                                                handleOptionChange(index, value)
                                            }
                                            checked={option.is_correct}
                                            onCheck={() =>
                                                handleCorrectChoice(index)
                                            }
                                            onFileTypeChange={(value) =>
                                                handleFileTypeChange(
                                                    index,
                                                    value,
                                                )
                                            }
                                        />

                                        <InputError
                                            message={
                                                errors?.[
                                                    `options.${index}.value`
                                                ] ||
                                                errors?.[
                                                    `options.${index}.marks`
                                                ] ||
                                                errors?.[
                                                    `options.${index}.is_correct`
                                                ]
                                            }
                                            className="mt-2"
                                        />
                                        {index >= 4 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveOption(index)
                                                }
                                                className="mb-2 mt-1 text-sm text-red-600 hover:underline"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                ))}

                                {options.length < 5 && (
                                    <button
                                        type="button"
                                        onClick={addOption}
                                        className="mb-2 text-sm text-blue-600 hover:underline"
                                    >
                                        + Add Option
                                    </button>
                                )}

                                <InputError
                                    message={errors?.options}
                                    className="mt-2"
                                />
                            </div>
                        )}

                        {/* Blank Answer */}
                        {selectedType?.value === 'blanks' && (
                            <div
                                className="mb-3"
                                ref={(el) => (fieldRefs.current['answer'] = el)}
                                data-tour="answer"
                            >
                                <AnswerInput
                                    answer={answer}
                                    errors={errors}
                                    setAnswer={setAnswer}
                                    setData={setData}
                                />
                            </div>
                        )}

                        {/* Solution */}
                        <div
                            className="mb-3"
                            ref={(el) => (fieldRefs.current['solution'] = el)}
                            data-tour="solution"
                        >
                            <InputLabel
                                htmlFor="solution"
                                value="Solution (Optional)"
                            />
                            <p className="text-sm text-gray-500">
                                <strong>Note:</strong> This solution is intended
                                to help students understand how to solve the
                                question. It will be displayed under the 'View
                                Solution' section in the Results and Rankings
                                area
                            </p>
                            <AdvancedTinyMCE
                                value={data?.solution}
                                onEditorChange={(value) =>
                                    setData('solution', value)
                                }
                                height="400px"
                                subject="mathematics"
                                enableAdvancedFeatures={true}
                                placeholder="Enter the solution explanation here. Use the Template Library and Classic Editor buttons for equations..."
                            />

                            <InputError
                                message={errors.solution}
                                className="mt-2"
                            />
                        </div>
                        <div className="!mt-6 flex items-center justify-end gap-3" data-tour="actions">
                            <LinkButton href={route('admin.questions.index')}>
                                Cancel
                            </LinkButton>

                            <PrimaryButton disabled={processing}>
                                Save
                            </PrimaryButton>

                            <Link
                                onClick={(e) => {
                                    e.preventDefault();
                                    setIsPreview((prev) => !prev);
                                }}
                                className="btn btn-primary"
                            >
                                Preview
                            </Link>
                        </div>
                    </form>
                </div>
            </div>

            {/* Enhanced Preview Modal */}
            <Modal
                show={isPreview}
                maxWidth="6xl"
                onClose={() => {
                    setIsPreview((prev) => !prev);
                }}
            >
                <div className="relative">
                    {/* Header */}
                    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                                <svg className="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    Question Preview
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Preview how students will see this question
                                </p>
                            </div>
                        </div>
                        
                        <button
                            onClick={() => setIsPreview(false)}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
                        >
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Content */}
                    <div className="max-h-[calc(100vh-8rem)] overflow-y-auto p-6">
                        <div className="mx-auto max-w-4xl">
                            <QuestionPreview
                                question={data.question}
                                questionType={selectedType?.value}
                                options={options}
                                answer={answer}
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="sticky bottom-0 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-500">
                                Preview is automatically updated as you make changes
                            </div>
                            <button
                                onClick={() => setIsPreview(false)}
                                className="btn btn-primary"
                            >
                                Close Preview
                            </button>
                        </div>
                    </div>
                </div>
            </Modal>

            <Modal
                show={showSubjectModal}
                onClose={() => {
                    setShowSubjectModal((prev) => !prev);
                }}
            >
                <CreateSubject setShowSubjectModal={setShowSubjectModal} />
            </Modal>

            <Modal
                show={showChapterModal}
                onClose={() => {
                    setShowChapterModal((prev) => !prev);
                }}
            >
                <CreateChapter setShowChapterModal={setShowChapterModal} />
            </Modal>
            </SimpleTour>
        </AuthenticatedLayout>
    );
}
