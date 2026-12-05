<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Garante que toda requisição da API seja tratada como JSON,
 * mesmo quando o cliente não envia o cabeçalho "Accept: application/json".
 * Assim, erros de validação (422) e de autenticação (401) sempre voltam em JSON.
 */
class ForceJsonResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        $request->headers->set('Accept', 'application/json');

        return $next($request);
    }
}
