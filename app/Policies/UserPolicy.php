<?php

namespace App\Policies;

use App\Models\User;

/**
 * Regra: cada usuário só pode alterar o próprio perfil.
 */
class UserPolicy
{
    public function update(User $user, User $model): bool
    {
        return $user->id === $model->id;
    }
}
