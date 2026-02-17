<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\AssessmentClass;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class SimpleStudentSeeder extends Seeder
{
    public function run()
    {
        // Get or create assessment classes
        $class12 = AssessmentClass::firstOrCreate(['name' => 'Class 12', 'description' => 'Class 12 students']);
        $droppers = AssessmentClass::firstOrCreate(['name' => 'Droppers', 'description' => 'Dropper students']);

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
            'Pandey', 'Shukla', 'Dixit', 'Dubey', 'Tripathi', 'Srivastava', 'Yadav', 'Thakur', 'Nair', 'Reddy'
        ];

        $schools = [
            'Delhi Public School', 'Kendriya Vidyalaya', 'DAV Public School', 'St. Xavier\'s High School',
            'Ryan International School', 'FIITJEE Integrated School', 'Narayana e-Techno School',
            'Sri Chaitanya Techno School', 'Akash International School', 'Allen House Public School'
        ];

        // Create 100 students
        for ($i = 0; $i < 100; $i++) {
            $isGirl = rand(0, 1);
            $firstName = $isGirl ? $girlNames[array_rand($girlNames)] : $boyNames[array_rand($boyNames)];
            $lastName = $lastNames[array_rand($lastNames)];
            $email = strtolower($firstName . '.' . $lastName . rand(100, 999)) . '@gmail.com';
            $username = strtolower($firstName . $lastName . rand(10, 99));
            
            User::create([
                'first_name' => $firstName,
                'last_name' => $lastName,
                'username' => $username,
                'email' => $email,
                'email_verified_at' => rand(0, 10) > 2 ? now()->subDays(rand(1, 90)) : null,
                'password' => Hash::make('student123'),
                'locale' => 'en',
                'isd_code' => '+91',
                'mobile' => rand(7000000000, 9999999999),
                'assessment_class' => rand(0, 1) ? $class12->id : $droppers->id,
                'school_name' => $schools[array_rand($schools)],
                'is_active' => rand(0, 20) > 1, // 95% active
                'profile_photo' => null,
                'email_otp' => null,
                'email_otp_expired_at' => null,
                'must_change_password' => false,
                'created_at' => now()->subDays(rand(0, 400)),
                'updated_at' => now()->subDays(rand(0, 30))
            ]);
        }

        $this->command->info('Created 100 student profiles with complete academic details!');
    }
}