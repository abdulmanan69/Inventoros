<?php

declare(strict_types=1);

namespace App\Domains\Platform\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One person who asked to join the referral program from the public website.
 *
 * @property int $id
 * @property string $name
 * @property string $phone
 * @property string|null $email
 * @property string|null $city
 * @property string|null $role
 * @property string|null $business
 * @property string|null $source
 */
class ReferralSignup extends Model
{
    /** The answers to "I am a" on the form, with the words the sales email shows. */
    public const ROLES = [
        'shop_owner' => 'Shop or business owner',
        'accountant' => 'Accountant or bookkeeper',
        'salesman' => 'Salesman or consultant',
        'other' => 'Other',
    ];

    protected $fillable = [
        'name', 'phone', 'email', 'city', 'role', 'business', 'source', 'ip_address', 'user_agent', 'contacted_at',
    ];

    protected $casts = ['contacted_at' => 'datetime'];

    public function roleLabel(): ?string
    {
        return $this->role !== null ? (self::ROLES[$this->role] ?? $this->role) : null;
    }
}
