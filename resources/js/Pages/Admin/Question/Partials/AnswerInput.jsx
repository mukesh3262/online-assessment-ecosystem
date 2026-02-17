import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import EqnEditor from '@/Components/Admin/TinyMCE6/Index';
import { useState } from 'react';

export default function AnswerInput({ answer, errors, setAnswer, setData }) {
    const [isChecked, setIsChecked] = useState(answer.case_sensitive || false);

    const handleCheckboxChange = () => {
        setIsChecked(!isChecked);

        const updatedOptions = { ...answer };
        updatedOptions.case_sensitive = !isChecked;
        setAnswer(updatedOptions);

        // set updated options
        setData('answer', updatedOptions);
    };

    const handleCorrectAnswerChange = (value) => {
        const updatedOptions = { ...answer };
        updatedOptions.correct_answer = value;
        setAnswer(updatedOptions);

        // set updated answer
        setData('answer', updatedOptions);
    };

    const handleAlternativeAnswerChange = (value) => {
        const updatedOptions = { ...answer };
        updatedOptions.alternative_answer = value;
        setAnswer(updatedOptions);

        // set updated answer
        setData('answer', updatedOptions);
    };

    return (
        <div>
            <div className="grid grid-cols-2 items-center gap-4">
                <div className="mb-3">
                    <InputLabel
                        htmlFor="correct_answer"
                        value="Correct Answer"
                        required
                    />

                    <EqnEditor
                        value={answer.correct_answer}
                        onEditorChange={(value) =>
                            handleCorrectAnswerChange(value)
                        }
                        height="300px"
                        placeholder="Enter Correct Answer"
                    />

                    <InputError
                        message={errors['answer.correct_answer']}
                        className="mt-2"
                    />
                </div>

                <div className="mb-3">
                    <InputLabel
                        htmlFor="alternative_answer"
                        value="Alternative Correct Answer (Optional)"
                    />

                    <EqnEditor
                        value={answer.alternative_answer}
                        onEditorChange={(value) =>
                            handleAlternativeAnswerChange(value)
                        }
                        height="300px"
                        placeholder="Enter Alternative Correct Answer"
                    />

                    <InputError
                        message={errors['answer.alternative_answer']}
                        className="mt-2"
                    />
                </div>
            </div>
            <div className="mb-3">
                <div className="flex items-center gap-2">
                    <label className="flex cursor-pointer select-none items-center">
                        <div className="relative">
                            <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={handleCheckboxChange}
                                className="sr-only"
                            />
                            <div
                                className={`box block h-8 w-14 rounded-full ${
                                    isChecked ? 'bg-primary' : 'bg-dark'
                                }`}
                            ></div>
                            <div
                                className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${
                                    isChecked ? 'translate-x-full' : ''
                                }`}
                            ></div>
                        </div>
                    </label>
                    <span>Case Sensitive</span>
                </div>

                <p className="text-sm text-gray-500">
                    If case sensitivity is enabled, the user's answer must
                    exactly match the correct answer. If disabled, alternative
                    correct answers with different capitalization will also be
                    accepted.
                </p>
            </div>
        </div>
    );
}
