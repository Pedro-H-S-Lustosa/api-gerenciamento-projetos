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
     *
     * Pode ser rodado mais de uma vez: as categorias usam firstOrCreate e os
     * dados de exemplo só são criados se o usuário de teste ainda não existir.
     * Para zerar o banco e popular de novo: php artisan migrate:fresh --seed
     */
    public function run(): void
    {
        $this->call(CategorySeeder::class);

        if (User::where('email', 'teste@example.com')->exists()) {
            $this->command?->info('Dados de exemplo já existem. Use "php artisan migrate:fresh --seed" para recriar.');

            return;
        }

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
