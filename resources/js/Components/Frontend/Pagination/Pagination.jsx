export default function Pagination({ pagination, onPageChange }) {
    if (!pagination || pagination.total <= pagination.per_page) return null; // Hide if only one page

    const { current_page, last_page, prev_page_url, next_page_url } =
        pagination;

    // Generate page numbers
    const pages = [];
    for (let i = 1; i <= last_page; i++) {
        pages.push(i);
    }

    return (
        <div className="flex flex-wrap justify-center gap-[8px] lg:justify-end">
            {/* Previous Button */}
            <button
                className={`group flex h-7 w-7 items-center justify-center rounded-md lg:h-8 lg:w-8 lg:rounded-lg ${
                    prev_page_url
                        ? 'bg-gray-25 hover:bg-blue-400'
                        : 'cursor-not-allowed bg-gray-200'
                }`}
                onClick={() => prev_page_url && onPageChange(current_page - 1)}
                disabled={!prev_page_url}
            >
                <span className="icon-arrow-left-01 custom-icon text-base text-gray-500 group-hover:text-white"></span>
            </button>

            {/* Page Numbers */}
            {pages.map((page) => (
                <button
                    key={page}
                    className={`flex h-7 w-7 items-center justify-center rounded-md text-base font-medium lg:h-8 lg:w-8 lg:rounded-lg ${
                        page === current_page
                            ? 'bg-blue-400 text-white'
                            : 'bg-gray-25 text-gray-500 hover:bg-blue-400 hover:text-white'
                    }`}
                    onClick={() => onPageChange(page)}
                >
                    {page}
                </button>
            ))}

            {/* Next Button */}
            <button
                className={`group flex h-7 w-7 items-center justify-center rounded-md lg:h-8 lg:w-8 lg:rounded-lg ${
                    next_page_url
                        ? 'bg-gray-25 hover:bg-blue-400'
                        : 'cursor-not-allowed bg-gray-200'
                }`}
                onClick={() => next_page_url && onPageChange(current_page + 1)}
                disabled={!next_page_url}
            >
                <span className="icon-arrow-right-01 custom-icon text-base text-gray-500 group-hover:text-white"></span>
            </button>
        </div>
    );
}
