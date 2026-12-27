<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domains\Platform\Models\ReferralSignup;
use App\Mail\ReferralSignupEmail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Throwable;

/**
 * Takes the referral program form on the public website. Each sign-up is
 * saved and emailed to the sales inbox. The website posts with fetch and
 * reads JSON; a browser without scripts gets sent back to the thank-you note.
 */
class ReferralSignupController extends Controller
{
    public const NOTIFY_ADDRESS = 'sales@adrewstock.com';

    public const THANKS_URL = 'https://adrewstock.com/referral/?sent=1#join';

    public function store(Request $request): JsonResponse|RedirectResponse
    {
        // A field people never see: bots fill it in. Answer as if all went well.
        if (filled($request->input('website'))) {
            return $this->done($request);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:40', 'regex:/^\+?[0-9 ()\-]{7,}$/'],
            'email' => ['nullable', 'email', 'max:190'],
            'city' => ['nullable', 'string', 'max:120'],
            'role' => ['nullable', Rule::in(array_keys(ReferralSignup::ROLES))],
            'business' => ['nullable', 'string', 'max:1000'],
            'source' => ['nullable', 'string', 'max:60'],
            'consent' => ['accepted'],
        ]);

        unset($data['consent']);

        $signup = ReferralSignup::create($data + [
            'ip_address' => $request->ip(),
            'user_agent' => Str::limit((string) $request->userAgent(), 250, ''),
        ]);

        try {
            Mail::to(self::NOTIFY_ADDRESS)->send(new ReferralSignupEmail($signup));
        } catch (Throwable $e) {
            // The sign-up is saved; a mail outage must not lose it or fail the form.
            report($e);
        }

        return $this->done($request);
    }

    private function done(Request $request): JsonResponse|RedirectResponse
    {
        return $request->expectsJson()
            ? response()->json(['ok' => true], 201)
            : redirect()->away(self::THANKS_URL, 303);
    }
}
