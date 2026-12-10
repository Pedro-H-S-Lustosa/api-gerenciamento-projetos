<?php

namespace App\Enums;

enum Gender: string
{
    case Masculino = 'masculino';
    case Feminino = 'feminino';
    case Outro = 'outro';
    case PrefiroNaoInformar = 'prefiro_nao_informar';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
