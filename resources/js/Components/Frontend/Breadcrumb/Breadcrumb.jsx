const Breadcrumb = ({ items, className }) => {
    return (
        <div className={`bg-gray-25 py-2 lg:py-3 ${className}`}>
            <div className="custom-container">
                <nav aria-label="Breadcrumb">
                    <ol className="flex items-center space-x-1.5">
                        {items.map((item, index) => (
                            <li key={index} className="flex items-center">
                                {index > 0 && (
                                    <span className="icon-arrow-right-01 custom-icon mr-1.5 text-sm text-gray-300 sm:text-base"></span>
                                )}
                                {item.href ? (
                                    <a
                                        href={item.href}
                                        className="text-sm font-normal text-gray-400"
                                    >
                                        {item.label}
                                    </a>
                                ) : (
                                    <span className="cursor-default text-sm font-normal text-gray-300">
                                        {item.label}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>
                </nav>
            </div>
        </div>
    );
};

export default Breadcrumb;
