<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Task\IndexTaskRequest;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Requests\Task\UpdateTaskStatusRequest;
use App\Http\Resources\TaskResource;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class TaskController extends Controller
{
    /**
     * Lista (paginado) as tarefas de um projeto.
     * Filtros opcionais: ?status=, ?priority=, ?category_id=
     */
    public function index(IndexTaskRequest $request, Project $project): AnonymousResourceCollection
    {
        $tasks = $project->tasks()
            ->with('categories')
            ->filter($request->validated())
            ->latest()
            ->paginate($this->perPage($request))
            ->withQueryString();

        return TaskResource::collection($tasks);
    }

    /**
     * Cria uma tarefa no projeto e vincula as categorias enviadas em "category_ids".
     */
    public function store(StoreTaskRequest $request, Project $project): JsonResponse
    {
        $data = $request->validated();

        $task = DB::transaction(function () use ($project, $data) {
            $task = $project->tasks()->create(Arr::except($data, 'category_ids'));
            $task->categories()->sync($data['category_ids'] ?? []);

            return $task;
        });

        return (new TaskResource($task->refresh()->load('categories')))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Mostra uma tarefa com suas categorias.
     */
    public function show(Task $task): TaskResource
    {
        Gate::authorize('view', $task);

        return new TaskResource($task->load('categories'));
    }

    /**
     * Atualiza a tarefa. Se "category_ids" for enviado, substitui as categorias.
     */
    public function update(UpdateTaskRequest $request, Task $task): TaskResource
    {
        $data = $request->validated();

        DB::transaction(function () use ($task, $data) {
            $task->update(Arr::except($data, 'category_ids'));

            if (array_key_exists('category_ids', $data)) {
                $task->categories()->sync($data['category_ids']);
            }
        });

        return new TaskResource($task->load('categories'));
    }

    /**
     * Altera somente o status da tarefa.
     */
    public function updateStatus(UpdateTaskStatusRequest $request, Task $task): TaskResource
    {
        $task->update($request->validated());

        return new TaskResource($task->load('categories'));
    }

    /**
     * Remove a tarefa (os vínculos na pivô são apagados em cascata).
     */
    public function destroy(Task $task): Response
    {
        Gate::authorize('delete', $task);

        $task->delete();

        return response()->noContent();
    }
}
