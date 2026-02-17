<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Chapter;

class ChaptersTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // All chapters for JEE and NEET combined
        $chapters = [
            // Physics Chapters
            'Mechanics',
            'Thermodynamics',
            'Electrostatics',
            'Current Electricity',
            'Magnetic Effects of Electric Current',
            'Electromagnetic Induction',
            'Alternating Current',
            'Ray Optics and Optical Instruments',
            'Wave Optics',
            'Dual Nature of Radiation and Matter',
            'Atoms and Nuclei',
            'Electronic Devices',
            
            // Chemistry Chapters
            'Atomic Structure',
            'Chemical Bonding and Molecular Structure',
            'States of Matter',
            'Chemical Thermodynamics',
            'Chemical Equilibrium',
            'Ionic Equilibrium',
            'Redox Reactions',
            'Electrochemistry',
            'Chemical Kinetics',
            'Surface Chemistry',
            'General Principles of Metallurgy',
            'p-Block Elements',
            'd-Block and f-Block Elements',
            'Coordination Compounds',
            'Haloalkanes and Haloarenes',
            'Alcohols, Phenols and Ethers',
            'Aldehydes, Ketones and Carboxylic Acids',
            'Organic Compounds with Nitrogen',
            'Biomolecules',
            'Polymers',
            
            // Mathematics Chapters
            'Sets, Relations and Functions',
            'Complex Numbers and Quadratic Equations',
            'Matrices and Determinants',
            'Permutations and Combinations',
            'Mathematical Induction',
            'Binomial Theorem',
            'Sequences and Series',
            'Limit, Continuity and Differentiability',
            'Integral Calculus',
            'Differential Equations',
            'Coordinate Geometry',
            'Three Dimensional Geometry',
            'Vector Algebra',
            'Statistics and Probability',
            'Trigonometry',
            'Mathematical Reasoning',
            
            // Biology Chapters
            'The Living World',
            'Biological Classification',
            'Plant Kingdom',
            'Animal Kingdom',
            'Morphology of Flowering Plants',
            'Anatomy of Flowering Plants',
            'Structural Organisation in Animals',
            'Cell - The Unit of Life',
            'Cell Cycle and Cell Division',
            'Transport in Plants',
            'Mineral Nutrition',
            'Photosynthesis in Higher Plants',
            'Respiration in Plants',
            'Plant Growth and Development',
            'Digestion and Absorption',
            'Breathing and Exchange of Gases',
            'Body Fluids and Circulation',
            'Excretory Products and their Elimination',
            'Locomotion and Movement',
            'Neural Control and Coordination',
            'Chemical Coordination and Integration',
            'Reproduction in Organisms',
            'Sexual Reproduction in Flowering Plants',
            'Human Reproduction',
            'Reproductive Health',
            'Principles of Inheritance and Variation',
            'Molecular Basis of Inheritance',
            'Evolution',
            'Human Health and Disease',
            'Strategies for Enhancement in Food Production',
            'Microbes in Human Welfare',
            'Biotechnology - Principles and Processes',
            'Biotechnology and its Applications',
            'Organisms and Populations',
            'Ecosystem',
            'Biodiversity and Conservation',
            'Environmental Issues',
        ];

        // Create all chapters
        foreach ($chapters as $chapter) {
            Chapter::create([
                'name' => $chapter,
            ]);
        }

        $this->command->info('Created ' . count($chapters) . ' chapters successfully!');
    }
}