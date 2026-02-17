import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useRef, useState } from 'react';
import TextInput from './TextInput';

const TagInput = ({ suggestions = [], tags, setTags, setTagError }) => {
    const [inputValue, setInputValue] = useState('');
    const [filteredSuggestions, setFilteredSuggestions] = useState([]);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (dropdownRef.current && highlightedIndex >= 0) {
            const highlightedItem =
                dropdownRef.current.children[highlightedIndex];
            if (highlightedItem) {
                highlightedItem.scrollIntoView({
                    block: 'nearest',
                    behavior: 'smooth',
                });
            }
        }
    }, [highlightedIndex]);

    const handleInputChange = (e) => {
        const value = e.target.value;
        setInputValue(value);
        setHighlightedIndex(-1);

        if (value) {
            setFilteredSuggestions(
                suggestions.filter((tag) =>
                    tag.toLowerCase().includes(value.toLowerCase()),
                ),
            );
        } else {
            setFilteredSuggestions([]);
        }
    };

    const addTag = (tag) => {
        const normalizedTag = tag.toLowerCase();

        if (tags.length >= 3) {
            setTagError('You can add a maximum of 3 tags.');
            return;
        }

        if (!tags.some((t) => t.toLowerCase() === normalizedTag)) {
            setTags([...tags, normalizedTag]);
            setTagError(''); // Clear error when a valid tag is added
        }

        setInputValue('');
        setFilteredSuggestions([]);
        setHighlightedIndex(-1);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); // Prevent form submission
            if (highlightedIndex >= 0) {
                addTag(filteredSuggestions[highlightedIndex]);
            } else if (inputValue.trim() !== '') {
                addTag(inputValue.trim());
            }
        } else if (e.key === 'ArrowDown') {
            setHighlightedIndex((prev) =>
                prev < filteredSuggestions.length - 1 ? prev + 1 : prev,
            );
        } else if (e.key === 'ArrowUp') {
            setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        }
    };

    const removeTag = (tagToRemove) => {
        setTags(tags.filter((tag) => tag !== tagToRemove));
        setTagError(''); // Clear error when a valid tag is added
    };

    return (
        <div className="relative w-full rounded-lg border bg-white p-2 shadow-md">
            <div className="flex flex-wrap items-center gap-2">
                {tags.map((tag) => (
                    <div
                        key={tag}
                        className="flex items-center rounded-full bg-blue-500 px-3 py-1 text-sm text-white"
                    >
                        {tag}
                        <button onClick={() => removeTag(tag)} className="ml-2">
                            <FontAwesomeIcon icon="fas fa-regular fa-circle-xmark" />
                        </button>
                    </div>
                ))}
                <TextInput
                    id="tags"
                    name="tags"
                    value={inputValue}
                    placeholder="Add a tag..."
                    isFocused={true}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    className="border-none"
                />
            </div>
            {filteredSuggestions.length > 0 && (
                <ul
                    ref={dropdownRef}
                    className="absolute left-0 z-10 mt-1 max-h-40 w-full overflow-y-auto rounded border bg-white shadow"
                >
                    {filteredSuggestions.map((suggestion, index) => (
                        <li
                            key={suggestion}
                            onClick={() => addTag(suggestion)}
                            className={`cursor-pointer p-2 hover:bg-gray-100 ${highlightedIndex === index ? 'bg-gray-200' : ''}`}
                        >
                            {suggestion}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default TagInput;
