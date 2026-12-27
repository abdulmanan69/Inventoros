<?php

declare(strict_types=1);

namespace App\Mail;

use App\Domains\Platform\Models\ReferralSignup;
use App\Mail\Concerns\RetriesQueuedDelivery;
use Illuminate\Mail\Mailable;

/**
 * Tells the sales inbox that someone asked to join the referral program.
 */
class ReferralSignupEmail extends Mailable
{
    use RetriesQueuedDelivery;

    public function __construct(public ReferralSignup $signup) {}

    public function build()
    {
        if ($this->signup->email !== null) {
            $this->replyTo($this->signup->email, $this->signup->name);
        }

        return $this->subject('Referral sign-up: '.$this->signup->name)
            ->view('emails.referral-signup')
            ->text('emails.text.referral-signup')
            ->with([
                'signup' => $this->signup,
                'brandName' => (string) config('app.name', 'AdrewStock'),
                'transactional' => true,
                'whatsappUrl' => 'https://wa.me/'.preg_replace('/\D+/', '', $this->signup->phone),
            ]);
    }
}
