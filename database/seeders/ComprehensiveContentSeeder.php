<?php

namespace Database\Seeders;

use App\Models\ContentPage;
use App\Models\Faq;
use App\Models\Banner;
use Illuminate\Database\Seeder;

class ComprehensiveContentSeeder extends Seeder
{
    public function run()
    {
        // Create Content Pages
        $this->createContentPages();

        // Create comprehensive FAQs
        $this->createComprehensiveFAQs();

        // Create banners
        $this->createBanners();

        $this->command->info('Created comprehensive content pages, FAQs, and banners for the platform!');
    }

    private function createContentPages()
    {
        $contentPages = [
            [
                'title' => 'About XamNow - Your JEE & NEET Preparation Partner',
                'slug' => 'about-us',
                'content' => '<h2>Welcome to XamNow</h2><p>XamNow is India\'s leading online platform for JEE and NEET preparation. We provide comprehensive mock tests, detailed analysis, and expert guidance to help students achieve their dreams of getting into top engineering and medical colleges.</p><h3>Our Mission</h3><p>To democratize quality education and make JEE & NEET preparation accessible to every aspirant across India, regardless of their geographical location or economic background.</p><h3>Why Choose XamNow?</h3><ul><li>10,000+ practice questions aligned with latest exam patterns</li><li>AI-powered performance analytics and personalized recommendations</li><li>Expert faculty with years of experience in competitive exam preparation</li><li>Real-time doubt resolution and mentor support</li><li>All-India ranking system to track your preparation level</li></ul>',
                'meta_title' => 'About XamNow - Premier JEE NEET Online Test Platform',
                'meta_description' => 'Learn about XamNow, India\'s top online platform for JEE and NEET preparation with expert guidance and comprehensive test series.',
            ],
            [
                'title' => 'JEE Preparation Guide - Complete Roadmap to Success',
                'slug' => 'jee-preparation-guide',
                'content' => '<h2>JEE Main & Advanced Preparation Strategy</h2><p>Joint Entrance Examination (JEE) is the gateway to India\'s premier engineering institutions. This comprehensive guide will help you navigate your JEE preparation journey.</p><h3>Understanding JEE Pattern</h3><p><strong>JEE Main:</strong> 75 questions (25 each from Physics, Chemistry, Mathematics) in 3 hours</p><p><strong>JEE Advanced:</strong> Two papers with 54 questions each, testing conceptual depth</p><h3>Subject-wise Preparation Tips</h3><h4>Physics</h4><ul><li>Focus on concept clarity before attempting problems</li><li>Practice numerical regularly for speed and accuracy</li><li>Important topics: Mechanics, Electricity & Magnetism, Modern Physics</li></ul><h4>Chemistry</h4><ul><li>Memorize important reactions and their mechanisms</li><li>Physical Chemistry requires strong mathematical foundation</li><li>Practice NCERT thoroughly for Inorganic Chemistry</li></ul><h4>Mathematics</h4><ul><li>Master basic concepts before moving to complex problems</li><li>Regular practice is key for speed and accuracy</li><li>Important topics: Calculus, Coordinate Geometry, Algebra</li></ul>',
                'meta_title' => 'JEE Preparation Guide 2024 - Complete Strategy & Tips',
                'meta_description' => 'Comprehensive JEE preparation guide with expert tips, study plans, and strategies for JEE Main and Advanced success.',
            ],
            [
                'title' => 'NEET Preparation Strategy - Medical Dreams Made Reality',
                'slug' => 'neet-preparation-guide',
                'content' => '<h2>NEET Preparation: Your Path to Medical Career</h2><p>National Eligibility Entrance Test (NEET) is the single gateway for admission to medical and dental colleges in India. With proper strategy and dedication, you can achieve your medical dreams.</p><h3>NEET Exam Pattern</h3><p>180 questions in 3 hours 20 minutes</p><ul><li>Physics: 45 questions (180 marks)</li><li>Chemistry: 45 questions (180 marks)</li><li>Biology: 90 questions (360 marks)</li></ul><h3>Subject-wise Preparation Strategy</h3><h4>Biology (Botany + Zoology)</h4><ul><li>Carries maximum weightage (50% of total marks)</li><li>NCERT is the bible - read thoroughly multiple times</li><li>Make detailed notes with diagrams</li><li>Focus on Human Physiology, Genetics, and Ecology</li></ul><h4>Chemistry</h4><ul><li>Organic Chemistry: Master reactions and mechanisms</li><li>Inorganic Chemistry: Memorize properties and exceptions</li><li>Physical Chemistry: Strong mathematical foundation required</li></ul><h4>Physics</h4><ul><li>Focus on conceptual understanding</li><li>Practice numerical problems daily</li><li>Important topics: Modern Physics, Optics, Electricity</li></ul>',
                'meta_title' => 'NEET Preparation Strategy 2024 - Complete Medical Entrance Guide',
                'meta_description' => 'Expert NEET preparation guide with study plans, subject-wise tips, and strategies to crack medical entrance exam.',
            ],
            [
                'title' => 'Study Materials & Resources - Everything You Need',
                'slug' => 'study-materials',
                'content' => '<h2>Comprehensive Study Resources</h2><p>Access to quality study materials is crucial for success in competitive exams. We provide curated resources to supplement your preparation.</p><h3>Recommended Books</h3><h4>For JEE:</h4><ul><li>Physics: HC Verma, DC Pandey, Resnick Halliday</li><li>Chemistry: OP Tandon, MS Chauhan, RC Mukherjee</li><li>Mathematics: RD Sharma, ML Khanna, Cengage Series</li></ul><h4>For NEET:</h4><ul><li>Biology: NCERT (Class 11 & 12), Trueman\'s Biology</li><li>Chemistry: NCERT + OP Tandon, MS Chauhan</li><li>Physics: NCERT + HC Verma, DC Pandey</li></ul><h3>Online Resources</h3><ul><li>Video lectures by expert faculty</li><li>Interactive doubt resolution sessions</li><li>Previous year question papers with solutions</li><li>Topic-wise practice tests</li><li>Performance analytics and improvement suggestions</li></ul>',
                'meta_title' => 'JEE NEET Study Materials - Books & Online Resources',
                'meta_description' => 'Complete list of recommended study materials, books, and online resources for JEE and NEET preparation.',
            ],
            [
                'title' => 'Success Stories - Dreams Turned Reality',
                'slug' => 'success-stories',
                'content' => '<h2>Inspiring Success Stories</h2><p>Read how our students achieved their dreams with dedication, smart preparation, and XamNow\'s guidance.</p><div class="success-story"><h3>Rahul Sharma - IIT Delhi CSE</h3><p>"XamNow\'s mock tests were incredibly close to the actual JEE pattern. The detailed analysis helped me identify my weak areas and improve systematically. The all-India ranking system motivated me to perform better each day."</p><p><strong>JEE Main Score:</strong> 99.8 percentile | <strong>JEE Advanced Rank:</strong> AIR 247</p></div><div class="success-story"><h3>Priya Patel - AIIMS Delhi MBBS</h3><p>"The biology question bank on XamNow was exceptional. Every question was NCERT-aligned and the explanations were crystal clear. The regular mock tests helped me build the stamina required for NEET."</p><p><strong>NEET Score:</strong> 685/720 | <strong>NEET Rank:</strong> AIR 156</p></div><div class="success-story"><h3>Aditya Kumar - IIT Bombay Mechanical</h3><p>"Coming from a small town, I had limited access to quality coaching. XamNow filled that gap perfectly. The mentor support and doubt resolution were game-changers for me."</p><p><strong>JEE Main:</strong> 99.9 percentile | <strong>JEE Advanced:</strong> AIR 89</p></div>',
                'meta_title' => 'JEE NEET Success Stories - Toppers Share Their Journey',
                'meta_description' => 'Read inspiring success stories of JEE and NEET toppers who achieved their dreams with XamNow preparation platform.',
            ]
        ];

        foreach ($contentPages as $page) {
            ContentPage::create([
                'title' => $page['title'],
                'slug' => $page['slug'],
                'content' => $page['content'],
                'meta_title' => $page['meta_title'],
                'meta_description' => $page['meta_description'],
                'meta_keywords' => 'JEE, NEET, online test, mock test, preparation, entrance exam',
                'status' => 'published',
                'featured_image' => null,
                'author_id' => 1,
                'published_at' => now()->subDays(rand(0, 30)),
                'created_at' => now()->subDays(rand(0, 60)),
                'updated_at' => now()->subDays(rand(0, 10))
            ]);
        }
    }

    private function createComprehensiveFAQs()
    {
        $faqCategories = [
            'General' => [
                [
                    'question' => 'What is XamNow and how does it help in JEE/NEET preparation?',
                    'answer' => 'XamNow is a comprehensive online platform designed specifically for JEE and NEET preparation. We offer mock tests that exactly match the official exam patterns, detailed performance analysis, expert doubt resolution, and personalized study recommendations. Our platform helps students identify their strengths and weaknesses, track their progress, and improve systematically.'
                ],
                [
                    'question' => 'How are XamNow mock tests different from other platforms?',
                    'answer' => 'Our mock tests are crafted by experienced faculty members who have deep understanding of JEE and NEET patterns. Each question is carefully vetted and aligned with the latest exam trends. We provide detailed explanations, difficulty-wise analysis, and topic-wise performance breakdowns that help students understand exactly where they stand.'
                ],
                [
                    'question' => 'Can I access XamNow from my mobile device?',
                    'answer' => 'Yes! XamNow is fully responsive and works seamlessly on all devices - desktop, laptop, tablet, and smartphone. You can take tests, review performance, and access study materials from anywhere, anytime. Our mobile interface is optimized for easy navigation during exams.'
                ]
            ],
            'Exams & Tests' => [
                [
                    'question' => 'How many mock tests are available for JEE and NEET?',
                    'answer' => 'We offer 50+ comprehensive mock tests for JEE Main, 30+ tests for JEE Advanced, and 60+ mock tests for NEET. Additionally, we have 200+ subject-wise tests and 500+ chapter-wise quick tests. New tests are added regularly to keep up with changing exam patterns.'
                ],
                [
                    'question' => 'Are the mock tests based on the latest exam pattern?',
                    'answer' => 'Absolutely! Our team continuously monitors official announcements from NTA and updates our mock tests accordingly. All tests follow the exact pattern, marking scheme, and difficulty level of the actual exams. We also include questions from recent exam trends and expected topics.'
                ],
                [
                    'question' => 'Can I retake a mock test?',
                    'answer' => 'Most of our mock tests allow only one attempt to simulate real exam conditions. However, practice tests and chapter-wise quizzes can be retaken multiple times. After completing a test, you can review all questions and explanations unlimited times.'
                ],
                [
                    'question' => 'How is the all-India ranking calculated?',
                    'answer' => 'Our all-India ranking is based on your performance compared to all other students who have taken the same test. We consider factors like total score, accuracy, time taken, and difficulty level of questions attempted. This gives you a realistic idea of where you stand among your peers.'
                ]
            ],
            'Performance & Analysis' => [
                [
                    'question' => 'What kind of performance analysis do you provide?',
                    'answer' => 'We provide comprehensive analysis including subject-wise performance, chapter-wise strengths and weaknesses, accuracy trends, time management analysis, difficulty-wise performance, and comparison with top performers. Our AI-powered system also provides personalized recommendations for improvement.'
                ],
                [
                    'question' => 'How can I track my improvement over time?',
                    'answer' => 'Your dashboard displays detailed progress charts showing score trends, accuracy improvements, subject-wise progress, and rank movements over time. You can filter data by time periods, subjects, or test types to get specific insights about your preparation journey.'
                ],
                [
                    'question' => 'Do you provide solutions and explanations for all questions?',
                    'answer' => 'Yes! Every question comes with detailed step-by-step solutions written by expert faculty. Explanations include multiple solving approaches, common mistakes to avoid, and tips for similar questions. For complex problems, we also provide conceptual background and formula derivations.'
                ]
            ],
            'Technical Support' => [
                [
                    'question' => 'What should I do if I face technical issues during a test?',
                    'answer' => 'If you encounter any technical issues during a test, immediately contact our 24/7 support team through the help chat or email support@xamnow.com. We have auto-save features that prevent loss of progress, and our team can restore your test session if needed.'
                ],
                [
                    'question' => 'What are the system requirements for taking tests?',
                    'answer' => 'XamNow works on any device with an internet connection and a modern web browser (Chrome, Firefox, Safari, Edge). We recommend a stable internet connection of at least 1 Mbps, updated browser, and JavaScript enabled for the best experience.'
                ],
                [
                    'question' => 'Is my data and progress saved automatically?',
                    'answer' => 'Yes, all your responses are automatically saved every few seconds during tests. Your performance data, test history, and progress reports are permanently stored in your account. You can access this data anytime, even years later.'
                ]
            ],
            'Subscription & Pricing' => [
                [
                    'question' => 'What are the different subscription plans available?',
                    'answer' => 'We offer flexible plans: Free Plan (limited tests), Basic Plan (₹999/month - full test series), Premium Plan (₹1999/month - tests + doubt resolution), and Ultimate Plan (₹2999/month - everything + personal mentor). Annual plans come with significant discounts.'
                ],
                [
                    'question' => 'Is there a free trial available?',
                    'answer' => 'Yes! We offer a 7-day free trial of our Premium Plan. You get access to all mock tests, performance analysis, and doubt resolution features. No credit card required for signup. You can cancel anytime during the trial period.'
                ],
                [
                    'question' => 'What payment methods do you accept?',
                    'answer' => 'We accept all major payment methods including credit cards, debit cards, net banking, UPI, and digital wallets. All payments are processed through secure, encrypted gateways. We also offer EMI options for annual plans.'
                ]
            ],
            'Study Support' => [
                [
                    'question' => 'Do you provide doubt resolution support?',
                    'answer' => 'Yes! Our Premium and Ultimate plan subscribers get access to expert doubt resolution. You can ask questions through text, images, or voice messages. Our subject experts respond within 2-4 hours with detailed explanations and additional practice problems.'
                ],
                [
                    'question' => 'Are study materials provided along with tests?',
                    'answer' => 'We provide formula sheets, important concept summaries, and quick revision notes for all subjects. Premium subscribers also get access to video solutions for complex problems and topic-wise strategy guides prepared by our expert faculty.'
                ],
                [
                    'question' => 'Can I get personalized study recommendations?',
                    'answer' => 'Absolutely! Based on your test performance, our AI system provides personalized study recommendations including topics to focus on, difficulty level adjustments, time management tips, and suggested practice schedules. Ultimate plan users also get personal mentor guidance.'
                ]
            ]
        ];

        foreach ($faqCategories as $category => $faqs) {
            foreach ($faqs as $faqData) {
                Faq::create([
                    'question' => $faqData['question'],
                    'answer' => $faqData['answer'],
                    'category' => $category,
                    'order' => 0,
                    'is_featured' => rand(0, 4) == 0, // 20% chance of being featured
                    'status' => 'published',
                    'views' => rand(10, 1000),
                    'helpful_votes' => rand(5, 100),
                    'created_by' => rand(1, 3),
                    'created_at' => now()->subDays(rand(0, 90)),
                    'updated_at' => now()->subDays(rand(0, 30))
                ]);
            }
        }
    }

    private function createBanners()
    {
        $banners = [
            [
                'title' => 'JEE Main 2024 - All India Mock Test Series',
                'subtitle' => 'Experience real exam pressure with our JEE Main mock tests',
                'description' => 'Join 50,000+ students in our comprehensive JEE Main test series. Get detailed analysis, all-India ranking, and expert guidance.',
                'cta_text' => 'Start Free Test',
                'cta_url' => '/exams/jee',
                'banner_type' => 'hero',
                'position' => 'homepage_hero'
            ],
            [
                'title' => 'NEET 2024 Preparation - Biology Master Series',
                'subtitle' => 'Master Biology with 5000+ NCERT aligned questions',
                'description' => 'Comprehensive NEET preparation with focus on Biology. Chapter-wise tests, detailed explanations, and performance tracking.',
                'cta_text' => 'Explore NEET Tests',
                'cta_url' => '/exams/neet',
                'banner_type' => 'promotional',
                'position' => 'homepage_secondary'
            ],
            [
                'title' => 'Free Mock Tests Weekend',
                'subtitle' => 'Access premium mock tests absolutely free',
                'description' => 'This weekend only - take any 3 premium mock tests for free. No hidden charges, no credit card required.',
                'cta_text' => 'Claim Free Tests',
                'cta_url' => '/free-weekend',
                'banner_type' => 'offer',
                'position' => 'sidebar'
            ],
            [
                'title' => 'Doubt Resolution by Experts',
                'subtitle' => '24/7 support from experienced faculty',
                'description' => 'Get your doubts resolved by IITians and NITians. Upload images, get detailed explanations within 2 hours.',
                'cta_text' => 'Ask Doubt Now',
                'cta_url' => '/doubt-resolution',
                'banner_type' => 'feature',
                'position' => 'footer_top'
            ]
        ];

        foreach ($banners as $bannerData) {
            Banner::create([
                'title' => $bannerData['title'],
                'subtitle' => $bannerData['subtitle'] ?? null,
                'description' => $bannerData['description'] ?? null,
                'image_url' => null, // Can be added later
                'cta_text' => $bannerData['cta_text'] ?? null,
                'cta_url' => $bannerData['cta_url'] ?? null,
                'banner_type' => $bannerData['banner_type'],
                'position' => $bannerData['position'],
                'start_date' => now()->subDays(rand(0, 30)),
                'end_date' => now()->addDays(rand(30, 90)),
                'priority' => rand(1, 10),
                'target_audience' => rand(0, 1) ? 'JEE Aspirants' : 'NEET Aspirants',
                'click_count' => rand(100, 5000),
                'impression_count' => rand(1000, 50000),
                'status' => 'active',
                'created_by' => rand(1, 3),
                'created_at' => now()->subDays(rand(0, 60)),
                'updated_at' => now()->subDays(rand(0, 15))
            ]);
        }
    }
}