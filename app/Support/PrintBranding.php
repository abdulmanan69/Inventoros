<?php

declare(strict_types=1);

namespace App\Support;

use App\Domains\Organizations\Models\Organization;

/**
 * The supplier's line at the foot of printed documents.
 *
 * It is on for every organization, new ones included, until the
 * installation's administrator switches it off for that organization. The
 * choice lives in the organization's settings under print_branding; a
 * missing value means on.
 */
final class PrintBranding
{
    public const KEY = 'print_branding';

    public static function enabled(Organization|int|null $organization): bool
    {
        if (is_int($organization)) {
            $organization = Organization::query()->withoutGlobalScopes()->find($organization);
        }

        return $organization === null || ($organization->settings[self::KEY] ?? true) !== false;
    }

    public static function set(Organization $organization, bool $enabled): void
    {
        $organization->forceFill(['settings' => array_replace($organization->settings ?? [], [self::KEY => $enabled])])->save();
    }

    public static function line(): string
    {
        $website = trim((string) config('branding.website')) ?: (string) parse_url((string) config('app.url'), PHP_URL_HOST);

        return implode(' · ', array_filter(['Software by '.config('app.name'), trim((string) config('branding.phone')), $website]));
    }

    /**
     * The line to print for an organization, or null when it is switched off.
     */
    public static function for(Organization|int|null $organization): ?string
    {
        return self::enabled($organization) ? self::line() : null;
    }
}
