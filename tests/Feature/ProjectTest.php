<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProjectTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        Sanctum::actingAs($this->user);
    }

    public function test_lista_apenas_os_projetos_do_usuario(): void
    {
        Project::factory(2)->for($this->user)->create();
        Project::factory(3)->create(); // de outros usuários

        $this->getJson('/api/projects')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonStructure(['data', 'links', 'meta']);
    }

    public function test_cria_projeto(): void
    {
        $this->postJson('/api/projects', ['title' => 'Novo projeto', 'description' => 'Descrição'])
            ->assertCreated()
            ->assertJsonPath('data.title', 'Novo projeto')
            ->assertJsonPath('data.user_id', $this->user->id);

        $this->assertDatabaseHas('projects', ['title' => 'Novo projeto', 'user_id' => $this->user->id]);
    }

    public function test_criacao_exige_titulo(): void
    {
        $this->postJson('/api/projects', ['title' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title');
    }

    public function test_mostra_projeto_com_contagem_de_tarefas(): void
    {
        $project = Project::factory()->for($this->user)->has(Task::factory(3))->create();

        $this->getJson("/api/projects/{$project->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $project->id)
            ->assertJsonPath('data.tasks_count', 3);
    }

    public function test_atualiza_projeto(): void
    {
        $project = Project::factory()->for($this->user)->create();

        $this->putJson("/api/projects/{$project->id}", ['title' => 'Título novo'])
            ->assertOk()
            ->assertJsonPath('data.title', 'Título novo');
    }

    public function test_apagar_projeto_apaga_as_tarefas_em_cascata(): void
    {
        $project = Project::factory()->for($this->user)->has(Task::factory(2))->create();

        $this->deleteJson("/api/projects/{$project->id}")->assertNoContent();

        $this->assertDatabaseMissing('projects', ['id' => $project->id]);
        $this->assertDatabaseCount('tasks', 0);
    }

    public function test_nao_acessa_projeto_de_outro_usuario(): void
    {
        $outro = Project::factory()->create();

        $this->getJson("/api/projects/{$outro->id}")->assertForbidden();
        $this->putJson("/api/projects/{$outro->id}", ['title' => 'x'])->assertForbidden();
        $this->deleteJson("/api/projects/{$outro->id}")->assertForbidden();

        $this->assertDatabaseHas('projects', ['id' => $outro->id]);
    }

    public function test_projeto_inexistente_retorna_404(): void
    {
        $this->getJson('/api/projects/999')->assertNotFound();
    }
}
