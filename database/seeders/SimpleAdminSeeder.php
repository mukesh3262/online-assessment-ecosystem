<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class SimpleAdminSeeder extends Seeder
{
    public function run()
    {
        // Get or create roles first
        $superAdminRole = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'admin']);
        $adminRole = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'admin']);
        $moderatorRole = Role::firstOrCreate(['name' => 'Moderator', 'guard_name' => 'admin']);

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

        // Create 48 admin users
        foreach ($indianNames as $index => $name) {
            $admin = Admin::create([
                'name' => $name,
                'email' => strtolower(str_replace(' ', '.', $name)) . '@xamnow.com',
                'password' => Hash::make('password123'),
                'mobile' => '+91' . rand(7000000000, 9999999999),
                'is_active' => rand(0, 10) > 1, // 90% active
                'locale' => 'en',
                'profile_photo' => null,
                'email_verified_at' => rand(0, 10) > 2 ? now()->subDays(rand(1, 90)) : null,
                'mobile_verified_at' => rand(0, 10) > 3 ? now()->subDays(rand(1, 60)) : null,
                'created_at' => now()->subDays(rand(0, 365)),
                'updated_at' => now()->subDays(rand(0, 30))
            ]);

            // Assign roles based on index
            if ($index < 2) {
                $admin->assignRole($superAdminRole);
            } elseif ($index < 15) {
                $admin->assignRole($adminRole);
            } else {
                $admin->assignRole($moderatorRole);
            }
        }

        $this->command->info('Created 48 admin users with roles and complete profiles!');
    }
}