import React, { useCallback, useState } from 'react';

// Chemistry-specific components and tools
const ChemistryComponents = {
    elements: [
        // Common elements with their properties
        { symbol: 'H', name: 'Hydrogen', mass: 1.008, group: 'nonmetal' },
        { symbol: 'He', name: 'Helium', mass: 4.003, group: 'noble' },
        { symbol: 'Li', name: 'Lithium', mass: 6.94, group: 'alkali' },
        { symbol: 'Be', name: 'Beryllium', mass: 9.012, group: 'alkaline' },
        { symbol: 'B', name: 'Boron', mass: 10.81, group: 'metalloid' },
        { symbol: 'C', name: 'Carbon', mass: 12.01, group: 'nonmetal' },
        { symbol: 'N', name: 'Nitrogen', mass: 14.01, group: 'nonmetal' },
        { symbol: 'O', name: 'Oxygen', mass: 16.0, group: 'nonmetal' },
        { symbol: 'F', name: 'Fluorine', mass: 19.0, group: 'halogen' },
        { symbol: 'Ne', name: 'Neon', mass: 20.18, group: 'noble' },
        { symbol: 'Na', name: 'Sodium', mass: 22.99, group: 'alkali' },
        { symbol: 'Mg', name: 'Magnesium', mass: 24.31, group: 'alkaline' },
        { symbol: 'Al', name: 'Aluminum', mass: 26.98, group: 'metal' },
        { symbol: 'Si', name: 'Silicon', mass: 28.09, group: 'metalloid' },
        { symbol: 'P', name: 'Phosphorus', mass: 30.97, group: 'nonmetal' },
        { symbol: 'S', name: 'Sulfur', mass: 32.06, group: 'nonmetal' },
        { symbol: 'Cl', name: 'Chlorine', mass: 35.45, group: 'halogen' },
        { symbol: 'Ar', name: 'Argon', mass: 39.95, group: 'noble' },
        { symbol: 'K', name: 'Potassium', mass: 39.1, group: 'alkali' },
        { symbol: 'Ca', name: 'Calcium', mass: 40.08, group: 'alkaline' },
        { symbol: 'Fe', name: 'Iron', mass: 55.85, group: 'transition' },
        { symbol: 'Cu', name: 'Copper', mass: 63.55, group: 'transition' },
        { symbol: 'Zn', name: 'Zinc', mass: 65.38, group: 'transition' },
        { symbol: 'Br', name: 'Bromine', mass: 79.9, group: 'halogen' },
        { symbol: 'Ag', name: 'Silver', mass: 107.87, group: 'transition' },
        { symbol: 'I', name: 'Iodine', mass: 126.9, group: 'halogen' },
        { symbol: 'Au', name: 'Gold', mass: 196.97, group: 'transition' },
        { symbol: 'Hg', name: 'Mercury', mass: 200.59, group: 'transition' },
        { symbol: 'Pb', name: 'Lead', mass: 207.2, group: 'metal' },
    ],
    arrows: [
        { symbol: '→', latex: '\\rightarrow', name: 'Reaction Arrow' },
        { symbol: '⇌', latex: '\\rightleftharpoons', name: 'Equilibrium' },
        { symbol: '⇄', latex: '\\rightleftarrows', name: 'Reversible' },
        { symbol: '↑', latex: '\\uparrow', name: 'Gas Evolution' },
        { symbol: '↓', latex: '\\downarrow', name: 'Precipitate' },
        { symbol: '⟶', latex: '\\longrightarrow', name: 'Long Arrow' },
    ],
    charges: [
        { display: '⁺', latex: '^{+}', name: 'Positive charge' },
        { display: '⁻', latex: '^{-}', name: 'Negative charge' },
        { display: '²⁺', latex: '^{2+}', name: '2+ charge' },
        { display: '²⁻', latex: '^{2-}', name: '2- charge' },
        { display: '³⁺', latex: '^{3+}', name: '3+ charge' },
        { display: '³⁻', latex: '^{3-}', name: '3- charge' },
    ],
    states: [
        { display: '(s)', latex: '_{(s)}', name: 'Solid' },
        { display: '(l)', latex: '_{(l)}', name: 'Liquid' },
        { display: '(g)', latex: '_{(g)}', name: 'Gas' },
        { display: '(aq)', latex: '_{(aq)}', name: 'Aqueous' },
    ],
    compounds: [
        { name: 'Water', formula: 'H_2O' },
        { name: 'Carbon Dioxide', formula: 'CO_2' },
        { name: 'Methane', formula: 'CH_4' },
        { name: 'Ammonia', formula: 'NH_3' },
        { name: 'Sulfuric Acid', formula: 'H_2SO_4' },
        { name: 'Sodium Chloride', formula: 'NaCl' },
        { name: 'Glucose', formula: 'C_6H_{12}O_6' },
        { name: 'Ethanol', formula: 'C_2H_5OH' },
        { name: 'Calcium Carbonate', formula: 'CaCO_3' },
        { name: 'Hydrochloric Acid', formula: 'HCl' },
        { name: 'Sodium Hydroxide', formula: 'NaOH' },
        { name: 'Benzene', formula: 'C_6H_6' },
    ],
};

// Molecular structure builder
const MoleculeBuilder = ({ onUpdate, currentFormula }) => {
    const [elements, setElements] = useState([]);
    const [bonds, setBonds] = useState([]);
    const [selectedTool, setSelectedTool] = useState('element');

    const addElement = (symbol) => {
        const newElement = {
            id: Date.now(),
            symbol,
            x: Math.random() * 200 + 50,
            y: Math.random() * 150 + 50,
            charge: 0,
            bonds: [],
        };
        setElements((prev) => [...prev, newElement]);
        updateFormula([...elements, newElement], bonds);
    };

    const updateFormula = (elemList, bondList) => {
        // Simple molecular formula generation
        const elementCounts = {};
        elemList.forEach((el) => {
            elementCounts[el.symbol] = (elementCounts[el.symbol] || 0) + 1;
        });

        const formula = Object.entries(elementCounts)
            .map(([symbol, count]) =>
                count > 1 ? `${symbol}_{${count}}` : symbol,
            )
            .join('');

        onUpdate(formula);
    };

    return (
        <div className="molecule-builder">
            <div className="mb-3">
                <div className="mb-2 text-sm font-medium text-gray-700">
                    Molecular Structure
                </div>
                <div className="mb-3 flex space-x-2">
                    <button
                        onClick={() => setSelectedTool('element')}
                        className={`rounded px-2 py-1 text-xs ${
                            selectedTool === 'element'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200'
                        }`}
                    >
                        Add Element
                    </button>
                    <button
                        onClick={() => setSelectedTool('bond')}
                        className={`rounded px-2 py-1 text-xs ${
                            selectedTool === 'bond'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200'
                        }`}
                    >
                        Add Bond
                    </button>
                    <button
                        onClick={() => {
                            setElements([]);
                            setBonds([]);
                            onUpdate('');
                        }}
                        className="rounded bg-red-200 px-2 py-1 text-xs text-red-700"
                    >
                        Clear
                    </button>
                </div>

                {selectedTool === 'element' && (
                    <div className="mb-3 grid grid-cols-6 gap-1">
                        {ChemistryComponents.elements
                            .slice(0, 18)
                            .map((element) => (
                                <button
                                    key={element.symbol}
                                    onClick={() => addElement(element.symbol)}
                                    className={`rounded border p-1 text-xs hover:bg-gray-50 ${
                                        element.group === 'alkali'
                                            ? 'bg-red-50'
                                            : element.group === 'alkaline'
                                              ? 'bg-orange-50'
                                              : element.group === 'transition'
                                                ? 'bg-yellow-50'
                                                : element.group === 'nonmetal'
                                                  ? 'bg-green-50'
                                                  : element.group === 'halogen'
                                                    ? 'bg-purple-50'
                                                    : element.group === 'noble'
                                                      ? 'bg-blue-50'
                                                      : 'bg-gray-50'
                                    }`}
                                    title={element.name}
                                >
                                    {element.symbol}
                                </button>
                            ))}
                    </div>
                )}

                {/* Simple molecule canvas */}
                <div className="relative h-32 overflow-hidden rounded border border-gray-300 bg-white">
                    {elements.length === 0 ? (
                        <div className="mt-12 text-center text-xs text-gray-500">
                            Click elements above to add them
                        </div>
                    ) : (
                        elements.map((element) => (
                            <div
                                key={element.id}
                                className="absolute flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border bg-gray-200 text-xs font-bold"
                                style={{ left: element.x, top: element.y }}
                                onClick={() => {
                                    // Simple interaction - remove element
                                    const newElements = elements.filter(
                                        (el) => el.id !== element.id,
                                    );
                                    setElements(newElements);
                                    updateFormula(newElements, bonds);
                                }}
                            >
                                {element.symbol}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

const ChemistryBuilder = ({
    onUpdate,
    initialValue = '',
    isMobile = false,
    fullInterface = false,
    showTools = false,
}) => {
    const [activeTab, setActiveTab] = useState('formula');
    const [currentFormula, setCurrentFormula] = useState(initialValue);
    const [reactionMode, setReactionMode] = useState(false);
    const [reactants, setReactants] = useState(['']);
    const [products, setProducts] = useState(['']);

    const insertComponent = (latex) => {
        setCurrentFormula((prev) => prev + latex);
        onUpdate(currentFormula + latex);
    };

    const buildReaction = useCallback(() => {
        const reactantStr = reactants.filter((r) => r.trim()).join(' + ');
        const productStr = products.filter((p) => p.trim()).join(' + ');
        const reaction = `${reactantStr} \\rightarrow ${productStr}`;
        setCurrentFormula(reaction);
        onUpdate(reaction);
    }, [reactants, products, onUpdate]);

    React.useEffect(() => {
        if (reactionMode) {
            buildReaction();
        }
    }, [reactionMode, buildReaction]);

    const addReactant = () => {
        setReactants((prev) => [...prev, '']);
    };

    const addProduct = () => {
        setProducts((prev) => [...prev, '']);
    };

    const updateReactant = (index, value) => {
        const newReactants = [...reactants];
        newReactants[index] = value;
        setReactants(newReactants);
    };

    const updateProduct = (index, value) => {
        const newProducts = [...products];
        newProducts[index] = value;
        setProducts(newProducts);
    };

    if (isMobile) {
        return (
            <div className="chemistry-builder-mobile p-2">
                {/* Mode selector */}
                <div className="mb-3 flex gap-2">
                    <button
                        onClick={() => {
                            setActiveTab('formula');
                            setReactionMode(false);
                        }}
                        className={`flex-1 rounded px-2 py-1 text-xs ${
                            activeTab === 'formula'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-200'
                        }`}
                    >
                        Formula
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('reaction');
                            setReactionMode(true);
                        }}
                        className={`flex-1 rounded px-2 py-1 text-xs ${
                            activeTab === 'reaction'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-200'
                        }`}
                    >
                        Reaction
                    </button>
                    <button
                        onClick={() => setActiveTab('molecule')}
                        className={`flex-1 rounded px-2 py-1 text-xs ${
                            activeTab === 'molecule'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-200'
                        }`}
                    >
                        Structure
                    </button>
                </div>

                {activeTab === 'formula' && (
                    <div>
                        {/* Quick elements */}
                        <div className="mb-2 grid grid-cols-6 gap-1">
                            {ChemistryComponents.elements
                                .slice(0, 12)
                                .map((element) => (
                                    <button
                                        key={element.symbol}
                                        onClick={() =>
                                            insertComponent(element.symbol)
                                        }
                                        className="rounded border border-green-200 bg-green-50 p-1 text-xs"
                                    >
                                        {element.symbol}
                                    </button>
                                ))}
                        </div>

                        {/* Charges and states */}
                        <div className="mb-2 flex flex-wrap gap-1">
                            {ChemistryComponents.charges.map((charge, idx) => (
                                <button
                                    key={idx}
                                    onClick={() =>
                                        insertComponent(charge.latex)
                                    }
                                    className="rounded border border-blue-200 bg-blue-50 px-2 py-1 text-xs"
                                >
                                    {charge.display}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-1">
                            {ChemistryComponents.states.map((state, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => insertComponent(state.latex)}
                                    className="rounded border border-yellow-200 bg-yellow-50 px-2 py-1 text-xs"
                                >
                                    {state.display}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'reaction' && (
                    <div>
                        <div className="mb-2 text-xs font-medium">
                            Build Chemical Reaction
                        </div>
                        <div className="space-y-2">
                            <div>
                                <div className="mb-1 text-xs text-gray-600">
                                    Reactants:
                                </div>
                                {reactants.map((reactant, idx) => (
                                    <div key={idx} className="mb-1 flex gap-1">
                                        <input
                                            type="text"
                                            value={reactant}
                                            onChange={(e) =>
                                                updateReactant(
                                                    idx,
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter reactant"
                                            className="flex-1 rounded border border-gray-300 px-2 py-1 text-xs"
                                        />
                                        {idx === reactants.length - 1 && (
                                            <button
                                                onClick={addReactant}
                                                className="rounded bg-green-200 px-2 py-1 text-xs"
                                            >
                                                +
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="text-center">→</div>

                            <div>
                                <div className="mb-1 text-xs text-gray-600">
                                    Products:
                                </div>
                                {products.map((product, idx) => (
                                    <div key={idx} className="mb-1 flex gap-1">
                                        <input
                                            type="text"
                                            value={product}
                                            onChange={(e) =>
                                                updateProduct(
                                                    idx,
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter product"
                                            className="flex-1 rounded border border-gray-300 px-2 py-1 text-xs"
                                        />
                                        {idx === products.length - 1 && (
                                            <button
                                                onClick={addProduct}
                                                className="rounded bg-green-200 px-2 py-1 text-xs"
                                            >
                                                +
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'molecule' && (
                    <MoleculeBuilder
                        onUpdate={onUpdate}
                        currentFormula={currentFormula}
                    />
                )}
            </div>
        );
    }

    // Desktop interface
    return (
        <div className="chemistry-builder">
            {(fullInterface || showTools) && (
                <div>
                    {/* Tab navigation */}
                    <div className="mb-4 flex space-x-3">
                        <button
                            onClick={() => {
                                setActiveTab('formula');
                                setReactionMode(false);
                            }}
                            className={`rounded-lg px-4 py-2 text-sm transition-colors ${
                                activeTab === 'formula'
                                    ? 'bg-green-100 font-medium text-green-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                            }`}
                        >
                            🧪 Formula Builder
                        </button>
                        <button
                            onClick={() => {
                                setActiveTab('reaction');
                                setReactionMode(true);
                            }}
                            className={`rounded-lg px-4 py-2 text-sm transition-colors ${
                                activeTab === 'reaction'
                                    ? 'bg-green-100 font-medium text-green-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                            }`}
                        >
                            ⚗️ Reaction Builder
                        </button>
                        <button
                            onClick={() => setActiveTab('molecule')}
                            className={`rounded-lg px-4 py-2 text-sm transition-colors ${
                                activeTab === 'molecule'
                                    ? 'bg-green-100 font-medium text-green-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                            }`}
                        >
                            🔬 Structure Builder
                        </button>
                    </div>

                    {activeTab === 'formula' && (
                        <div>
                            {/* Periodic table section */}
                            <div className="mb-6">
                                <h4 className="mb-3 text-sm font-semibold text-gray-700">
                                    Common Elements
                                </h4>
                                <div className="grid grid-cols-9 gap-2">
                                    {ChemistryComponents.elements
                                        .slice(0, 18)
                                        .map((element) => (
                                            <button
                                                key={element.symbol}
                                                onClick={() =>
                                                    insertComponent(
                                                        element.symbol,
                                                    )
                                                }
                                                className={`rounded-lg border p-2 text-sm transition-all hover:shadow-md ${
                                                    element.group === 'alkali'
                                                        ? 'border-red-200 bg-red-50 hover:bg-red-100'
                                                        : element.group ===
                                                            'alkaline'
                                                          ? 'border-orange-200 bg-orange-50 hover:bg-orange-100'
                                                          : element.group ===
                                                              'transition'
                                                            ? 'border-yellow-200 bg-yellow-50 hover:bg-yellow-100'
                                                            : element.group ===
                                                                'nonmetal'
                                                              ? 'border-green-200 bg-green-50 hover:bg-green-100'
                                                              : element.group ===
                                                                  'halogen'
                                                                ? 'border-purple-200 bg-purple-50 hover:bg-purple-100'
                                                                : element.group ===
                                                                    'noble'
                                                                  ? 'border-blue-200 bg-blue-50 hover:bg-blue-100'
                                                                  : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                                                }`}
                                                title={`${element.name} (${element.mass})`}
                                            >
                                                <div className="font-bold">
                                                    {element.symbol}
                                                </div>
                                                <div className="text-xs text-gray-600">
                                                    {element.mass}
                                                </div>
                                            </button>
                                        ))}
                                </div>
                            </div>

                            {/* Charges and oxidation states */}
                            <div className="mb-6">
                                <h4 className="mb-3 text-sm font-semibold text-gray-700">
                                    Charges & States
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {ChemistryComponents.charges.map(
                                        (charge, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() =>
                                                    insertComponent(
                                                        charge.latex,
                                                    )
                                                }
                                                className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm transition-colors hover:bg-blue-100"
                                                title={charge.name}
                                            >
                                                {charge.display}
                                            </button>
                                        ),
                                    )}
                                    {ChemistryComponents.states.map(
                                        (state, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() =>
                                                    insertComponent(state.latex)
                                                }
                                                className="rounded-lg border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm transition-colors hover:bg-yellow-100"
                                                title={state.name}
                                            >
                                                {state.display}
                                            </button>
                                        ),
                                    )}
                                </div>
                            </div>

                            {/* Common compounds */}
                            <div>
                                <h4 className="mb-3 text-sm font-semibold text-gray-700">
                                    Common Compounds
                                </h4>
                                <div className="grid grid-cols-2 gap-2">
                                    {ChemistryComponents.compounds.map(
                                        (compound, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() =>
                                                    insertComponent(
                                                        compound.formula,
                                                    )
                                                }
                                                className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-left transition-colors hover:bg-gray-100"
                                            >
                                                <div className="font-mono text-sm text-blue-600">
                                                    {compound.formula}
                                                </div>
                                                <div className="mt-1 text-xs text-gray-600">
                                                    {compound.name}
                                                </div>
                                            </button>
                                        ),
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'reaction' && (
                        <div>
                            <div className="mb-4">
                                <h4 className="mb-3 text-sm font-semibold text-gray-700">
                                    Chemical Reaction Builder
                                </h4>
                                <p className="text-xs text-gray-600">
                                    Build balanced chemical equations step by
                                    step
                                </p>
                            </div>

                            {/* Reaction arrows */}
                            <div className="mb-6">
                                <h5 className="mb-2 text-sm font-medium text-gray-700">
                                    Reaction Arrows
                                </h5>
                                <div className="flex flex-wrap gap-2">
                                    {ChemistryComponents.arrows.map(
                                        (arrow, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() =>
                                                    insertComponent(
                                                        ` ${arrow.latex} `,
                                                    )
                                                }
                                                className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm transition-colors hover:bg-green-100"
                                                title={arrow.name}
                                            >
                                                {arrow.symbol} {arrow.name}
                                            </button>
                                        ),
                                    )}
                                </div>
                            </div>

                            {/* Reaction builder interface */}
                            <div className="space-y-4">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Reactants
                                    </label>
                                    <div className="space-y-2">
                                        {reactants.map((reactant, idx) => (
                                            <div
                                                key={idx}
                                                className="flex gap-2"
                                            >
                                                <input
                                                    type="text"
                                                    value={reactant}
                                                    onChange={(e) =>
                                                        updateReactant(
                                                            idx,
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Enter reactant formula"
                                                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-green-500"
                                                />
                                                {idx ===
                                                    reactants.length - 1 && (
                                                    <button
                                                        onClick={addReactant}
                                                        className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700"
                                                    >
                                                        + Add
                                                    </button>
                                                )}
                                                {reactants.length > 1 && (
                                                    <button
                                                        onClick={() =>
                                                            setReactants(
                                                                (prev) =>
                                                                    prev.filter(
                                                                        (
                                                                            _,
                                                                            i,
                                                                        ) =>
                                                                            i !==
                                                                            idx,
                                                                    ),
                                                            )
                                                        }
                                                        className="rounded-lg bg-red-100 px-3 py-2 text-red-600 hover:bg-red-200"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="text-center text-2xl text-gray-400">
                                    →
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Products
                                    </label>
                                    <div className="space-y-2">
                                        {products.map((product, idx) => (
                                            <div
                                                key={idx}
                                                className="flex gap-2"
                                            >
                                                <input
                                                    type="text"
                                                    value={product}
                                                    onChange={(e) =>
                                                        updateProduct(
                                                            idx,
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Enter product formula"
                                                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-green-500"
                                                />
                                                {idx ===
                                                    products.length - 1 && (
                                                    <button
                                                        onClick={addProduct}
                                                        className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700"
                                                    >
                                                        + Add
                                                    </button>
                                                )}
                                                {products.length > 1 && (
                                                    <button
                                                        onClick={() =>
                                                            setProducts(
                                                                (prev) =>
                                                                    prev.filter(
                                                                        (
                                                                            _,
                                                                            i,
                                                                        ) =>
                                                                            i !==
                                                                            idx,
                                                                    ),
                                                            )
                                                        }
                                                        className="rounded-lg bg-red-100 px-3 py-2 text-red-600 hover:bg-red-200"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'molecule' && (
                        <div>
                            <div className="mb-4">
                                <h4 className="mb-2 text-sm font-semibold text-gray-700">
                                    Molecular Structure Builder
                                </h4>
                                <p className="text-xs text-gray-600">
                                    Create simple molecular structures
                                </p>
                            </div>

                            <MoleculeBuilder
                                onUpdate={onUpdate}
                                currentFormula={currentFormula}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ChemistryBuilder;
