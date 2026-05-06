<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\AdminQuestionController;
use App\Http\Controllers\Api\QuestionController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;

Route::get('/test', function () {
    return response()->json(['message' => 'API is working!']);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/guest-login', [AuthController::class, 'guestLogin']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

use App\Http\Controllers\Api\UserController;

// Admin Routes (Protected)
Route::group(['middleware' => ['auth:sanctum']], function () {
    Route::apiResource('admin/categories', CategoryController::class);
    Route::apiResource('admin/questions', AdminQuestionController::class);
    
    // User Management
    Route::get('admin/users', [UserController::class, 'index']);
    Route::put('admin/users/{id}/role', [UserController::class, 'updateRole']);
});


// Quiz Routes (Existing)
Route::get('/categories', [QuestionController::class, 'getCategories']);
Route::get('/quiz/questions', [QuestionController::class, 'getQuestions']);
Route::post('/quiz/submit', [QuestionController::class, 'submitAnswers']);
Route::get('/quiz/result/{id}', [QuestionController::class, 'getQuizResult']);
Route::get('/result/{id}', [QuestionController::class, 'getQuizResult']);
Route::get('/quiz/results/{id}', [QuestionController::class, 'getQuizResult']);

Route::apiResource('questions', QuestionController::class);