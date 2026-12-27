<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Domains\Platform\Models\ReferralSignup;
use App\Http\Controllers\ReferralSignupController;
use App\Mail\ReferralSignupEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * The referral program form on the public website: each sign-up is saved
 * and emailed to the sales inbox, without a token or a session.
 */
class ReferralSignupTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
    }

    /**
     * @return array<string, mixed>
     */
    private function form(array $overrides = []): array
    {
        return $overrides + [
            'name' => 'Ali Raza',
            'phone' => '+92 300 1234567',
            'email' => 'ali@example.test',
            'city' => 'Lahore, Pakistan',
            'role' => 'accountant',
            'business' => 'Raza Traders, Shah Alam Market',
            'source' => 'website',
            'consent' => '1',
        ];
    }

    public function test_a_sign_up_is_saved_and_mailed_to_sales(): void
    {
        $this->postJson(route('referral-signups.store'), $this->form())
            ->assertCreated()
            ->assertJson(['ok' => true]);

        $signup = ReferralSignup::sole();
        $this->assertSame('Ali Raza', $signup->name);
        $this->assertSame('+92 300 1234567', $signup->phone);
        $this->assertSame('accountant', $signup->role);
        $this->assertSame('Raza Traders, Shah Alam Market', $signup->business);

        Mail::assertSent(ReferralSignupEmail::class, fn (ReferralSignupEmail $mail) => $mail->hasTo(ReferralSignupController::NOTIFY_ADDRESS)
            && $mail->signup->is($signup));
    }

    public function test_only_name_phone_and_consent_are_needed(): void
    {
        $this->postJson(route('referral-signups.store'), [
            'name' => 'Sana',
            'phone' => '03001234567',
            'consent' => 'on',
        ])->assertCreated();

        $this->assertSame(1, ReferralSignup::count());
    }

    public function test_a_plain_form_post_goes_back_to_the_thank_you_note(): void
    {
        $this->post(route('referral-signups.store'), $this->form())
            ->assertStatus(303)
            ->assertRedirect(ReferralSignupController::THANKS_URL);

        $this->assertSame(1, ReferralSignup::count());
    }

    public function test_missing_phone_or_consent_is_refused(): void
    {
        $this->postJson(route('referral-signups.store'), $this->form(['phone' => '', 'consent' => '']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['phone', 'consent']);

        $this->assertSame(0, ReferralSignup::count());
        Mail::assertNothingSent();
    }

    public function test_a_phone_number_must_look_like_one(): void
    {
        $this->postJson(route('referral-signups.store'), $this->form(['phone' => 'call me']))
            ->assertJsonValidationErrors(['phone']);
    }

    public function test_an_unknown_role_is_refused(): void
    {
        $this->postJson(route('referral-signups.store'), $this->form(['role' => 'admin']))
            ->assertJsonValidationErrors(['role']);
    }

    public function test_a_filled_hidden_field_is_treated_as_a_bot(): void
    {
        $this->postJson(route('referral-signups.store'), $this->form(['website' => 'https://spam.test']))
            ->assertCreated();

        $this->assertSame(0, ReferralSignup::count());
        Mail::assertNothingSent();
    }

    public function test_one_address_cannot_send_many_in_a_minute(): void
    {
        for ($i = 0; $i < 3; $i++) {
            $this->postJson(route('referral-signups.store'), $this->form())->assertCreated();
        }

        $this->postJson(route('referral-signups.store'), $this->form())->assertTooManyRequests();
        $this->assertSame(3, ReferralSignup::count());
    }

    public function test_the_email_shows_the_details_and_a_whatsapp_link(): void
    {
        $signup = ReferralSignup::create([
            'name' => 'Ali Raza',
            'phone' => '+92 300 1234567',
            'email' => 'ali@example.test',
            'role' => 'shop_owner',
            'business' => 'Raza Traders',
        ]);

        $mail = new ReferralSignupEmail($signup);

        $mail->assertSeeInHtml('Ali Raza');
        $mail->assertSeeInHtml('Shop or business owner');
        $mail->assertSeeInHtml('Raza Traders');
        $mail->assertSeeInHtml('https://wa.me/923001234567', false);
        $mail->assertSeeInText('Phone or WhatsApp: +92 300 1234567');
        $mail->assertHasReplyTo('ali@example.test');
        $mail->assertHasSubject('Referral sign-up: Ali Raza');
    }
}
