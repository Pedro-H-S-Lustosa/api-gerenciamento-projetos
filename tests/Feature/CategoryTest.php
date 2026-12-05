<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create());
    }

    public function test_lista_categorias(): void
    {
        Category::factory(3)->create();

        $this->getJson('/api/categories')->assertOk()->assertJsonCount(3, 'data');
    }

    public function test_cria_categoria(): void
    {
        $this->postJson('/api/categories', ['description' => 'Backend'])
            ->assertCreated()
            ->assertJsonPath('data.description', 'Backend');
    }

    public function test_descricao_e_obrigatoria_e_unica(): void
    {
        Category::factory()->create(['description' => 'Backend']);

        $this->postJson('/api/categories', ['description' => ''])->assertJsonValidationErrors('description');
        $this->postJson('/api/categories', ['description' => 'Backend'])->assertJsonValidationErrors('description');
    }

    public function test_atualiza_categoria(): void
    {
        $categoria = Category::factory()->create(['description' => 'Bug']);

        $this->putJson("/api/categories/{$categoria->id}", ['description' => 'Bug'])->assertOk();
        $this->putJson("/api/categories/{$categoria->id}", ['description' => 'Correção'])
            ->assertOk()
            ->assertJsonPath('data.description', 'Correção');
    }

    public function test_apagar_categoria_remove_vinculos_mas_mantem_tarefas(): void
    {
        $categoria = Category::factory()->create();
        $task = Task::factory()->create();
        $task->categories()->attach($categoria);

        $this->deleteJson("/api/categories/{$categoria->id}")->assertNoContent();

        $this->assertDatabaseHas('tasks', ['id' => $task->id]);
        $this->assertDatabaseCount('category_task', 0);
    }
}
