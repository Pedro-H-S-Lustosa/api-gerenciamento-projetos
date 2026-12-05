<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_usuario_consegue_se_registrar(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Pedro',
            'email' => 'pedro@example.com',
            'password' => 'senha12345',
            'password_confirmation' => 'senha12345',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token', 'token_type'])
            ->assertJsonMissingPath('user.password');

        $this->assertDatabaseHas('users', ['email' => 'pedro@example.com']);
    }

    public function test_registro_valida_os_campos(): void
    {
        User::factory()->create(['email' => 'existe@example.com']);

        $this->postJson('/api/register', [
            'name' => '',
            'email' => 'existe@example.com',
            'password' => '123',
            'password_confirmation' => '456',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'password']);
    }

    public function test_usuario_consegue_fazer_login(): void
    {
        $user = User::factory()->create(['password' => 'senha12345']);

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'senha12345'])
            ->assertOk()
            ->assertJsonStructure(['user', 'token']);
    }

    public function test_login_com_senha_errada_falha(): void
    {
        $user = User::factory()->create(['password' => 'senha12345']);

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'errada'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_me_retorna_o_usuario_autenticado(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);
    }

    public function test_logout_revoga_o_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/logout')->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_rotas_protegidas_exigem_token(): void
    {
        $this->getJson('/api/projects')->assertUnauthorized();
        $this->getJson('/api/me')->assertUnauthorized();
    }
}
