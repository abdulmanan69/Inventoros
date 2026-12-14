<?php

declare(strict_types=1);

namespace App\Domains\Notifications\Services;

use App\Domains\Notifications\Models\PushSubscription;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

/**
 * Web Push without a payload.
 *
 * A push only wakes the browser's service worker; the worker then asks this
 * server, over the user's own session, what to show. So the text of a
 * notification never passes through Google's, Mozilla's or Apple's push
 * service, and no message encryption is needed: the request carries only a
 * signed VAPID token that proves which server is calling.
 *
 * The VAPID key pair is made on first use and kept in storage/app, which
 * outlives deployments. Losing it only means devices must turn push on again.
 */
class WebPushService
{
    /** Push services a subscription may point at. The server calls nothing else. */
    private const HOSTS = '/(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/i';

    private const KEY_FILE = 'app/webpush-vapid.json';

    /** Whether $endpoint is an https address of a known push service. */
    public function accepts(string $endpoint): bool
    {
        $parts = parse_url($endpoint);

        return is_array($parts)
            && ($parts['scheme'] ?? '') === 'https'
            && isset($parts['host'])
            && ! isset($parts['user'])
            && (! isset($parts['port']) || (int) $parts['port'] === 443)
            && preg_match(self::HOSTS, (string) $parts['host']) === 1;
    }

    /** The public key a browser subscribes with, base64url. */
    public function publicKey(): string
    {
        return $this->keys()['public'];
    }

    /**
     * Wake one subscription. True when the push service took it; false when
     * the subscription is gone for good and was deleted, or the call failed.
     */
    public function wake(PushSubscription $subscription, bool $urgent = false): bool
    {
        if (! $this->accepts($subscription->endpoint)) {
            $subscription->delete();

            return false;
        }

        try {
            $response = Http::timeout(10)->connectTimeout(5)->withoutRedirecting()->withHeaders([
                'Authorization' => 'vapid t='.$this->token($subscription->endpoint).', k='.$this->publicKey(),
                'TTL' => '86400',
                'Urgency' => $urgent ? 'high' : 'normal',
                'Content-Length' => '0',
            ])->send('POST', $subscription->endpoint);
        } catch (Throwable $e) {
            Log::warning('Web push failed', ['subscription' => $subscription->id, 'error' => $e->getMessage()]);

            return false;
        }

        // Gone: the browser dropped the subscription or the user revoked it.
        if (in_array($response->status(), [404, 410], true)) {
            $subscription->delete();

            return false;
        }
        if (! $response->successful()) {
            Log::warning('Web push refused', ['subscription' => $subscription->id, 'status' => $response->status()]);

            return false;
        }
        $subscription->forceFill(['last_sent_at' => now()])->save();

        return true;
    }

    /** The signed VAPID token for the push service behind $endpoint. */
    public function token(string $endpoint): string
    {
        $parts = parse_url($endpoint);
        $subject = (string) config('app.url');
        $header = self::encode((string) json_encode(['typ' => 'JWT', 'alg' => 'ES256']));
        $claims = self::encode((string) json_encode([
            'aud' => 'https://'.($parts['host'] ?? ''),
            'exp' => time() + 12 * 3600,
            'sub' => str_starts_with($subject, 'https://') ? $subject : 'mailto:'.config('mail.from.address', 'admin@localhost'),
        ], JSON_UNESCAPED_SLASHES));

        $signed = '';
        if (! openssl_sign("{$header}.{$claims}", $signed, $this->keys()['private'], OPENSSL_ALGO_SHA256)) {
            throw new RuntimeException('The push token could not be signed.');
        }

        return "{$header}.{$claims}.".self::encode(self::rawSignature($signed));
    }

    /** @return array{public: string, private: string} */
    private function keys(): array
    {
        static $keys = null;
        if ($keys !== null) {
            return $keys;
        }

        $file = storage_path(self::KEY_FILE);
        if (is_file($file)) {
            $stored = json_decode((string) file_get_contents($file), true);
            if (is_array($stored) && isset($stored['public'], $stored['private'])) {
                return $keys = ['public' => (string) $stored['public'], 'private' => (string) $stored['private']];
            }
        }

        $pair = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
        $private = '';
        if ($pair === false || ! openssl_pkey_export($pair, $private)) {
            throw new RuntimeException('A push key pair could not be made: the OpenSSL extension lacks the P-256 curve.');
        }
        $point = openssl_pkey_get_details($pair)['ec'] ?? [];
        $public = self::encode("\x04".str_pad((string) ($point['x'] ?? ''), 32, "\0", STR_PAD_LEFT).str_pad((string) ($point['y'] ?? ''), 32, "\0", STR_PAD_LEFT));

        $made = ['public' => $public, 'private' => $private];
        if (! is_dir(dirname($file))) {
            @mkdir(dirname($file), 0750, true);
        }
        // Another request may have written a pair in the meantime: keep theirs.
        $handle = @fopen($file, 'x');
        if ($handle === false) {
            $stored = json_decode((string) @file_get_contents($file), true);

            return $keys = is_array($stored) && isset($stored['public'], $stored['private'])
                ? ['public' => (string) $stored['public'], 'private' => (string) $stored['private']]
                : $made;
        }
        fwrite($handle, (string) json_encode($made));
        fclose($handle);
        @chmod($file, 0600);

        return $keys = $made;
    }

    /** OpenSSL signs in DER; a JWT wants the two 32-byte numbers side by side. */
    private static function rawSignature(string $der): string
    {
        $offset = 2 + ((ord($der[1]) & 0x80) ? (ord($der[1]) & 0x7F) : 0);
        $numbers = [];
        for ($i = 0; $i < 2; $i++) {
            $length = ord($der[$offset + 1]);
            $numbers[] = str_pad(ltrim(substr($der, $offset + 2, $length), "\0"), 32, "\0", STR_PAD_LEFT);
            $offset += 2 + $length;
        }

        return $numbers[0].$numbers[1];
    }

    private static function encode(string $bytes): string
    {
        return rtrim(strtr(base64_encode($bytes), '+/', '-_'), '=');
    }
}
