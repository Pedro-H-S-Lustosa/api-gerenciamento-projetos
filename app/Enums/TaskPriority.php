<?php

namespace App\Enums;

enum TaskPriority: string
{
    case Baixa = 'baixa';
    case Media = 'media';
    case Alta = 'alta';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
