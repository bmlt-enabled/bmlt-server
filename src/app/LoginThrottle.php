<?php

namespace App;

use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class LoginThrottle
{
    private const DECAY_SECONDS = 60;
    private const MAX_FAILURES_PER_USERNAME_AND_IP = 5;
    // Client IPs can be spoofed on servers that aren't behind a proxy
    private const MAX_FAILURES_PER_USERNAME = 30;

    private string $usernameAndIpKey;
    private string $usernameKey;

    public function __construct(string $username, ?string $ip)
    {
        // Usernames are matched case and accent insensitively by the database
        $username = Str::lower(Str::transliterate(trim($username)));
        $this->usernameAndIpKey = self::key('login-ip', "$username|$ip");
        $this->usernameKey = self::key('login', $username);
    }

    public function secondsUntilAllowed(): int
    {
        $seconds = 0;
        if (RateLimiter::tooManyAttempts($this->usernameAndIpKey, self::MAX_FAILURES_PER_USERNAME_AND_IP)) {
            $seconds = max(1, RateLimiter::availableIn($this->usernameAndIpKey));
        }
        if (RateLimiter::tooManyAttempts($this->usernameKey, self::MAX_FAILURES_PER_USERNAME)) {
            $seconds = max(1, $seconds, RateLimiter::availableIn($this->usernameKey));
        }
        return $seconds;
    }

    public function recordFailure(): void
    {
        RateLimiter::hit($this->usernameAndIpKey, self::DECAY_SECONDS);
        RateLimiter::hit($this->usernameKey, self::DECAY_SECONDS);
    }

    public function recordSuccess(): void
    {
        RateLimiter::clear($this->usernameAndIpKey);
    }

    // The file cache never deletes expired entries, so keep the number of possible keys bounded
    private static function key(string $prefix, string $value): string
    {
        return $prefix . ':' . substr(sha1($value), 0, 4);
    }
}
