<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

/**
 * Regra: cada usuário só pode ver e alterar os próprios projetos
 * (e, por consequência, criar/listar tarefas apenas neles).
 */
class ProjectPolicy
{
    public function view(User $user, Project $project): bool
    {
        return $this->owns($user, $project);
    }

    public function update(User $user, Project $project): bool
    {
        return $this->owns($user, $project);
    }

    public function delete(User $user, Project $project): bool
    {
        return $this->owns($user, $project);
    }

    private function owns(User $user, Project $project): bool
    {
        return (int) $project->user_id === (int) $user->id;
    }
}
