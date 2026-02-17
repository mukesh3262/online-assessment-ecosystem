<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ComprehensiveStudentSeeder extends Seeder
{
    public function run()
    {
        // First names for boys and girls
        $boyNames = [
            'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
            'Shaurya', 'Atharv', 'Advait', 'Vedant', 'Kabir', 'Aryan', 'Yash', 'Harsh', 'Dev', 'Dhruv',
            'Karthik', 'Rohan', 'Nikhil', 'Aniket', 'Pranav', 'Rishabh', 'Tanvi', 'Akshat', 'Varun', 'Ansh',
            'Rudra', 'Shivansh', 'Arnav', 'Samarth', 'Parth', 'Virat', 'Om', 'Daksh', 'Kiaan', 'Veer',
            'Ayush', 'Aryan', 'Ishant', 'Karan', 'Manav', 'Naman', 'Ojas', 'Param', 'Rishit', 'Shlok'
        ];

        $girlNames = [
            'Saanvi', 'Diya', 'Aadhya', 'Kiara', 'Anika', 'Kavya', 'Ananya', 'Riya', 'Myra', 'Sara',
            'Advika', 'Prisha', 'Arya', 'Navya', 'Keya', 'Zara', 'Alisha', 'Pari', 'Reet', 'Siya',
            'Avni', 'Tanvi', 'Ishika', 'Rhea', 'Krisha', 'Mahika', 'Vanya', 'Aditi', 'Sia', 'Kashvi',
            'Anvi', 'Dhriti', 'Shanaya', 'Pihu', 'Mahi', 'Aarna', 'Naina', 'Ahana', 'Kimaya', 'Mishka',
            'Larisa', 'Janvi', 'Arshia', 'Khushi', 'Angel', 'Avika', 'Ira', 'Kanishka', 'Meera', 'Nyra'
        ];

        $lastNames = [
            'Sharma', 'Agarwal', 'Gupta', 'Singh', 'Kumar', 'Verma', 'Patel', 'Shah', 'Jain', 'Bansal',
            'Agrawal', 'Tiwari', 'Sinha', 'Joshi', 'Saxena', 'Mishra', 'Arora', 'Malhotra', 'Kapoor', 'Chopra',
            'Mittal', 'Goel', 'Soni', 'Bhasin', 'Khanna', 'Sethi', 'Aggarwal', 'Rastogi', 'Bhardwaj', 'Chandra',
            'Pandey', 'Shukla', 'Dixit', 'Dubey', 'Tripathi', 'Srivastava', 'Yadav', 'Thakur', 'Nair', 'Reddy',
            'Iyer', 'Krishnan', 'Menon', 'Pillai', 'Rao', 'Bhat', 'Hegde', 'Shetty', 'Desai', 'Mehta'
        ];

        $indianStates = [
            'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
            'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
            'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
            'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir'
        ];

        $cities = [
            'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Pune', 'Jaipur',
            'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad',
            'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik', 'Faridabad', 'Meerut', 'Rajkot',
            'Varanasi', 'Srinagar', 'Dhanbad', 'Jodhpur', 'Amritsar', 'Raipur', 'Allahabad', 'Coimbatore',
            'Jabalpur', 'Gwalior', 'Vijayawada', 'Madurai', 'Guwahati', 'Chandigarh', 'Kota', 'Mysore'
        ];

        $schools = [
            'Delhi Public School', 'Kendriya Vidyalaya', 'DAV Public School', 'St. Xavier\'s High School',
            'Ryan International School', 'FIITJEE Integrated School', 'Narayana e-Techno School',
            'Sri Chaitanya Techno School', 'Akash International School', 'Allen House Public School',
            'Resonance Eduventures School', 'Vibrant Academy School', 'Matrix High School',
            'Career Point School', 'Bansal Classes School', 'Aakash International School'
        ];

        $examTypes = ['JEE', 'NEET', 'Both JEE and NEET'];

        // Create 120 students
        for ($i = 0; $i < 120; $i++) {
            $isGirl = rand(0, 1);
            $firstName = $isGirl ? $girlNames[array_rand($girlNames)] : $boyNames[array_rand($boyNames)];
            $lastName = $lastNames[array_rand($lastNames)];
            $fullName = $firstName . ' ' . $lastName;
            $email = strtolower($firstName . '.' . $lastName . rand(100, 999)) . '@gmail.com';
            
            $state = $indianStates[array_rand($indianStates)];
            $city = $cities[array_rand($cities)];
            $school = $schools[array_rand($schools)] . ', ' . $city;
            
            // Create realistic academic data
            $class12Percentage = rand(7500, 9800) / 100; // 75% to 98%
            $class10Percentage = rand(8000, 9900) / 100; // 80% to 99%
            $targetExam = $examTypes[array_rand($examTypes)];
            
            User::create([
                'first_name' => $firstName,
                'last_name' => $lastName,
                'email' => $email,
                'email_verified_at' => rand(0, 10) > 2 ? now()->subDays(rand(1, 90)) : null,
                'password' => Hash::make('student123'),
                'phone' => '+91' . rand(7000000000, 9999999999),
                'parent_phone' => '+91' . rand(7000000000, 9999999999),
                'date_of_birth' => now()->subYears(rand(17, 19))->subDays(rand(0, 365)),
                'gender' => $isGirl ? 'Female' : 'Male',
                'address' => $this->generateAddress($city),
                'city' => $city,
                'state' => $state,
                'pincode' => rand(100000, 999999),
                'school_name' => $school,
                'class' => rand(0, 10) > 5 ? '12th' : '12th Passed',
                'board' => rand(0, 1) ? 'CBSE' : (rand(0, 1) ? 'ICSE' : 'State Board'),
                'class_12_percentage' => $class12Percentage,
                'class_10_percentage' => $class10Percentage,
                'target_exam' => $targetExam,
                'coaching_institute' => rand(0, 10) > 3 ? $this->getCoachingInstitute() : null,
                'preferred_language' => rand(0, 10) > 2 ? 'English' : 'Hindi',
                'father_name' => $this->getFatherName(),
                'mother_name' => $this->getMotherName(),
                'father_occupation' => $this->getOccupation(),
                'mother_occupation' => $this->getOccupation(),
                'annual_income' => rand(200000, 2000000), // 2L to 20L
                'category' => $this->getCategory(),
                'physically_handicapped' => rand(0, 100) > 95 ? true : false,
                'profile_photo' => null,
                'status' => rand(0, 20) > 1 ? 'active' : 'inactive', // 95% active
                'registration_date' => now()->subDays(rand(0, 365)),
                'last_login_at' => rand(0, 10) > 2 ? now()->subDays(rand(0, 30)) : null,
                'notes' => $this->generateStudentNotes($targetExam),
                'emergency_contact' => '+91' . rand(7000000000, 9999999999),
                'aspirations' => $this->getAspirations($targetExam),
                'created_at' => now()->subDays(rand(0, 400)),
                'updated_at' => now()->subDays(rand(0, 30))
            ]);
        }

        $this->command->info('Created 120 comprehensive student profiles with complete academic and personal details!');
    }

    private function generateAddress($city)
    {
        $areas = ['Sector', 'Colony', 'Nagar', 'Market', 'Road', 'Enclave', 'Extension', 'Phase'];
        $area = $areas[array_rand($areas)];
        $number = rand(1, 500);
        
        return "House No. {$number}, {$area} " . rand(1, 50) . ", {$city}";
    }

    private function getCoachingInstitute()
    {
        $institutes = [
            'FIITJEE', 'Allen Career Institute', 'Aakash Institute', 'Resonance', 'Narayana',
            'Sri Chaitanya', 'Vibrant Academy', 'Career Point', 'Bansal Classes', 'Matrix',
            'Kota Factory', 'Nucleus Education', 'PACE IIT & Medical', 'Rao IIT Academy',
            'TIME Institute', 'CATKing', 'T.I.M.E.', 'IMS Learning Resources'
        ];

        return $institutes[array_rand($institutes)];
    }

    private function getFatherName()
    {
        $names = [
            'Rajesh Kumar', 'Suresh Singh', 'Amit Sharma', 'Vinod Gupta', 'Rakesh Agarwal',
            'Manoj Verma', 'Ravi Patel', 'Sanjay Jain', 'Ashok Tiwari', 'Deepak Sinha',
            'Ramesh Joshi', 'Vijay Saxena', 'Prakash Mishra', 'Mukesh Arora', 'Anil Malhotra'
        ];

        return $names[array_rand($names)];
    }

    private function getMotherName()
    {
        $names = [
            'Sunita Sharma', 'Rekha Singh', 'Meera Gupta', 'Kavita Agarwal', 'Pooja Verma',
            'Neeta Patel', 'Sushma Jain', 'Kiran Tiwari', 'Mala Sinha', 'Usha Joshi',
            'Seema Saxena', 'Ritu Mishra', 'Bharti Arora', 'Nisha Malhotra', 'Asha Kapoor'
        ];

        return $names[array_rand($names)];
    }

    private function getOccupation()
    {
        $occupations = [
            'Government Employee', 'Private Employee', 'Business Owner', 'Teacher', 'Doctor',
            'Engineer', 'Lawyer', 'Bank Employee', 'Homemaker', 'Farmer', 'Shopkeeper',
            'Consultant', 'IT Professional', 'Sales Manager', 'Accountant', 'Retired'
        ];

        return $occupations[array_rand($occupations)];
    }

    private function getCategory()
    {
        $categories = ['General', 'OBC', 'SC', 'ST'];
        $weights = [40, 35, 15, 10]; // Realistic distribution
        
        $rand = rand(1, 100);
        if ($rand <= 40) return 'General';
        if ($rand <= 75) return 'OBC';
        if ($rand <= 90) return 'SC';
        return 'ST';
    }

    private function generateStudentNotes($targetExam)
    {
        $notes = [
            'JEE' => [
                'Strong in Mathematics and Physics. Needs improvement in Chemistry organic reactions.',
                'Excellent analytical skills. Consistent performer in mock tests.',
                'Good problem-solving approach. Requires more practice in time management.',
                'Shows great potential in JEE Advanced level questions.',
                'Hardworking student with dedication towards engineering entrance.'
            ],
            'NEET' => [
                'Excellent in Biology. Strong grasp of human physiology and plant biology.',
                'Good memory retention for biological facts. Needs practice in Physics numericals.',
                'Consistent scorer in Chemistry. Shows interest in medical field.',
                'Dedicated towards medical entrance preparation. Regular in doubt sessions.',
                'Strong foundation in all subjects. Good exam temperament.'
            ],
            'Both JEE and NEET' => [
                'Versatile student preparing for both engineering and medical entrances.',
                'Good balance between conceptual understanding and application.',
                'Shows equal interest in both streams. Manages time effectively.',
                'Ambitious student with clear career goals in either field.',
                'Excellent academic record. Participates actively in discussions.'
            ]
        ];

        $targetNotes = $notes[$targetExam] ?? $notes['JEE'];
        return $targetNotes[array_rand($targetNotes)];
    }

    private function getAspirations($targetExam)
    {
        $aspirations = [
            'JEE' => [
                'Wants to join IIT for Computer Science Engineering',
                'Aspires to become a Software Engineer at top tech companies',
                'Dreams of joining NIT for Mechanical Engineering',
                'Interested in Electrical Engineering and renewable energy',
                'Wants to pursue Aerospace Engineering from IIT'
            ],
            'NEET' => [
                'Aspires to become a Doctor and serve in rural areas',
                'Wants to specialize in Cardiology',
                'Dreams of joining AIIMS for MBBS',
                'Interested in Pediatrics and child healthcare',
                'Wants to pursue research in medical field'
            ],
            'Both JEE and NEET' => [
                'Exploring both engineering and medical options',
                'Will decide based on entrance exam results',
                'Interested in Biomedical Engineering',
                'Considering both IIT and medical colleges',
                'Wants to contribute to healthcare technology'
            ]
        ];

        $targetAspirations = $aspirations[$targetExam] ?? $aspirations['JEE'];
        return $targetAspirations[array_rand($targetAspirations)];
    }
}