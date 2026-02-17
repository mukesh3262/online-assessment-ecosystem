import Table from '@/Components/Admin/CustomTable/Table';
import { getFilters } from '@/helpers/crudHelper';
import { processDate } from '@/utils/admin/dateUtils';
import Tippy from '@tippyjs/react';
import DOMPurify from 'dompurify';
import debounce from 'lodash.debounce';
import { useCallback, useMemo, useState } from 'react';
import 'tippy.js/dist/tippy.css';
import { useHistories } from '../useHistories';

export default function AddExamHistoriesTable({ exam }) {
    // state for questions
    const [historyFilters, setHistoryFilters] = useState({
        sort: { id: 'desc' },
        filters: [],
        columnFilter: true,
        currentPage: 1,
        totalRecord: 0,
        offset: 10,
        page: 1,
    });

    // fetch questions list hook
    const {
        isLoading: isLoadingHistories,
        listHistories: {
            histories,
            pagination: pagination,
            examFieldEnum: examFieldEnum,
        },
    } = useHistories(exam, historyFilters);

    const cols = useMemo(
        () => [
            {
                field: 'code',
                title: 'Change ID',
                sort: false,
                filter: false,
                type: 'string',
            },
            {
                field: 'created_at',
                title: 'Change Date & Time',
                sort: false,
                filter: false,
                type: 'daterange',
            },
            {
                field: 'change_by.name',
                title: 'Changed By',
                sort: false,
                filter: false,
                type: 'string',
            },
            {
                field: 'field_changed',
                title: 'Modified Field/Action',
                sort: false,
                filter: false,
                type: 'select',
                value: '',
                filterOptions: examFieldEnum,
            },
            {
                field: 'old_value',
                title: 'Previous Value',
                sort: false,
                filter: false,
                type: 'string',
            },
            {
                field: 'new_value',
                title: 'New Value',
                sort: false,
                filter: false,
                type: 'string',
            },
        ],
        [examFieldEnum],
    );

    const debouncedFilterChange = useMemo(
        () =>
            debounce((value, index) => {
                const column = cols[index].field;
                const filters = getFilters(
                    historyFilters.filters,
                    column,
                    value,
                );
                setHistoryFilters((prev) => ({ ...prev, filters }));
                console.log('Filter updated');
            }, 300),
        [cols, historyFilters.filters], // Only re-create debounce when these dependencies change
    );

    const handleHistoryFilterChange = useCallback(
        (value, index) => {
            debouncedFilterChange(value, index);
        },
        [debouncedFilterChange], // Only depends on the debounced function
    );

    const handleExamHistoryPageChange = (page) => {
        setHistoryFilters((prevFilters) => ({
            ...prevFilters,
            page: page,
        }));
    };

    return (
        <div className="mb-3">
            <Table
                data={histories}
                filters={historyFilters}
                headerData={cols}
                currentSort={historyFilters?.sort}
                offset={historyFilters?.offset}
                columnFilter={historyFilters?.columnFilter}
                handleFilterChange={handleHistoryFilterChange}
                handlePageChange={handleExamHistoryPageChange}
                pagination={pagination}
                isLoading={isLoadingHistories}
            >
                <Table.Cell field="created_at">
                    {({ value }) => processDate(value)}
                </Table.Cell>

                <Table.Cell field="old_value">
                    {({ value }) => {
                        const sanitizedHtml = DOMPurify.sanitize(value);
                        const plainText = sanitizedHtml.replace(/<[^>]*>/g, '');
                        const truncatedText =
                            plainText.slice(0, 50) +
                            (plainText.length > 50 ? '...' : '');
                        return (
                            <div>
                                <Tippy content={plainText} placement="top">
                                    <span className="hover:cursor-help">
                                        {truncatedText}
                                    </span>
                                </Tippy>
                            </div>
                        );
                    }}
                </Table.Cell>

                <Table.Cell field="new_value">
                    {({ value }) => {
                        const sanitizedHtml = DOMPurify.sanitize(value);
                        const plainText = sanitizedHtml.replace(/<[^>]*>/g, '');
                        const truncatedText =
                            plainText.slice(0, 50) +
                            (plainText.length > 50 ? '...' : '');
                        return (
                            <div>
                                <Tippy content={plainText} placement="top">
                                    <span className="hover:cursor-help">
                                        {truncatedText}
                                    </span>
                                </Tippy>
                            </div>
                        );
                    }}
                </Table.Cell>

                <Table.Cell field="field_changed">
                    {({ value }) => value?.label}
                </Table.Cell>
            </Table>
        </div>
    );
}
