<?php

namespace App\Http\Requests\Project;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Só o dono pode editar o projeto (ProjectPolicy@update).
        return $this->user()->can('update', $this->route('project'));
    }

    /**
     * Na atualização os campos são opcionais, mas se enviados precisam ser válidos.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
        ];
    }
}
