<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;

/**
 * Regra: uma tarefa pertence ao dono do projeto em que ela está.
 */
class TaskPolicy
{
    public function view(User $user, Task $task): bool
    {
        return $this->owns($user, $task);
    }

    public function update(User $user, Task $task): bool
    {
        return $this->owns($user, $task);
    }

    public function delete(User $user, Task $task): bool
    {
        return $this->owns($user, $task);
    }

    private function owns(User $user, Task $task): bool
    {
        return (int) $task->project->user_id === (int) $user->id;
    }
}
