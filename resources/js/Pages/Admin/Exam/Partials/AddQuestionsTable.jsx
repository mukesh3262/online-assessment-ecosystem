import Table from '@/Components/Admin/CustomTable/Table';
import Checkbox from '@/Components/Admin/Form/Checkbox';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import { getFilters } from '@/helpers/crudHelper';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Link } from '@inertiajs/react';
import debounce from 'lodash.debounce';
import { useCallback, useMemo, useState } from 'react';
import { useQuestions } from '../useQuestions';

export default function AddQuestionsTable({
    selectedQuestions,
    onQuestionSelect,
    onSelectAllQuestions,
    setPreviewQuestion = () => {},
    setIsPreview = () => {},
}) {
    // state for questions
    const [questionFilters, setQuestionFilters] = useState({
        sort: { id: 'desc' },
        filters: [{ column: 'status', value: 'approved' }],
        columnFilter: true,
        offset: 10,
        page: 1,
    });

    // fetch questions list hook
    const {
        isLoading: isLoadingQuestions,
        listQuestions: {
            questions,
            pagination: questionPagination,
            filterOptions: questionFilterOptions,
        },
    } = useQuestions(questionFilters);

    const questionCols = useMemo(
        () => [
            {
                field: 'id',
                title: '#',
                sort: false,
                filter: true,
                type: 'checkbox',
            },
            {
                field: 'code',
                title: 'Question Code',
                sort: false,
                filter: true,
                type: 'string',
            },
            {
                field: 'question',
                title: 'Question Title',
                sort: false,
                filter: true,
                type: 'string',
            },
            {
                field: 'type',
                title: 'Type',
                sort: false,
                filter: true,
                type: 'select',
                value: '',
                filterOptions: questionFilterOptions?.questionTypes,
            },
            {
                field: 'tags',
                title: 'Tags',
                sort: false,
                filter: true,
                type: 'string',
            },
            {
                field: 'action',
                title: 'Action',
                sort: false,
                filter: false,
                headerClass: 'justify-center',
            },
        ],
        [questionFilterOptions?.questionTypes],
    );

    const debouncedFilterChange = useMemo(
        () =>
            debounce((value, index) => {
                const column = questionCols[index].field;

                const filters = getFilters(
                    questionFilters.filters,
                    column,
                    value,
                );
                setQuestionFilters((prev) => ({ ...prev, filters }));
            }, 300),
        [questionCols, questionFilters.filters], // Only re-create debounce when these dependencies change
    );

    const handleQuestionFilterChange = useCallback(
        (value, index) => {
            debouncedFilterChange(value, index);
        },
        [debouncedFilterChange], // Only depends on the debounced function
    );

    const handleQuestionPageChange = (page) => {
        setQuestionFilters((prevFilters) => ({
            ...prevFilters,
            page: page,
        }));
    };

    return (
        <div className="mb-3">
            <InputLabel htmlFor="add_questions" value="Add Questions" />

            <Table
                data={questions}
                filters={questionFilters}
                headerData={questionCols}
                currentSort={questionFilters?.sort}
                offset={questionFilters?.offset}
                columnFilter={questionFilters?.columnFilter}
                handlePageChange={handleQuestionPageChange}
                handleFilterChange={handleQuestionFilterChange}
                handleSelectAll={(isChecked) => {
                    const filteredQuestions = questions.filter(
                        (item) =>
                            item.status.value === 'approved' && !item.disabled,
                    );

                    const questionIds = filteredQuestions.map(
                        (item) => item.id,
                    );
                    const questionDetails = filteredQuestions.map((item) => ({
                        id: item.id,
                        positive_marks: item.positive_marks,
                        question: item.question,
                    }));

                    onSelectAllQuestions(
                        questionIds,
                        questionDetails,
                        isChecked,
                    );
                }}
                isCheckedAll={questions
                    ?.filter(
                        (q) => q.status.value === 'approved' && !q.disabled,
                    )
                    .every((q) => selectedQuestions.includes(q.id))}
                pagination={questionPagination}
                isLoading={isLoadingQuestions}
            >
                <Table.Cell field="id">
                    {({ value, row }) => {
                        const disabled =
                            row.status.value === 'pending' ||
                            row.status.value === 'rejected';
                        return (
                            <Checkbox
                                name="exam_questions"
                                checked={selectedQuestions.includes(value)}
                                value={value}
                                className="form-checkbox"
                                onChange={(e) => {
                                    onQuestionSelect(
                                        e.target.value,
                                        e.target.checked,
                                        row.positive_marks,
                                        row.question,
                                    );
                                }}
                                disabled={disabled}
                            />
                        );
                    }}
                </Table.Cell>

                <Table.Cell field="question">
                    {({ value }) => (
                        <p
                            dangerouslySetInnerHTML={{
                                __html: value.substring(0, 50) + '...',
                            }}
                        ></p>
                    )}
                </Table.Cell>

                <Table.Cell field="type">
                    {({ value }) => value?.label || 'N/A'}
                </Table.Cell>

                <Table.Cell field="action">
                    {({ row }) => (
                        <Link
                            onClick={(e) => {
                                e.preventDefault();
                                setIsPreview((prev) => !prev);
                                setPreviewQuestion(row);
                            }}
                        >
                            <FontAwesomeIcon
                                icon="far fa-eye"
                                className="text-lg text-info"
                            />
                        </Link>
                    )}
                </Table.Cell>
            </Table>
        </div>
    );
}
