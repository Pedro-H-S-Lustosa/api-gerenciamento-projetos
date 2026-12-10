<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'birth_date' => $this->birth_date?->format('Y-m-d'),
            'gender' => $this->gender,
            // Caminho relativo da foto; o "?v=" muda quando a foto é trocada (evita cache antigo)
            'avatar_url' => $this->avatar_path
                ? route('users.avatar', $this->resource, false).'?v='.$this->updated_at?->timestamp
                : null,
            'created_at' => $this->created_at,
        ];
    }
}
