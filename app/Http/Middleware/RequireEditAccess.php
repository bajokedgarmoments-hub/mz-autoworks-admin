<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireEditAccess
{
    /**
     * View-only admins can look around, but they cannot add, edit or delete anything.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->can_edit) {
            return back()->with('error', 'This is a view-only account. You can look around, but you cannot add, edit or delete anything.');
        }

        return $next($request);
    }
}