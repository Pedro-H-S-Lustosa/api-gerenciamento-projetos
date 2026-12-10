<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdateAvatarRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Configurações do usuário autenticado: dados do perfil e foto (ícone).
 *
 * A foto fica no disco "local" (storage/app/private) e é entregue pela rota
 * GET /api/users/{id}/avatar, assim não é preciso criar o link "storage:link".
 */
class ProfileController extends Controller
{
    /**
     * Atualiza nome, e-mail, data de nascimento e/ou gênero.
     */
    public function update(UpdateProfileRequest $request): UserResource
    {
        $user = $request->user();
        $user->update($request->validated());

        return new UserResource($user);
    }

    /**
     * Envia (ou troca) a foto do usuário.
     */
    public function updateAvatar(UpdateAvatarRequest $request): UserResource
    {
        $user = $request->user();
        $oldPath = $user->avatar_path;

        $user->avatar_path = $request->file('avatar')->store('avatars', 'local');
        $user->save();

        if ($oldPath) {
            Storage::disk('local')->delete($oldPath);
        }

        return new UserResource($user);
    }

    /**
     * Remove a foto do usuário (volta a mostrar as iniciais).
     */
    public function destroyAvatar(Request $request): UserResource
    {
        $user = $request->user();
        Gate::authorize('update', $user);

        if ($user->avatar_path) {
            Storage::disk('local')->delete($user->avatar_path);
            $user->avatar_path = null;
            $user->save();
        }

        return new UserResource($user);
    }

    /**
     * Mostra a foto de um usuário (rota pública, usada na tag <img>).
     */
    public function showAvatar(User $user): StreamedResponse
    {
        abort_unless($user->avatar_path && Storage::disk('local')->exists($user->avatar_path), 404);

        return Storage::disk('local')->response($user->avatar_path);
    }
}
