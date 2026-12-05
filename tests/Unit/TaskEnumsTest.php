<?php

namespace Tests\Unit;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use PHPUnit\Framework\TestCase;

class TaskEnumsTest extends TestCase
{
    public function test_status_tem_os_valores_do_diagrama(): void
    {
        $this->assertSame(['pendente', 'em_andamento', 'concluida'], TaskStatus::values());
    }

    public function test_prioridade_tem_os_valores_do_diagrama(): void
    {
        $this->assertSame(['baixa', 'media', 'alta'], TaskPriority::values());
    }
}
