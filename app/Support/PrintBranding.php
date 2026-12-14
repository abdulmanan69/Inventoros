<?php

declare(strict_types=1);

namespace App\Support;

use App\Domains\Organizations\Models\Organization;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\HtmlString;
use Throwable;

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
     * The organization's own uploaded logo as an <img> for a printed
     * document, or an empty string when it has none. The image is embedded
     * (PDFs and the receipt cannot fetch the private logo address) and
     * redrawn as a small PNG, which every PDF renderer can show.
     */
    public static function organizationLogo(Organization|int|null $organization, int $maxHeight = 56, int $maxWidth = 200): HtmlString
    {
        if (is_int($organization)) {
            $organization = Organization::query()->withoutGlobalScopes()->find($organization);
        }
        $logo = self::logoData($organization);
        if ($logo === null) {
            return new HtmlString('');
        }

        $fit = min($maxWidth / $logo['width'], $maxHeight / $logo['height']);

        return new HtmlString(sprintf('<img src="data:image/png;base64,%s" width="%d" height="%d" alt="">',
            $logo['data'], max(1, (int) round($logo['width'] * $fit)), max(1, (int) round($logo['height'] * $fit))));
    }

    /**
     * The organization's logo as a small PNG (base64) with its size, or null
     * when it has none or the file cannot be read.
     *
     * @return array{data: string, width: int, height: int}|null
     */
    public static function logoData(?Organization $organization): ?array
    {
        if ($organization === null || ! $organization->logo_path || ! function_exists('imagecreatefromstring')) {
            return null;
        }

        $logo = Cache::remember('print-logo:'.sha1($organization->id.'|'.$organization->logo_path), now()->addDay(), function () use ($organization) {
            try {
                $bytes = Storage::disk($organization->logo_disk ?? 'local')->get($organization->logo_path);
                $image = $bytes ? @imagecreatefromstring($bytes) : false;
                if (! $image) {
                    return null;
                }
                // Twice the largest size it prints at, so it stays sharp on paper.
                $scale = min(1, 480 / imagesx($image), 240 / imagesy($image));
                $width = max(1, (int) round(imagesx($image) * $scale));
                $height = max(1, (int) round(imagesy($image) * $scale));
                $small = imagecreatetruecolor($width, $height);
                imagealphablending($small, false);
                imagesavealpha($small, true);
                imagefill($small, 0, 0, imagecolorallocatealpha($small, 255, 255, 255, 127));
                imagecopyresampled($small, $image, 0, 0, 0, 0, $width, $height, imagesx($image), imagesy($image));
                ob_start();
                imagepng($small);

                return ['data' => base64_encode((string) ob_get_clean()), 'width' => $width, 'height' => $height];
            } catch (Throwable) {
                // A missing or unreadable file must never stop a document from printing.
                return null;
            }
        });

        return is_array($logo) ? $logo : null;
    }

    /**
     * The line to print for an organization, or null when it is switched off.
     */
    public static function for(Organization|int|null $organization): ?string
    {
        return self::enabled($organization) ? self::line() : null;
    }
}
