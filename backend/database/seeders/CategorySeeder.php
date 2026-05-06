<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Bahasa Indonesia',
                'slug' => 'Bahasa-Indonesia',
                'description' => 'Quiz pengetahuan umum dan pemahaman bahasa Indonesia',
                'color' => '#16b1f9',
                'icon' => '🌍'
            ],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }
    }
}
