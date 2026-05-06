<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\QuizResult;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class QuizResultSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $category = Category::where('slug', 'bahasa-jepang')->first();

        if ($category) {
            QuizResult::create([
                'user_id' => null,
                'category_id' => $category->id,
                'score' => 30,
                'total_questions' => 4,
                'correct_answers' => 3,
                'answers' => [
                    [
                        'question_id' => 1,
                        'chosen_option_id' => 2,
                        'is_correct' => true,
                        'points_earned' => 10
                    ],
                    [
                        'question_id' => 2,
                        'chosen_option_id' => 6,
                        'is_correct' => true,
                        'points_earned' => 10
                    ],
                    [
                        'question_id' => 3,
                        'chosen_option_id' => 10,
                        'is_correct' => true,
                        'points_earned' => 10
                    ],
                    [
                        'question_id' => 4,
                        'chosen_option_id' => 13,
                        'is_correct' => false,
                        'points_earned' => 0
                    ]
                ],
                'time_taken' => 120
            ]);
        }
    }
}
