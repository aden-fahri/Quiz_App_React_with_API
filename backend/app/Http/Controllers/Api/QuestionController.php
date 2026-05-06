<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\QuizResult;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    // Pembuatan Akun Guest
    public function getCategories()
    {
        $categories = Category::where('is_active', true)->orderBy('name')->get();
        return response()->json(['success' => true, 'data' => $categories]);
    }

    public function getQuestions(Request $request)
    {
        $request->validate(['category_id' => 'required|exists:categories,id']);
        $limit = $request->limit ?? 5;

        $questions = Question::where('category_id', $request->category_id)
            ->where('is_active', true)
            ->with(['options' => fn($q) => $q->select('id', 'question_id', 'option_text')])
            ->inRandomOrder()
            ->limit($limit)
            ->get();

        $questions->each(fn($q) => $q->options->makeHidden('is_correct'));

        return response()->json([
            'success' => true,
            'category_id' => (int)$request->category_id,
            'total_questions' => $questions->count(),
            'data' => $questions
        ]);
    }

    public function submitAnswers(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'answers' => 'required|array',
            'time_taken' => 'nullable|integer'
        ]);

        $score = 0;
        $correctCount = 0;
        $details = [];

        // Fetch all questions with options in ONE query to avoid N+1
        $questionIds = array_keys($request->answers);
        $questions = Question::with('options')->whereIn('id', $questionIds)->get()->keyBy('id');

        foreach ($request->answers as $qId => $optId) {
            $question = $questions->get($qId);
            if (!$question) continue;

            $correctOpt = $question->options->where('is_correct', true)->first();
            $isCorrect = $correctOpt && $correctOpt->id == $optId;

            if ($isCorrect) {
                $correctCount++;
            }

            $details[] = [
                'question_id' => $qId,
                'chosen_option_id' => $optId,
                'is_correct' => $isCorrect,
                'points_earned' => $isCorrect ? ($question->points ?? 10) : 0
            ];
        }

        $total = count($questionIds);
        $percentage = $total > 0 ? round(($correctCount / $total) * 100) : 0;

        $result = QuizResult::create([
            'user_id' => null, // guest
            'category_id' => $request->category_id,
            'score' => $percentage, // Simpan sebagai persentase agar mudah ditampilkan
            'total_questions' => $total,
            'correct_answers' => $correctCount,
            'answers' => $details,
            'time_taken' => $request->time_taken
        ]);

        return response()->json([
            'success' => true,
            'result' => [
                'quiz_result_id' => $result->id,
                'score' => $score,
                'total_questions' => $total,
                'correct_answers' => $correctCount,
                'percentage' => round(($correctCount / $total) * 100, 1)
            ]
        ]);
    }

    public function getQuizResult($id)
    {
        $result = QuizResult::with('category')->find($id);
        if (!$result) return response()->json(['success' => false, 'message' => 'Not found'], 404);

        $answerData = $result->answers; // JSON array from DB
        $questionIds = collect($answerData)->pluck('question_id')->toArray();
        
        // Fetch all questions and options in ONE query
        $questions = Question::with('options')->whereIn('id', $questionIds)->get()->keyBy('id');

        $review = [];
        foreach ($answerData as $ans) {
            $q = $questions->get($ans['question_id']);
            if ($q) {
                $correct = $q->options->where('is_correct', true)->first();
                $review[] = [
                    'question_text' => $q->question_text,
                    'user_answer' => $q->options->firstWhere('id', $ans['chosen_option_id'])->option_text ?? '-',
                    'correct_answer' => $correct?->option_text,
                    'is_correct' => $ans['is_correct'],
                    'explanation' => $q->explanation
                ];
            }
        }

        return response()->json([
            'success' => true,
            'data' => [
                'score' => $result->score,
                'total_questions' => $result->total_questions,
                'correct_answers' => $result->correct_answers,
                'category_name' => $result->category?->name,
                'questions' => $review
            ]
        ]);
    }

    // CRUD pembuatan soal
    public function index()
    {
        $questions = Question::with(['category', 'options'])->latest()->paginate(10);
        return response()->json(['success' => true, 'data' => $questions]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'question_text' => 'required|string',
            'explanation' => 'nullable|string',
            'points' => 'integer|min:5',
            'options' => 'required|array|min:2',
            'options.*.option_text' => 'required|string',
            'options.*.is_correct' => 'required|boolean'
        ]);

        $question = Question::create($request->only(['category_id', 'question_text', 'explanation', 'points']));

        foreach ($request->options as $opt) {
            QuestionOption::create([
                'question_id' => $question->id,
                'option_text' => $opt['option_text'],
                'is_correct' => $opt['is_correct']
            ]);
        }

        $question->load('options');
        return response()->json(['success' => true, 'message' => 'Soal berhasil dibuat', 'data' => $question], 201);
    }

    public function show($id)
    {
        $question = Question::with(['category', 'options'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $question]);
    }

    public function update(Request $request, $id)
    {
        return response()->json(['success' => true, 'message' => 'Update berhasil (belum full)']);
    }

    public function destroy($id)
    {
        $question = Question::findOrFail($id);
        $question->delete();
        return response()->json(['success' => true, 'message' => 'Soal berhasil dihapus']);
    }
}