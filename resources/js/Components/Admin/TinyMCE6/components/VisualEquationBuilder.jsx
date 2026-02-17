import React, { useCallback, useState } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';

// Visual equation components
const EquationComponents = {
    basic: [
        {
            type: 'fraction',
            icon: '½',
            label: 'Fraction',
            latex: '\\frac{□}{□}',
            structure: { type: 'fraction', numerator: '', denominator: '' },
        },
        {
            type: 'sqrt',
            icon: '√',
            label: 'Square Root',
            latex: '\\sqrt{□}',
            structure: { type: 'sqrt', content: '' },
        },
        {
            type: 'power',
            icon: 'x²',
            label: 'Superscript',
            latex: '□^{□}',
            structure: { type: 'power', base: '', exponent: '' },
        },
        {
            type: 'subscript',
            icon: 'x₁',
            label: 'Subscript',
            latex: '□_{□}',
            structure: { type: 'subscript', base: '', index: '' },
        },
        {
            type: 'integral',
            icon: '∫',
            label: 'Integral',
            latex: '\\int_{□}^{□} □ d□',
            structure: {
                type: 'integral',
                lower: '',
                upper: '',
                integrand: '',
                variable: 'x',
            },
        },
        {
            type: 'sum',
            icon: '∑',
            label: 'Summation',
            latex: '\\sum_{□}^{□} □',
            structure: { type: 'sum', lower: '', upper: '', expression: '' },
        },
    ],
    matrices: [
        {
            type: 'matrix2x2',
            icon: '⌊⌈',
            label: '2×2 Matrix',
            latex: '\\begin{pmatrix} □ & □ \\\\ □ & □ \\end{pmatrix}',
            structure: {
                type: 'matrix',
                rows: 2,
                cols: 2,
                elements: ['', '', '', ''],
            },
        },
        {
            type: 'matrix3x3',
            icon: '⌊⌈',
            label: '3×3 Matrix',
            latex: '\\begin{pmatrix} □ & □ & □ \\\\ □ & □ & □ \\\\ □ & □ & □ \\end{pmatrix}',
            structure: {
                type: 'matrix',
                rows: 3,
                cols: 3,
                elements: ['', '', '', '', '', '', '', '', ''],
            },
        },
        {
            type: 'vector',
            icon: '⃗',
            label: 'Vector',
            latex: '\\vec{□}',
            structure: { type: 'vector', content: '' },
        },
    ],
};

// Draggable component from palette
const DraggableComponent = ({ component, isMobile }) => {
    const [{ isDragging }, drag] = useDrag(() => ({
        type: 'component',
        item: { component },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    }));

    return (
        <div
            ref={!isMobile ? drag : null}
            className={`cursor-pointer rounded-lg border-2 border-dashed border-gray-300 bg-white p-3 transition-all hover:border-blue-400 ${
                isDragging ? 'opacity-50' : ''
            }`}
            style={{ opacity: isDragging ? 0.5 : 1 }}
            onClick={
                isMobile
                    ? () => {
                          // For mobile, emit a custom event that the drop zone can listen to
                          const event = new CustomEvent(
                              'mobileComponentSelect',
                              {
                                  detail: { component },
                              },
                          );
                          document.dispatchEvent(event);
                      }
                    : undefined
            }
        >
            <div className="mb-1 text-center text-2xl">{component.icon}</div>
            <div className="text-center text-xs text-gray-600">
                {component.label}
            </div>
        </div>
    );
};

// Visual equation element
const EquationElement = ({
    element,
    onUpdate,
    onRemove,
    isSelected,
    onSelect,
}) => {
    const renderElement = () => {
        switch (element.type) {
            case 'fraction':
                return (
                    <div className="inline-block rounded border border-gray-300 bg-gray-50 p-2">
                        <div className="border-b border-gray-400 pb-1 text-center">
                            <input
                                type="text"
                                value={element.numerator}
                                onChange={(e) =>
                                    onUpdate({
                                        ...element,
                                        numerator: e.target.value,
                                    })
                                }
                                placeholder="numerator"
                                className="w-16 border-none bg-transparent text-center text-xs focus:bg-white focus:outline-none"
                            />
                        </div>
                        <div className="pt-1 text-center">
                            <input
                                type="text"
                                value={element.denominator}
                                onChange={(e) =>
                                    onUpdate({
                                        ...element,
                                        denominator: e.target.value,
                                    })
                                }
                                placeholder="denominator"
                                className="w-16 border-none bg-transparent text-center text-xs focus:bg-white focus:outline-none"
                            />
                        </div>
                    </div>
                );

            case 'sqrt':
                return (
                    <div className="inline-block rounded border border-gray-300 bg-gray-50 p-2">
                        <span className="text-lg">√</span>
                        <input
                            type="text"
                            value={element.content}
                            onChange={(e) =>
                                onUpdate({
                                    ...element,
                                    content: e.target.value,
                                })
                            }
                            placeholder="content"
                            className="ml-1 w-16 border-none bg-transparent text-center text-xs focus:bg-white focus:outline-none"
                        />
                    </div>
                );

            case 'power':
                return (
                    <div className="relative inline-block rounded border border-gray-300 bg-gray-50 p-2">
                        <input
                            type="text"
                            value={element.base}
                            onChange={(e) =>
                                onUpdate({ ...element, base: e.target.value })
                            }
                            placeholder="base"
                            className="w-12 border-none bg-transparent text-center text-xs focus:bg-white focus:outline-none"
                        />
                        <input
                            type="text"
                            value={element.exponent}
                            onChange={(e) =>
                                onUpdate({
                                    ...element,
                                    exponent: e.target.value,
                                })
                            }
                            placeholder="exp"
                            className="absolute -right-1 -top-1 w-8 border-none bg-transparent text-center text-xs focus:bg-white focus:outline-none"
                        />
                    </div>
                );

            case 'matrix':
                return (
                    <div className="inline-block rounded border border-gray-300 bg-gray-50 p-2">
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: `repeat(${element.cols}, 1fr)`,
                                gap: '4px',
                            }}
                        >
                            {element.elements.map((val, idx) => (
                                <input
                                    key={idx}
                                    type="text"
                                    value={val}
                                    onChange={(e) => {
                                        const newElements = [
                                            ...element.elements,
                                        ];
                                        newElements[idx] = e.target.value;
                                        onUpdate({
                                            ...element,
                                            elements: newElements,
                                        });
                                    }}
                                    className="w-8 rounded border border-gray-200 text-center text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                            ))}
                        </div>
                    </div>
                );

            default:
                return <div>Unknown element</div>;
        }
    };

    return (
        <div
            className={`relative m-1 inline-block ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
            onClick={() => onSelect(element.id)}
        >
            {renderElement()}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove(element.id);
                }}
                className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-red-500 text-xs text-white hover:bg-red-600"
            >
                ×
            </button>
        </div>
    );
};

// Drop zone for equation building
const EquationCanvas = ({
    elements,
    onAddElement,
    onUpdateElement,
    onRemoveElement,
    isMobile,
}) => {
    const [selectedElement, setSelectedElement] = useState(null);

    const [{ isOver }, drop] = useDrop(() => ({
        accept: 'component',
        drop: (item) => {
            const newElement = {
                id: Date.now(),
                ...item.component.structure,
            };
            onAddElement(newElement);
        },
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
    }));

    // Handle mobile component selection
    React.useEffect(() => {
        if (isMobile) {
            const handleMobileSelect = (event) => {
                const newElement = {
                    id: Date.now(),
                    ...event.detail.component.structure,
                };
                onAddElement(newElement);
            };

            document.addEventListener(
                'mobileComponentSelect',
                handleMobileSelect,
            );
            return () =>
                document.removeEventListener(
                    'mobileComponentSelect',
                    handleMobileSelect,
                );
        }
    }, [isMobile, onAddElement]);

    return (
        <div
            ref={!isMobile ? drop : null}
            className={`min-h-32 rounded-lg border-2 border-dashed p-4 transition-colors ${
                isOver
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 bg-white'
            }`}
        >
            {elements.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                    {isMobile
                        ? 'Tap components above to add them here'
                        : 'Drag and drop components here to build your equation'}
                </div>
            ) : (
                <div className="flex flex-wrap items-center">
                    {elements.map((element) => (
                        <EquationElement
                            key={element.id}
                            element={element}
                            onUpdate={(updated) =>
                                onUpdateElement(element.id, updated)
                            }
                            onRemove={onRemoveElement}
                            isSelected={selectedElement === element.id}
                            onSelect={setSelectedElement}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const VisualEquationBuilder = ({
    onUpdate,
    initialValue = '',
    isMobile = false,
    fullInterface = false,
    showPalette = false,
}) => {
    const [elements, setElements] = useState([]);
    const [activeCategory, setActiveCategory] = useState('basic');

    // Convert elements to LaTeX
    const generateLatex = useCallback((elementList) => {
        if (elementList.length === 0) return '';

        return elementList
            .map((element) => {
                switch (element.type) {
                    case 'fraction':
                        return `\\frac{${element.numerator || ''}}{${element.denominator || ''}}`;
                    case 'sqrt':
                        return `\\sqrt{${element.content || ''}}`;
                    case 'power':
                        return `${element.base || ''}^{${element.exponent || ''}}`;
                    case 'subscript':
                        return `${element.base || ''}_{${element.index || ''}}`;
                    case 'integral':
                        return `\\int_{${element.lower || ''}}^{${element.upper || ''}} ${element.integrand || ''} d${element.variable || 'x'}`;
                    case 'sum':
                        return `\\sum_{${element.lower || ''}}^{${element.upper || ''}} ${element.expression || ''}`;
                    case 'matrix':
                        const rows = [];
                        for (let i = 0; i < element.rows; i++) {
                            const row = [];
                            for (let j = 0; j < element.cols; j++) {
                                row.push(
                                    element.elements[i * element.cols + j] ||
                                        '',
                                );
                            }
                            rows.push(row.join(' & '));
                        }
                        return `\\begin{pmatrix} ${rows.join(' \\\\ ')} \\end{pmatrix}`;
                    case 'vector':
                        return `\\vec{${element.content || ''}}`;
                    default:
                        return '';
                }
            })
            .join(' ');
    }, []);

    // Update parent when elements change
    React.useEffect(() => {
        const latex = generateLatex(elements);
        onUpdate(latex);
    }, [elements, generateLatex, onUpdate]);

    const handleAddElement = (element) => {
        setElements((prev) => [...prev, element]);
    };

    const handleUpdateElement = (id, updated) => {
        setElements((prev) => prev.map((el) => (el.id === id ? updated : el)));
    };

    const handleRemoveElement = (id) => {
        setElements((prev) => prev.filter((el) => el.id !== id));
    };

    const clearAll = () => {
        setElements([]);
    };

    // Determine backend for drag and drop
    const backend = isMobile ? TouchBackend : HTML5Backend;

    return (
        <DndProvider backend={backend}>
            <div className="visual-equation-builder">
                {(fullInterface || showPalette) && (
                    <div className="mb-4">
                        {/* Category tabs */}
                        <div className="mb-3 flex space-x-2">
                            {Object.keys(EquationComponents).map((category) => (
                                <button
                                    key={category}
                                    onClick={() => setActiveCategory(category)}
                                    className={`rounded-md px-3 py-1 text-sm capitalize transition-colors ${
                                        activeCategory === category
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>

                        {/* Component palette */}
                        <div className="mb-4 grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-6">
                            {EquationComponents[activeCategory].map(
                                (component, idx) => (
                                    <DraggableComponent
                                        key={idx}
                                        component={component}
                                        isMobile={isMobile}
                                    />
                                ),
                            )}
                        </div>
                    </div>
                )}

                {/* Equation canvas */}
                <div className="mb-4">
                    <div className="mb-2 flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700">
                            Equation Builder
                        </label>
                        {elements.length > 0 && (
                            <button
                                onClick={clearAll}
                                className="text-xs text-red-600 hover:text-red-800"
                            >
                                Clear All
                            </button>
                        )}
                    </div>

                    <EquationCanvas
                        elements={elements}
                        onAddElement={handleAddElement}
                        onUpdateElement={handleUpdateElement}
                        onRemoveElement={handleRemoveElement}
                        isMobile={isMobile}
                    />
                </div>

                {/* Instructions */}
                <div className="rounded-lg bg-blue-50 p-3 text-xs text-gray-600">
                    <strong>How to use:</strong>
                    <ul className="ml-4 mt-1 list-disc">
                        <li>
                            {isMobile ? 'Tap' : 'Drag'} components into the
                            builder area
                        </li>
                        <li>Click on any component to fill in values</li>
                        <li>Use the × button to remove components</li>
                        <li>Components automatically convert to LaTeX</li>
                    </ul>
                </div>
            </div>
        </DndProvider>
    );
};

export default VisualEquationBuilder;
