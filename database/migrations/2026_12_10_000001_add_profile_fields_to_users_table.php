<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Campos do perfil do usuário: data de nascimento, gênero e foto (ícone).
 * Todos são opcionais, para não quebrar os usuários que já existem.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->date('birth_date')->nullable()->after('email');
            $table->string('gender', 30)->nullable()->after('birth_date');
            $table->string('avatar_path')->nullable()->after('gender');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['birth_date', 'gender', 'avatar_path']);
        });
    }
};
