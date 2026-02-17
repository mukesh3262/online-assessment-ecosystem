<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Faq;

class FaqsTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faqs = [
            [
                'question' => 'How do I register for JEE Main 2025?',
                'answer' => 'To register for JEE Main 2025, visit the official NTA website during the registration period. Fill out the online application form, upload required documents, pay the application fee, and submit. Keep a copy of the confirmation page for your records.',
                'is_active' => 1,
            ],
            [
                'question' => 'What are the eligibility criteria for NEET 2025?',
                'answer' => 'Candidates must have completed 10+2 or equivalent with Physics, Chemistry, Biology/Biotechnology, and English. Minimum age should be 17 years as of December 31, 2025. There is no upper age limit. Candidates should have scored at least 50% marks (40% for SC/ST/OBC) in qualifying exam.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How many mock tests should I attempt before the actual exam?',
                'answer' => 'It is recommended to attempt at least 15-20 mock tests before the actual exam. Start with subject-wise tests and gradually move to full-length mock tests. Analyze your performance after each test and work on weak areas. Take at least 2-3 mock tests per week in the last month of preparation.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What is the exam pattern for JEE Main 2025?',
                'answer' => 'JEE Main consists of two papers: Paper 1 (B.E./B.Tech) and Paper 2A/2B (B.Arch/B.Planning). Paper 1 has 75 questions (25 each from Physics, Chemistry, Mathematics) for 300 marks. Duration is 3 hours. Questions are in MCQ format with some numerical answer type questions.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How is the NEET 2025 exam conducted?',
                'answer' => 'NEET is a pen and paper-based exam conducted for 3 hours. It has 180 questions (45 each from Physics, Chemistry, Botany, and Zoology) for 720 marks. Each correct answer gets 4 marks, incorrect answer gets -1 mark. The exam is held once a year in multiple languages.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What documents are required for JEE Main registration?',
                'answer' => 'Required documents include: 10th class certificate (for DOB), 12th class mark sheet, passport size photograph, signature, category certificate (if applicable), PwD certificate (if applicable), and address proof. All documents should be in prescribed format and size.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How can I improve my speed and accuracy in mock tests?',
                'answer' => 'To improve speed and accuracy: Practice regularly, learn shortcut methods, focus on conceptual clarity, attempt easy questions first, avoid guesswork, manage time effectively for each section, review and analyze mistakes, and maintain a question bank for revision.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What is the best strategy for negative marking in competitive exams?',
                'answer' => 'For negative marking: Attempt questions you are confident about, avoid random guessing, use elimination method for MCQs, skip questions if you are not 75% sure, prioritize accuracy over attempting all questions, and practice with negative marking in mock tests to build strategy.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How many attempts are allowed for JEE Main?',
                'answer' => 'There is no limit on the number of attempts for JEE Main. However, candidates can appear for JEE Main only after passing 12th class. The age limit has been removed, so candidates can appear multiple times based on their eligibility.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What subjects should I focus on for NEET Biology preparation?',
                'answer' => 'For NEET Biology: Focus equally on Botany and Zoology (45 questions each). Key topics include Human Physiology, Plant Physiology, Genetics, Ecology, Cell Biology, and Reproduction. Practice diagrams, learn scientific names, understand processes rather than rote learning.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How do I access my exam results and rank?',
                'answer' => 'Exam results are published on the official website. Log in using your registration number and password/DOB. Download the scorecard and rank letter. Results include marks, percentile, All India Rank, and category rank. Keep multiple copies for counseling process.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What is the difference between percentile and percentage?',
                'answer' => 'Percentage is the marks obtained out of total marks. Percentile indicates the percentage of candidates who scored below you. For example, 90 percentile means 90% candidates scored less than you. JEE Main results are declared in percentile format.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How can I prepare for Physics in JEE Main?',
                'answer' => 'For JEE Physics: Focus on conceptual understanding, practice numerical problems daily, remember important formulas, understand derivations, focus on mechanics and electrostatics (high weightage), solve previous year questions, and use diagrams for better understanding.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What are the important chapters in Chemistry for competitive exams?',
                'answer' => 'Important Chemistry chapters: Organic Chemistry (reactions, mechanisms), Physical Chemistry (equilibrium, thermodynamics), Inorganic Chemistry (d-block, p-block elements), Chemical Bonding, Atomic Structure, and Coordination Compounds. Balance all three branches equally.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How do I handle exam anxiety and stress?',
                'answer' => 'To manage exam stress: Maintain regular study schedule, practice meditation/breathing exercises, get adequate sleep, eat healthy food, take short breaks during study, stay positive, avoid comparison with others, and practice mock tests in exam-like conditions.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What is the counseling process after NEET results?',
                'answer' => 'NEET counseling is conducted by MCC for All India Quota seats and by state authorities for state quota seats. Process includes registration, choice filling, seat allotment, document verification, and fee payment. Multiple rounds are conducted based on seat availability.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How can I improve my Mathematics problem-solving skills?',
                'answer' => 'For Mathematics: Practice daily, understand concepts before solving problems, learn multiple approaches for same problem, focus on calculus and algebra, maintain a formula sheet, solve previous year questions, time yourself while solving, and review mistakes thoroughly.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What should I do on the day before the exam?',
                'answer' => 'Day before exam: Review important formulas and concepts, avoid studying new topics, get adequate sleep (7-8 hours), keep all required documents ready, check exam center location and route, eat light and healthy food, stay calm and confident.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'How do I choose the right medical college after NEET?',
                'answer' => 'Consider factors like: NIRF ranking, faculty quality, infrastructure, hospital facilities, fee structure, location, placement records, research opportunities, and recognition. Attend counseling sessions, visit college websites, and talk to current students or alumni for better insight.',
                'is_active' => 1,
                
                
            ],
            [
                'question' => 'What technical requirements do I need for online mock tests?',
                'answer' => 'Technical requirements: Stable internet connection, updated web browser (Chrome, Firefox, Safari), enable JavaScript and cookies, working webcam and microphone (for proctored tests), quiet environment, backup power source, and alternative internet connection if needed.',
                'is_active' => 1,
                
                
            ]
        ];

        foreach ($faqs as $faq) {
            Faq::create($faq);
        }

        $this->command->info('Created ' . count($faqs) . ' FAQs successfully!');
    }
}