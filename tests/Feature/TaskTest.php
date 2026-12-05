<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Project $project;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->project = Project::factory()->for($this->user)->create();
        Sanctum::actingAs($this->user);
    }

    public function test_cria_tarefa_com_categorias(): void
    {
        $categorias = Category::factory(2)->create();

        $response = $this->postJson("/api/projects/{$this->project->id}/tasks", [
            'title' => 'Implementar login',
            'priority' => 'alta',
            'due_date' => now()->addWeek()->format('Y-m-d'),
            'category_ids' => $categorias->pluck('id')->all(),
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.title', 'Implementar login')
            ->assertJsonPath('data.status', 'pendente') // valor padrão
            ->assertJsonPath('data.priority', 'alta')
            ->assertJsonCount(2, 'data.categories');

        $this->assertDatabaseCount('category_task', 2);
    }

    public function test_validacao_da_tarefa(): void
    {
        $this->postJson("/api/projects/{$this->project->id}/tasks", [
            'title' => '',
            'status' => 'invalido',
            'priority' => 'urgentissima',
            'due_date' => now()->subDay()->format('Y-m-d'),
            'category_ids' => [999],
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'status', 'priority', 'due_date', 'category_ids.0']);
    }

    public function test_lista_tarefas_do_projeto_com_filtros(): void
    {
        $bug = Category::factory()->create(['description' => 'Bug']);

        Task::factory()->for($this->project)->create(['status' => 'pendente', 'priority' => 'alta'])
            ->categories()->attach($bug);
        Task::factory()->for($this->project)->create(['status' => 'concluida', 'priority' => 'alta']);
        Task::factory()->for($this->project)->create(['status' => 'pendente', 'priority' => 'baixa']);
        Task::factory()->create(); // tarefa de outro projeto

        $this->getJson("/api/projects/{$this->project->id}/tasks")->assertOk()->assertJsonCount(3, 'data');
        $this->getJson("/api/projects/{$this->project->id}/tasks?status=pendente")->assertJsonCount(2, 'data');
        $this->getJson("/api/projects/{$this->project->id}/tasks?priority=alta")->assertJsonCount(2, 'data');
        $this->getJson("/api/projects/{$this->project->id}/tasks?status=pendente&priority=alta")->assertJsonCount(1, 'data');
        $this->getJson("/api/projects/{$this->project->id}/tasks?category_id={$bug->id}")->assertJsonCount(1, 'data');
        $this->getJson("/api/projects/{$this->project->id}/tasks?status=xyz")->assertUnprocessable();
    }

    public function test_mostra_tarefa(): void
    {
        $task = Task::factory()->for($this->project)->create();

        $this->getJson("/api/tasks/{$task->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $task->id)
            ->assertJsonStructure(['data' => ['categories']]);
    }

    public function test_atualiza_tarefa_e_substitui_categorias(): void
    {
        [$a, $b, $c] = Category::factory(3)->create();
        $task = Task::factory()->for($this->project)->create();
        $task->categories()->attach([$a->id, $b->id]);

        $this->putJson("/api/tasks/{$task->id}", ['title' => 'Novo título', 'category_ids' => [$c->id]])
            ->assertOk()
            ->assertJsonPath('data.title', 'Novo título')
            ->assertJsonCount(1, 'data.categories')
            ->assertJsonPath('data.categories.0.id', $c->id);
    }

    public function test_atualizar_sem_category_ids_mantem_as_categorias(): void
    {
        $categoria = Category::factory()->create();
        $task = Task::factory()->for($this->project)->create();
        $task->categories()->attach($categoria);

        $this->putJson("/api/tasks/{$task->id}", ['priority' => 'baixa'])
            ->assertOk()
            ->assertJsonCount(1, 'data.categories');
    }

    public function test_altera_somente_o_status(): void
    {
        $task = Task::factory()->for($this->project)->create(['status' => 'pendente']);

        $this->patchJson("/api/tasks/{$task->id}/status", ['status' => 'em_andamento'])
            ->assertOk()
            ->assertJsonPath('data.status', 'em_andamento');

        $this->patchJson("/api/tasks/{$task->id}/status", ['status' => 'feito'])
            ->assertUnprocessable();
    }

    public function test_apaga_tarefa_e_vinculos(): void
    {
        $task = Task::factory()->for($this->project)->create();
        $task->categories()->attach(Category::factory()->create());

        $this->deleteJson("/api/tasks/{$task->id}")->assertNoContent();

        $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
        $this->assertDatabaseCount('category_task', 0);
    }

    public function test_nao_mexe_em_tarefas_de_outro_usuario(): void
    {
        $outroProjeto = Project::factory()->create();
        $outraTarefa = Task::factory()->for($outroProjeto)->create();

        $this->getJson("/api/projects/{$outroProjeto->id}/tasks")->assertForbidden();
        $this->postJson("/api/projects/{$outroProjeto->id}/tasks", ['title' => 'x'])->assertForbidden();
        $this->getJson("/api/tasks/{$outraTarefa->id}")->assertForbidden();
        $this->putJson("/api/tasks/{$outraTarefa->id}", ['title' => 'x'])->assertForbidden();
        $this->patchJson("/api/tasks/{$outraTarefa->id}/status", ['status' => 'concluida'])->assertForbidden();
        $this->deleteJson("/api/tasks/{$outraTarefa->id}")->assertForbidden();

        $this->assertDatabaseHas('tasks', ['id' => $outraTarefa->id, 'title' => $outraTarefa->title]);
    }
}
