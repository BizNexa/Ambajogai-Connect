<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user('web');
        abort_unless(
            $user && $user->roles()->whereIn('name', ['Admin', 'Super Admin'])->exists(),
            403
        );

        return $next($request);
    }
}
