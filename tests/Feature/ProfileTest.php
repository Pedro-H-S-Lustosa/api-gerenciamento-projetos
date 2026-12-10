<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    /** Imagem PNG de 1x1 pixel (não precisa da extensão GD para os testes) */
    private function fakeImage(string $name = 'foto.png'): UploadedFile
    {
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');

        return UploadedFile::fake()->createWithContent($name, $png);
    }

    public function test_usuario_atualiza_o_proprio_perfil(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/me', [
            'name' => 'Pedro Lustosa',
            'email' => 'novo@example.com',
            'birth_date' => '2000-05-20',
            'gender' => 'masculino',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Pedro Lustosa')
            ->assertJsonPath('data.email', 'novo@example.com')
            ->assertJsonPath('data.birth_date', '2000-05-20')
            ->assertJsonPath('data.gender', 'masculino');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'email' => 'novo@example.com',
            'gender' => 'masculino',
        ]);
    }

    public function test_perfil_pode_ser_atualizado_parcialmente_e_campos_limpos(): void
    {
        $user = User::factory()->create(['name' => 'Original', 'gender' => 'feminino']);
        Sanctum::actingAs($user);

        $this->putJson('/api/me', ['gender' => null])
            ->assertOk()
            ->assertJsonPath('data.name', 'Original')
            ->assertJsonPath('data.gender', null);
    }

    public function test_atualizacao_de_perfil_valida_os_campos(): void
    {
        User::factory()->create(['email' => 'ocupado@example.com']);
        Sanctum::actingAs(User::factory()->create());

        $this->putJson('/api/me', [
            'name' => '',
            'email' => 'ocupado@example.com',
            'birth_date' => now()->addDay()->format('Y-m-d'),
            'gender' => 'invalido',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'birth_date', 'gender']);
    }

    public function test_usuario_pode_manter_o_proprio_email(): void
    {
        $user = User::factory()->create(['email' => 'meu@example.com']);
        Sanctum::actingAs($user);

        $this->putJson('/api/me', ['email' => 'meu@example.com'])->assertOk();
    }

    public function test_perfil_exige_autenticacao(): void
    {
        $this->putJson('/api/me', ['name' => 'X'])->assertUnauthorized();
        $this->postJson('/api/me/avatar')->assertUnauthorized();
    }

    public function test_usuario_envia_troca_e_remove_a_foto(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $first = $this->post('/api/me/avatar', ['avatar' => $this->fakeImage()], ['Accept' => 'application/json'])
            ->assertOk()
            ->json('data.avatar_url');

        $this->assertStringStartsWith("/api/users/{$user->id}/avatar", $first);
        $firstPath = $user->refresh()->avatar_path;
        Storage::disk('local')->assertExists($firstPath);

        // A foto é pública para poder ser exibida em <img>
        $this->get("/api/users/{$user->id}/avatar")->assertOk();

        // Trocar a foto apaga a anterior
        $this->post('/api/me/avatar', ['avatar' => $this->fakeImage('nova.png')], ['Accept' => 'application/json'])
            ->assertOk();
        Storage::disk('local')->assertMissing($firstPath);

        // Remover a foto
        $this->deleteJson('/api/me/avatar')
            ->assertOk()
            ->assertJsonPath('data.avatar_url', null);
        $this->assertNull($user->refresh()->avatar_path);
        $this->get("/api/users/{$user->id}/avatar")->assertNotFound();
    }

    public function test_foto_precisa_ser_imagem(): void
    {
        Storage::fake('local');
        Sanctum::actingAs(User::factory()->create());

        $this->post('/api/me/avatar', [
            'avatar' => UploadedFile::fake()->create('arquivo.pdf', 10, 'application/pdf'),
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('avatar');
    }

    public function test_policy_impede_alterar_perfil_de_outro_usuario(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        $this->assertTrue($user->can('update', $user));
        $this->assertFalse($user->can('update', $other));
    }
}
