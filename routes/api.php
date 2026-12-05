<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;
use Illuminate\Support\Facades\Route;

/*
| Rotas públicas de autenticação
*/
Route::post('/register', [AuthController::class, 'register'])->name('auth.register');
Route::post('/login', [AuthController::class, 'login'])->name('auth.login')->middleware('throttle:10,1');

/*
| Rotas protegidas (exigem token Bearer do Sanctum)
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('auth.logout');
    Route::get('/me', [AuthController::class, 'me'])->name('auth.me');

    // Projetos do usuário autenticado
    Route::apiResource('projects', ProjectController::class);

    // Tarefas: listagem e criação dentro de um projeto; demais ações direto na tarefa
    Route::apiResource('projects.tasks', TaskController::class)
        ->only(['index', 'store'])
        ->shallow();
    Route::apiResource('tasks', TaskController::class)->only(['show', 'update', 'destroy']);
    Route::patch('/tasks/{task}/status', [TaskController::class, 'updateStatus'])->name('tasks.status');

    // Categorias (compartilhadas entre todos os usuários)
    Route::apiResource('categories', CategoryController::class);
});
