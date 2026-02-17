<?php

declare(strict_types=1);

namespace Database\Seeders;

use Database\Seeders\AdminsTableSeeder;
use Database\Seeders\ContentPagesTableSeeder;
use Database\Seeders\CountriesTableSeeder;
use Database\Seeders\PermissionsTableSeeder;
use Database\Seeders\RolesTableSeeder;
use Database\Seeders\SiteSettingsSeeder;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        /**
         * Required Seeders, After Fresh Migrations for Admin.
         */
        $this->call([
            PermissionsTableSeeder::class,
            RolesTableSeeder::class,
            AdminsTableSeeder::class,
            ContentPagesTableSeeder::class,
            CountriesTableSeeder::class,
            SubjectTableSeeder::class,
            SiteSettingsSeeder::class,
        ]);
    }
}
