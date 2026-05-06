<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Models\QuestionOption;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminQuestionController extends Controller
{
    public function index()
    {
        return response()->json(Question::with(['category', 'options'])->latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'question_text' => 'required|string',
            'explanation' => 'nullable|string',
            'points' => 'integer',
            'time_limit' => 'integer',
            'is_active' => 'boolean',
            'options' => 'required|array|min:2',
            'options.*.option_text' => 'required|string',
            'options.*.is_correct' => 'required|boolean'
        ]);

        return DB::transaction(function () use ($validated) {
            $question = Question::create([
                'category_id' => $validated['category_id'],
                'question_text' => $validated['question_text'],
                'explanation' => $validated['explanation'] ?? null,
                'points' => $validated['points'] ?? 10,
                'time_limit' => $validated['time_limit'] ?? 30,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            foreach ($validated['options'] as $option) {
                $question->options()->create([
                    'option_text' => $option['option_text'],
                    'is_correct' => $option['is_correct']
                ]);
            }

            return response()->json([
                'message' => 'Question and options created successfully',
                'data' => $question->load('options')
            ], 201);
        });
    }

    public function show(Question $question)
    {
        return response()->json($question->load(['category', 'options']));
    }

    public function update(Request $request, $id)
    {
        $question = Question::findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'sometimes|required|exists:categories,id',
            'question_text' => 'sometimes|required|string',
            'explanation' => 'nullable|string',
            'points' => 'integer',
            'time_limit' => 'integer',
            'is_active' => 'boolean',
            'options' => 'sometimes|required|array|min:2',
            'options.*.id' => 'nullable|exists:question_options,id',
            'options.*.option_text' => 'required|string',
            'options.*.is_correct' => 'required|boolean'
        ]);

        return DB::transaction(function () use ($validated, $question) {
            $question->update([
                'category_id'   => $validated['category_id'] ?? $question->category_id,
                'question_text' => $validated['question_text'] ?? $question->question_text,
                'explanation'   => $validated['explanation'] ?? $question->explanation,
                'points'        => $validated['points'] ?? $question->points,
                'time_limit'    => $validated['time_limit'] ?? $question->time_limit,
                'is_active'     => $validated['is_active'] ?? $question->is_active,
            ]);

            if (isset($validated['options'])) {
                // Get current option IDs from the request
                $currentOptionIds = collect($validated['options'])->pluck('id')->filter()->toArray();
                
                // Delete options that belong to this question but are not in the request
                $question->options()->whereNotIn('id', $currentOptionIds)->delete();

                foreach ($validated['options'] as $optionData) {
                    if (isset($optionData['id'])) {
                        // Update existing option
                        QuestionOption::where('id', $optionData['id'])
                            ->where('question_id', $question->id)
                            ->update([
                                'option_text' => $optionData['option_text'],
                                'is_correct' => $optionData['is_correct']
                            ]);
                    } else {
                        // Create new option
                        $question->options()->create([
                            'option_text' => $optionData['option_text'],
                            'is_correct' => $optionData['is_correct']
                        ]);
                    }
                }
            }

            return response()->json([
                'message' => 'Question updated successfully',
                'data' => $question->load('options')
            ]);
        });
    }

    public function destroy(Question $question)
    {
        $question->options()->delete();
        $question->delete();
        return response()->json(['message' => 'Question deleted successfully']);
    }
}
