<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Backend', 'Frontend', 'Bug', 'Melhoria', 'Documentação', 'Urgente'] as $description) {
            Category::firstOrCreate(['description' => $description]);
        }
    }
}
