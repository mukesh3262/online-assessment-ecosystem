<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Exception;
use App\Models\Country;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CountriesTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        try {

            DB::beginTransaction();
            Schema::disableForeignKeyConstraints();

            Country::truncate();

            $countriesJSON = resource_path('/assets/countries.json');
            $countriesJSON = collect(json_decode(file_get_contents($countriesJSON), true));

            foreach ($countriesJSON->chunk(20) as $countries) {
                
                foreach ($countries as $country) {
                    
                    Country::create([
                        'name' => $country['name'],
                        'code' => $country['iso3'],
                        'isd_code' => '+'.$country['phone_code'],
                        'is_active' => 1,
                    ]);
                }
            }

            Schema::enableForeignKeyConstraints();
            DB::commit();
            echo 'OK';
        } catch (Exception $e){
            DB::rollback();
            echo $e->getMessage();
        }
    }
}
