<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class ComprehensiveAdminSeeder extends Seeder
{
    public function run()
    {
        // Get or create roles first
        $superAdminRole = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'admin']);
        $adminRole = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'admin']);
        $moderatorRole = Role::firstOrCreate(['name' => 'Moderator', 'guard_name' => 'admin']);
        $editorRole = Role::firstOrCreate(['name' => 'Content Editor', 'guard_name' => 'admin']);
        $analystRole = Role::firstOrCreate(['name' => 'Data Analyst', 'guard_name' => 'admin']);

        $indianNames = [
            'Rajesh Kumar Sharma', 'Priya Singh', 'Amit Kumar Gupta', 'Sneha Patel', 'Vikram Singh Rajput',
            'Kavita Sharma', 'Rohit Agarwal', 'Meera Nair', 'Anuj Verma', 'Deepika Rao',
            'Sanjay Kumar Jain', 'Pooja Mishra', 'Arjun Reddy', 'Ritu Bansal', 'Manish Tiwari',
            'Swati Joshi', 'Karan Malhotra', 'Neha Kapoor', 'Rahul Saxena', 'Simran Kaur',
            'Aditya Pandey', 'Preeti Agarwal', 'Suresh Chandra', 'Anita Sinha', 'Varun Mehta',
            'Shreya Dubey', 'Nitin Kumar', 'Richa Agarwal', 'Ashish Gupta', 'Tanvi Shah',
            'Mayank Jain', 'Divya Sharma', 'Gaurav Singh', 'Shweta Verma', 'Vishal Goel',
            'Nikita Arora', 'Harsh Vardhan', 'Kritika Agarwal', 'Abhishek Sharma', 'Riya Patel',
            'Sachin Kumar', 'Nidhi Gupta', 'Sumit Yadav', 'Pallavi Singh', 'Mohit Agarwal',
            'Aditi Sharma', 'Vivek Kumar', 'Sonali Jain'
        ];

        $departments = [
            'Academic Affairs', 'Technology', 'Content Development', 'Quality Assurance', 
            'Student Support', 'Marketing', 'Data Analytics', 'Operations', 'Finance',
            'Human Resources', 'Curriculum Planning', 'Assessment Design'
        ];

        $cities = [
            'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata',
            'Pune', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal',
            'Visakhapatnam', 'Pimpri-Chinchwad', 'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana',
            'Agra', 'Nashik', 'Faridabad', 'Meerut', 'Rajkot', 'Kalyan-Dombivali', 'Vasai-Virar',
            'Varanasi', 'Srinagar', 'Dhanbad', 'Jodhpur', 'Amritsar', 'Raipur', 'Allahabad',
            'Coimbatore', 'Jabalpur', 'Gwalior', 'Vijayawada', 'Madurai', 'Guwahati', 'Chandigarh'
        ];

        // Create 48 admin users
        foreach ($indianNames as $index => $name) {
            $firstName = explode(' ', $name)[0];
            $lastName = implode(' ', array_slice(explode(' ', $name), 1));
            
            $admin = Admin::create([
                'first_name' => $firstName,
                'last_name' => $lastName,
                'email' => strtolower(str_replace(' ', '.', $name)) . '@xamnow.com',
                'password' => Hash::make('password123'),
                'phone' => '+91' . rand(7000000000, 9999999999),
                'department' => $departments[array_rand($departments)],
                'city' => $cities[array_rand($cities)],
                'address' => $this->generateIndianAddress($cities[array_rand($cities)]),
                'date_of_birth' => now()->subYears(rand(25, 45))->subDays(rand(0, 365)),
                'joining_date' => now()->subDays(rand(30, 1095)), // Last 3 years
                'status' => rand(0, 10) > 1 ? 'active' : 'inactive', // 90% active
                'last_login_at' => rand(0, 10) > 3 ? now()->subDays(rand(0, 30)) : null,
                'profile_photo' => null,
                'bio' => $this->generateBio($departments[array_rand($departments)]),
                'emergency_contact' => '+91' . rand(7000000000, 9999999999),
                'employee_id' => 'EMP' . str_pad($index + 1001, 4, '0', STR_PAD_LEFT),
                'experience_years' => rand(2, 15),
                'education' => $this->getEducationLevel(),
                'created_at' => now()->subDays(rand(0, 365)),
                'updated_at' => now()->subDays(rand(0, 30))
            ]);

            // Assign roles based on index
            if ($index < 2) {
                $admin->assignRole($superAdminRole);
            } elseif ($index < 8) {
                $admin->assignRole($adminRole);
            } elseif ($index < 20) {
                $admin->assignRole($moderatorRole);
            } elseif ($index < 35) {
                $admin->assignRole($editorRole);
            } else {
                $admin->assignRole($analystRole);
            }
        }

        $this->command->info('Created 48 comprehensive admin users with roles and complete profiles!');
    }

    private function generateIndianAddress($city)
    {
        $areas = [
            'Sector', 'Colony', 'Nagar', 'Market', 'Road', 'Plaza', 'Complex', 'Enclave',
            'Extension', 'Phase', 'Block', 'Layout', 'Township', 'Society'
        ];
        
        $area = $areas[array_rand($areas)];
        $number = rand(1, 999);
        
        return "{$number} {$area} {$city}, {$city} - " . rand(100000, 999999);
    }

    private function generateBio($department)
    {
        $experiences = [
            'Academic Affairs' => 'Experienced in curriculum development and academic program management. Focused on enhancing student learning outcomes through innovative assessment strategies.',
            'Technology' => 'Full-stack developer with expertise in Laravel, React, and modern web technologies. Passionate about building scalable educational platforms.',
            'Content Development' => 'Subject matter expert with strong background in creating engaging educational content for JEE and NEET preparation.',
            'Quality Assurance' => 'Detail-oriented QA professional ensuring high-quality standards in educational content and platform functionality.',
            'Student Support' => 'Dedicated to providing exceptional student experience and support throughout their learning journey.',
            'Marketing' => 'Digital marketing specialist focused on reaching aspiring JEE and NEET students through targeted campaigns.',
            'Data Analytics' => 'Data-driven professional specializing in educational analytics and performance insights.',
            'Operations' => 'Operations expert ensuring smooth functioning of all academic and administrative processes.',
            'Finance' => 'Financial analyst managing budgets and financial planning for educational initiatives.',
            'Human Resources' => 'HR professional focused on talent acquisition and employee development in the education sector.',
            'Curriculum Planning' => 'Education specialist designing comprehensive curricula aligned with JEE and NEET requirements.',
            'Assessment Design' => 'Assessment expert creating reliable and valid test instruments for competitive exam preparation.'
        ];

        return $experiences[$department] ?? 'Experienced professional contributing to excellence in online education and student success.';
    }

    private function getEducationLevel()
    {
        $education = [
            'B.Tech in Computer Science',
            'M.Tech in Software Engineering',
            'M.Sc in Mathematics',
            'Ph.D in Physics',
            'MBA in Operations',
            'M.Ed in Educational Technology',
            'B.Sc in Chemistry',
            'M.A in English Literature',
            'B.E in Electronics',
            'M.Sc in Data Science'
        ];

        return $education[array_rand($education)];
    }
}