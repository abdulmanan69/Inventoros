<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Domains\Organizations\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Ends the session of an account whose time-limited access (for example a
 * two-day demo) has run out, and refuses its API requests. Sign-in is
 * refused as well (LoginRequest), so the account cannot come back.
 */
final class EnsureAccessNotEnded
{
    public function handle(Request $request, Closure $next): Response
    {
        // API requests are not authenticated yet at this point in the stack.
        $user = $request->is('api/*') && $request->bearerToken() !== null
            ? Auth::guard('sanctum')->user()
            : Auth::guard('web')->user();

        if (! $user instanceof User || ! $user->accessHasEnded()) {
            return $next($request);
        }

        $message = __('Your access period has ended.');
        if ($request->hasSession() && Auth::guard('web')->check()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['message' => $message], 401);
        }

        return redirect()->route('login')->withErrors(['email' => $message]);
    }
}
