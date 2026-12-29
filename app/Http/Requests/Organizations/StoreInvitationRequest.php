<?php

declare(strict_types=1);

namespace App\Http\Requests\Organizations;

final class StoreInvitationRequest extends MemberAccessRequest
{
    public function rules(): array
    {
        return [
            'email' => ['required', 'email', 'max:255'],
            'name' => ['nullable', 'string', 'max:255'],
            // Time-limited access, for example a two-day demo account.
            'access_days' => ['nullable', 'integer', 'min:1', 'max:365'],
        ] + parent::rules();
    }
}
