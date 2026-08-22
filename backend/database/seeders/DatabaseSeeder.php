<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@steavkicks.shop'],
            [
                'name' => 'Store Admin',
                'password' => 'admin12345',
                'is_admin' => true,
            ]
        );

        $this->call(ProductSeeder::class);
        $this->call(SiteMediaSeeder::class);
    }
}
