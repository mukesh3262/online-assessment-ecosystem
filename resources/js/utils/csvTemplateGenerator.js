// CSV Template Generator Utility
// Generates various CSV templates for question imports

export const csvTemplates = {
    // Basic MCQ with 4 options template
    mcq4Options: {
        name: 'MCQ with 4 Options',
        description: 'Standard multiple choice questions with 4 answer options',
        headers: ['code', 'type', 'tags', 'subject', 'question', 'option_1', 'option_2', 'option_3', 'option_4', 'option_5', 'option_is_correct', 'solution', 'answer', 'answer_alternative', 'answer_case_sensitive'],
        rows: [
            ['PHY001', 'mcq', 'kinematics,physics,motion', 'Physics', 'What is the SI unit of velocity?', 'm/s', 'km/h', 'm/s²', 'N', '', '1', 'Velocity is displacement per unit time. SI unit is meters per second.', '', '', ''],
            ['PHY002', 'mcq', 'thermodynamics,heat', 'Physics', 'Which law states that energy cannot be created or destroyed?', "Newton's First Law", 'First Law of Thermodynamics', 'Second Law of Thermodynamics', 'Law of Conservation of Mass', '', '2', 'The First Law of Thermodynamics is the law of conservation of energy.', '', '', ''],
            ['', 'mcq', 'mechanics,force', 'Physics', 'What is the formula for force?', 'F = ma', 'F = mv', 'F = m/a', 'F = a/m', '', '1', 'Newton\'s second law: Force equals mass times acceleration.', '', '', '']
        ]
    },

    // MCQ with 5 options template
    mcq5Options: {
        name: 'MCQ with 5 Options',
        description: 'Multiple choice questions with 5 answer options for increased difficulty',
        headers: ['code', 'type', 'tags', 'subject', 'question', 'option_1', 'option_2', 'option_3', 'option_4', 'option_5', 'option_is_correct', 'solution', 'answer', 'answer_alternative', 'answer_case_sensitive'],
        rows: [
            ['CHEM001', 'mcq', 'organic,chemistry', 'Chemistry', 'Which is an alkane?', 'C2H4', 'C2H2', 'C2H6', 'C6H6', 'C3H6', '3', 'Alkanes have general formula CnH2n+2. C2H6 is ethane.', '', '', ''],
            ['CHEM002', 'mcq', 'periodic-table,elements', 'Chemistry', 'Which element has atomic number 6?', 'Oxygen', 'Nitrogen', 'Carbon', 'Boron', 'Fluorine', '3', 'Carbon has atomic number 6 and is in group 14.', '', '', ''],
            ['', 'mcq', 'acids,bases', 'Chemistry', 'Which of these is a strong acid?', 'CH3COOH', 'HCl', 'NH3', 'NaOH', 'H2CO3', '2', 'HCl (Hydrochloric acid) is a strong acid that completely dissociates in water.', '', '', '']
        ]
    },

    // Fill in the blanks template
    fillInBlanks: {
        name: 'Fill in the Blanks',
        description: 'Questions where students type the answer',
        headers: ['code', 'type', 'tags', 'subject', 'question', 'option_1', 'option_2', 'option_3', 'option_4', 'option_5', 'option_is_correct', 'solution', 'answer', 'answer_alternative', 'answer_case_sensitive'],
        rows: [
            ['MATH001', 'blanks', 'algebra,equations', 'Mathematics', 'The value of x in equation 2x + 4 = 10 is _____', '', '', '', '', '', '', 'Solve: 2x = 10 - 4 = 6, so x = 3', '3', 'three', 'No'],
            ['MATH002', 'blanks', 'geometry,shapes', 'Mathematics', 'A polygon with 5 sides is called a _____', '', '', '', '', '', '', 'A 5-sided polygon is a pentagon.', 'pentagon', 'Pentagon', 'No'],
            ['', 'blanks', 'trigonometry', 'Mathematics', 'sin(90°) = _____', '', '', '', '', '', '', 'The sine of 90 degrees equals 1.', '1', 'one', 'No']
        ]
    },

    // Multiple correct answers template
    multipleCorrect: {
        name: 'Multiple Correct Answers',
        description: 'MCQ questions where multiple options can be correct',
        headers: ['code', 'type', 'tags', 'subject', 'question', 'option_1', 'option_2', 'option_3', 'option_4', 'option_5', 'option_is_correct', 'solution', 'answer', 'answer_alternative', 'answer_case_sensitive'],
        rows: [
            ['BIO001', 'mcq', 'cell-biology,organelles', 'Biology', 'Which of the following are found in plant cells? (Select all)', 'Cell wall', 'Chloroplast', 'Mitochondria', 'Nucleus', '', '1,2,3,4', 'Plant cells have cell walls, chloroplasts, mitochondria, and nucleus.', '', '', ''],
            ['BIO002', 'mcq', 'genetics,dna', 'Biology', 'Which are nucleotide bases in DNA?', 'Adenine', 'Uracil', 'Thymine', 'Cytosine', 'Guanine', '1,3,4,5', 'DNA contains A, T, C, G. Uracil is found in RNA.', '', '', ''],
            ['', 'mcq', 'ecology,environment', 'Biology', 'Which are renewable resources?', 'Solar energy', 'Coal', 'Wind energy', 'Natural gas', 'Biomass', '1,3,5', 'Solar, wind, and biomass are renewable. Coal and natural gas are non-renewable.', '', '', '']
        ]
    },

    // Mixed question types template
    mixedTypes: {
        name: 'Mixed Question Types',
        description: 'Template with both MCQ and Fill in the Blanks questions',
        headers: ['code', 'type', 'tags', 'subject', 'question', 'option_1', 'option_2', 'option_3', 'option_4', 'option_5', 'option_is_correct', 'solution', 'answer', 'answer_alternative', 'answer_case_sensitive'],
        rows: [
            ['Q001', 'mcq', 'basics', 'Physics', 'What is acceleration?', 'Change in velocity', 'Rate of change of velocity', 'Speed', 'Force', '', '2', 'Acceleration is the rate of change of velocity with time.', '', '', ''],
            ['Q002', 'blanks', 'formulas', 'Physics', 'The formula for force is F = _____', '', '', '', '', '', '', "Newton's second law: Force = mass × acceleration", 'ma', 'm×a', 'No'],
            ['Q003', 'mcq', 'units', 'Physics', 'SI unit of energy is?', 'Watt', 'Joule', 'Newton', 'Pascal', '', '2', 'Joule (J) is the SI unit of energy.', '', '', ''],
            ['Q004', 'blanks', 'constants', 'Physics', 'Speed of light in vacuum is _____ m/s', '', '', '', '', '', '', 'Speed of light = 3×10^8 m/s', '3×10^8', '300000000', 'No']
        ]
    },

    // Math with LaTeX template
    mathWithLatex: {
        name: 'Mathematical Questions with LaTeX',
        description: 'Questions containing mathematical formulas using LaTeX notation',
        headers: ['code', 'type', 'tags', 'subject', 'question', 'option_1', 'option_2', 'option_3', 'option_4', 'option_5', 'option_is_correct', 'solution', 'answer', 'answer_alternative', 'answer_case_sensitive'],
        rows: [
            ['CALC001', 'mcq', 'calculus,derivatives', 'Mathematics', 'What is the derivative of $x^2$?', '$2x$', '$x$', '$x^2$', '$2x^2$', '', '1', 'Using power rule: $\\frac{d}{dx}(x^n) = nx^{n-1}$', '', '', ''],
            ['CALC002', 'blanks', 'integration', 'Mathematics', 'The integral of $2x$ is _____ + C', '', '', '', '', '', '', 'Using power rule for integration: $\\int x^n dx = \\frac{x^{n+1}}{n+1} + C$', '$x^2$', 'x^2', 'No'],
            ['', 'mcq', 'algebra,quadratic', 'Mathematics', 'Solutions of $x^2 - 5x + 6 = 0$ are:', '$x = 1, 2$', '$x = 2, 3$', '$x = -2, -3$', '$x = 1, 6$', '', '2', 'Factoring: $(x-2)(x-3) = 0$, so $x = 2$ or $x = 3$', '', '', '']
        ]
    },

    // Chemistry with subscripts/superscripts
    chemistryFormulas: {
        name: 'Chemistry with Formulas',
        description: 'Chemistry questions with chemical formulas and equations',
        headers: ['code', 'type', 'tags', 'subject', 'question', 'option_1', 'option_2', 'option_3', 'option_4', 'option_5', 'option_is_correct', 'solution', 'answer', 'answer_alternative', 'answer_case_sensitive'],
        rows: [
            ['CH001', 'mcq', 'stoichiometry,moles', 'Chemistry', 'How many moles of H<sub>2</sub>O are produced when 2 moles of H<sub>2</sub> react with O<sub>2</sub>?', '1 mole', '2 moles', '3 moles', '4 moles', '', '2', '2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O. 2 moles of H<sub>2</sub> produce 2 moles of water.', '', '', ''],
            ['CH002', 'blanks', 'ions,charges', 'Chemistry', 'The charge on sulfate ion (SO<sub>4</sub>) is _____', '', '', '', '', '', '', 'Sulfate ion has a charge of -2: SO<sub>4</sub><sup>2-</sup>', '2-', '-2', 'No'],
            ['', 'mcq', 'ph,acids', 'Chemistry', 'pH of 0.1M HCl solution is approximately:', '0', '1', '7', '13', '', '2', 'HCl is a strong acid. pH = -log[H<sup>+</sup>] = -log(0.1) = 1', '', '', '']
        ]
    },

    // Biology with diagrams references
    biologyComplex: {
        name: 'Biology Complex Questions',
        description: 'Biology questions with detailed explanations and diagram references',
        headers: ['code', 'type', 'tags', 'subject', 'question', 'option_1', 'option_2', 'option_3', 'option_4', 'option_5', 'option_is_correct', 'solution', 'answer', 'answer_alternative', 'answer_case_sensitive'],
        rows: [
            ['BIO101', 'mcq', 'photosynthesis,plants', 'Biology', 'In which part of chloroplast does light reaction occur?', 'Stroma', 'Thylakoid', 'Outer membrane', 'Inner membrane', 'Matrix', '2', 'Light reactions occur in thylakoid membranes where chlorophyll is located.', '', '', ''],
            ['BIO102', 'blanks', 'genetics,dna', 'Biology', 'DNA replication is _____ because each new DNA molecule contains one original strand', '', '', '', '', '', '', 'DNA replication is semi-conservative - each new double helix has one old and one new strand.', 'semi-conservative', 'semiconservative', 'No'],
            ['', 'mcq', 'cell-cycle,mitosis', 'Biology', 'During which phase do chromosomes align at cell equator?', 'Prophase', 'Metaphase', 'Anaphase', 'Telophase', 'Interphase', '2', 'In metaphase, chromosomes align at the metaphase plate (cell equator).', '', '', '']
        ]
    }
};

// Function to generate CSV content from template
export const generateCSVContent = (template) => {
    const rows = [template.headers, ...template.rows];
    return rows.map(row => row.map(cell => {
        // Escape commas and quotes in cell content
        if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
            return `"${cell.replace(/"/g, '""')}"`;
        }
        return cell;
    }).join(',')).join('\n');
};

// Function to download CSV file
export const downloadCSVTemplate = (templateKey) => {
    const template = csvTemplates[templateKey];
    if (!template) {
        console.error('Template not found:', templateKey);
        return;
    }

    const csvContent = generateCSVContent(template);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${templateKey}_template.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

// Function to validate CSV data against rules
export const validateCSVRow = (row, rowIndex) => {
    const errors = [];
    const warnings = [];

    // Check for double quotes
    Object.entries(row).forEach(([key, value]) => {
        if (value && value.includes('"')) {
            errors.push({
                row: rowIndex,
                column: key,
                message: `Column "${key}" contains double quotes which are not allowed`
            });
        }
    });

    // Validate question type
    if (row.type && !['mcq', 'blanks'].includes(row.type.toLowerCase())) {
        errors.push({
            row: rowIndex,
            column: 'type',
            message: 'Question type must be either "mcq" or "blanks"'
        });
    }

    // Validate MCQ specific fields
    if (row.type === 'mcq') {
        // Check for required options
        if (!row.option_1 || !row.option_2 || !row.option_3 || !row.option_4) {
            errors.push({
                row: rowIndex,
                column: 'options',
                message: 'MCQ questions require at least 4 options'
            });
        }

        // Check for correct option
        if (!row.option_is_correct) {
            errors.push({
                row: rowIndex,
                column: 'option_is_correct',
                message: 'MCQ questions must specify which option(s) are correct'
            });
        } else {
            // Validate correct option format
            const correctOptions = row.option_is_correct.split(',').map(o => o.trim());
            const invalidOptions = correctOptions.filter(o => !['1', '2', '3', '4', '5'].includes(o));
            if (invalidOptions.length > 0) {
                errors.push({
                    row: rowIndex,
                    column: 'option_is_correct',
                    message: `Invalid option numbers: ${invalidOptions.join(', ')}. Use 1-5 only.`
                });
            }
        }
    }

    // Validate Fill in Blanks specific fields
    if (row.type === 'blanks') {
        if (!row.answer) {
            errors.push({
                row: rowIndex,
                column: 'answer',
                message: 'Fill in the blanks questions require an answer'
            });
        }

        if (!row.answer_case_sensitive || !['Yes', 'No'].includes(row.answer_case_sensitive)) {
            errors.push({
                row: rowIndex,
                column: 'answer_case_sensitive',
                message: 'Case sensitive field must be either "Yes" or "No"'
            });
        }
    }

    // Check for required fields
    const requiredFields = ['type', 'tags', 'subject', 'question'];
    requiredFields.forEach(field => {
        if (!row[field] || row[field].trim() === '') {
            errors.push({
                row: rowIndex,
                column: field,
                message: `${field} is required`
            });
        }
    });

    // Warnings for best practices
    if (!row.solution) {
        warnings.push({
            row: rowIndex,
            column: 'solution',
            message: 'Consider adding a solution/explanation for better learning'
        });
    }

    if (!row.code) {
        warnings.push({
            row: rowIndex,
            column: 'code',
            message: 'No code provided - system will auto-generate one'
        });
    }

    return { errors, warnings };
};

// Helper function to parse CSV content
export const parseCSVContent = (content) => {
    const lines = content.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '') continue;
        
        const values = lines[i].split(',');
        const row = {};
        
        headers.forEach((header, index) => {
            row[header] = values[index] ? values[index].trim() : '';
        });
        
        data.push(row);
    }

    return { headers, data };
};