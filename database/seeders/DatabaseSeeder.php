<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Popula o banco com dados de exemplo.
     *
     * Usuário de teste: teste@example.com / senha: password
     */
    public function run(): void
    {
        $this->call(CategorySeeder::class);

        $categories = Category::all();

        $users = collect([
            User::factory()->create(['name' => 'Usuário Teste', 'email' => 'teste@example.com']),
        ])->merge(User::factory(2)->create());

        foreach ($users as $user) {
            Project::factory(2)
                ->for($user)
                ->has(Task::factory(5))
                ->create()
                ->each(fn (Project $project) => $project->tasks->each(
                    fn (Task $task) => $task->categories()->attach($categories->random(rand(1, 3))->pluck('id'))
                ));
        }
    }
}
