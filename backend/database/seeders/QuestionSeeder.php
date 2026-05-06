<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Question;
use App\Models\QuestionOption;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class QuestionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $category = Category::firstOrCreate(
            ['slug' => 'bahasa-jepang'],
            [
                'name'        => 'Bahasa Jepang',
                'description' => 'Quiz dasar Bahasa Jepang (Hiragana, Katakana, dan Kosakata)',
                'color'       => '#f97316',
                'icon'        => '🇯🇵'
            ]
        );

        // Soal 1
        $q1 = Question::create([
            'category_id'   => $category->id,
            'question_text' => 'Apa arti dari "Konnichiwa"?',
            'explanation'   => '"Konnichiwa" berarti "Halo" atau "Selamat siang"',
            'points'        => 10,
            'time_limit'    => 25,
        ]);

        QuestionOption::create(['question_id' => $q1->id, 'option_text' => 'Selamat pagi', 'is_correct' => false]);
        QuestionOption::create(['question_id' => $q1->id, 'option_text' => 'Halo / Selamat siang', 'is_correct' => true]);
        QuestionOption::create(['question_id' => $q1->id, 'option_text' => 'Selamat malam', 'is_correct' => false]);
        QuestionOption::create(['question_id' => $q1->id, 'option_text' => 'Terima kasih', 'is_correct' => false]);

        // Soal 2
        $q2 = Question::create([
            'category_id'   => $category->id,
            'question_text' => 'Apa bahasa Jepang dari "Terima kasih"?',
            'explanation'   => '"Arigatou" atau "Arigatou gozaimasu" berarti Terima kasih',
            'points'        => 10,
            'time_limit'    => 25,
        ]);

        QuestionOption::create(['question_id' => $q2->id, 'option_text' => 'Sayonara', 'is_correct' => false]);
        QuestionOption::create(['question_id' => $q2->id, 'option_text' => 'Arigatou', 'is_correct' => true]);
        QuestionOption::create(['question_id' => $q2->id, 'option_text' => 'Konnichiwa', 'is_correct' => false]);
        QuestionOption::create(['question_id' => $q2->id, 'option_text' => 'Gomennasai', 'is_correct' => false]);

        // Soal 3
        $q3 = Question::create([
            'category_id'   => $category->id,
            'question_text' => 'Apa arti dari "Sayonara"?',
            'explanation'   => '"Sayonara" berarti "Selamat tinggal"',
            'points'        => 10,
            'time_limit'    => 20,
        ]);

        QuestionOption::create(['question_id' => $q3->id, 'option_text' => 'Selamat datang', 'is_correct' => false]);
        QuestionOption::create(['question_id' => $q3->id, 'option_text' => 'Selamat tinggal', 'is_correct' => true]);
        QuestionOption::create(['question_id' => $q3->id, 'option_text' => 'Maaf', 'is_correct' => false]);
        QuestionOption::create(['question_id' => $q3->id, 'option_text' => 'Sampai jumpa lagi', 'is_correct' => false]);

        // Soal 4
        $q4 = Question::create([
            'category_id'   => $category->id,
            'question_text' => 'Bahasa Jepang dari "Nama saya adalah ..." adalah?',
            'explanation'   => 'Watashi no namae wa ... desu',
            'points'        => 15,
            'time_limit'    => 30,
        ]);

        QuestionOption::create(['question_id' => $q4->id, 'option_text' => 'Watashi wa ... desu', 'is_correct' => false]);
        QuestionOption::create(['question_id' => $q4->id, 'option_text' => 'Watashi no namae wa ... desu', 'is_correct' => true]);
        QuestionOption::create(['question_id' => $q4->id, 'option_text' => 'Anata wa ... desu', 'is_correct' => false]);
        QuestionOption::create(['question_id' => $q4->id, 'option_text' => 'Kore wa ... desu', 'is_correct' => false]);

        echo "✅ 4 Soal Bahasa Jepang berhasil dibuat!\n";
    }
}
