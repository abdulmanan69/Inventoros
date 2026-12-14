<?php

declare(strict_types=1);

namespace Tests\Feature\Organizations;

use App\Models\Auth\Organization;
use App\Models\User;
use App\Support\PrintBranding;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Organizations\Concerns\BuildsOrganizations;
use Tests\TestCase;

/**
 * The supplier's footer line on printed documents: on for every
 * organization, and switched off only by an administrator of the
 * installation's main organization.
 */
final class PrintBrandingTest extends TestCase
{
    use BuildsOrganizations, RefreshDatabase;

    private Organization $home;

    private Organization $client;

    private User $owner;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        config(['organizations.creation' => 'installation', 'plugins.admin_organization_id' => null,
            'app.name' => 'AdrewStock', 'app.url' => 'https://stock.example.test',
            'branding.phone' => '+92 326 2634855', 'branding.website' => '']);
        $this->home = $this->organization('Home');
        $this->client = $this->organization('Client');
        $this->owner = $this->homeUser($this->home);
        $this->addMember($this->client, $this->owner, 'admin');
    }

    public function test_the_line_prints_by_default_and_names_the_supplier(): void
    {
        $this->assertTrue(PrintBranding::enabled($this->client));
        $this->assertSame('Software by AdrewStock · +92 326 2634855 · stock.example.test', PrintBranding::for($this->client->id));
        $this->assertStringContainsString('+92 326 2634855', view('partials.print-branding', ['brandingOrg' => $this->client])->render());
    }

    public function test_the_installation_owner_switches_it_off_for_one_organization(): void
    {
        $this->actingAs($this->owner)->get(route('organizations.index'))
            ->assertInertia(fn ($page) => $page->where('organizations.data.1.printBranding', true));

        $this->actingAs($this->owner)
            ->patch(route('organizations.print-branding', $this->client->id), ['enabled' => false])
            ->assertRedirect()->assertSessionHas('success');

        $this->assertFalse(PrintBranding::enabled($this->client->fresh()));
        $this->assertNull(PrintBranding::for($this->client->id));
        $this->assertSame('', trim(view('partials.print-branding', ['brandingOrg' => $this->client->fresh()])->render()));
        $this->assertTrue(PrintBranding::enabled($this->home->fresh()));
    }

    public function test_the_uploaded_logo_is_embedded_and_a_missing_one_prints_nothing(): void
    {
        $this->assertSame('', (string) PrintBranding::organizationLogo($this->client));

        $image = imagecreatetruecolor(400, 100);
        ob_start();
        imagepng($image);
        \Illuminate\Support\Facades\Storage::fake('local');
        \Illuminate\Support\Facades\Storage::disk('local')->put('organizations/logo.png', (string) ob_get_clean());
        $this->client->forceFill(['logo_path' => 'organizations/logo.png', 'logo_disk' => 'local'])->save();

        $tag = (string) PrintBranding::organizationLogo($this->client->fresh());
        $this->assertStringContainsString('src="data:image/png;base64,', $tag);
        $this->assertStringContainsString('width="200" height="50"', $tag);

        $this->client->forceFill(['logo_path' => 'organizations/gone.png'])->save();
        $this->assertSame('', (string) PrintBranding::organizationLogo($this->client->fresh()));
    }

    public function test_a_customer_administrator_cannot_switch_it_off(): void
    {
        $customer = $this->homeUser($this->client, 'admin', 'Sam');

        $this->actingAs($customer)
            ->patch(route('organizations.print-branding', $this->client->id), ['enabled' => false])
            ->assertForbidden();

        $this->assertTrue(PrintBranding::enabled($this->client->fresh()));
    }
}
