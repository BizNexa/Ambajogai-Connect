<?php

namespace  App\Exceptions;

use Illuminate\Auth\AuthenticationException;

protected function unauthenticated($request, AuthenticationException $exception): \Illuminate\Http\JsonResponse|\Illuminate\Http\RedirectResponse
{
    if ($request->expectsJson()) {
        return response()->json(['message' => 'Unauthenticated'], 401);
    }

    return redirect()->guest(route('login'));
}
