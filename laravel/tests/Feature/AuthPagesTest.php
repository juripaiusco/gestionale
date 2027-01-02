<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_view_register_page_when_no_users_exist(): void
    {
        $this->get(route('register'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/Register'));
    }

    public function test_registering_creates_the_first_admin_and_logs_in(): void
    {
        $response = $this->post(route('register.store'), [
            'name' => 'Nuovo Studio',
            'email' => 'nuovo@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticated();

        $this->assertDatabaseHas('users', ['email' => 'nuovo@example.com']);
    }

    public function test_register_page_redirects_to_login_once_a_user_exists(): void
    {
        User::factory()->create();

        $this->get(route('register'))->assertRedirect(route('login'));
    }

    public function test_register_store_is_forbidden_once_a_user_exists(): void
    {
        User::factory()->create();

        $this->post(route('register.store'), [
            'name' => 'Intruso',
            'email' => 'intruso@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertForbidden();

        $this->assertDatabaseMissing('users', ['email' => 'intruso@example.com']);
    }

    public function test_login_page_hides_register_link_once_a_user_exists(): void
    {
        User::factory()->create();

        $this->get(route('login'))
            ->assertOk()
            ->assertSee('data-ui-wake="manual"', false)
            ->assertDontSee('data-ui-motion="off"', false)
            ->assertSee('id="ui-app-splash"', false)
            ->assertSee('class="ui-drop-loader"', false)
            ->assertSee('/favicon.svg', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('canRegister', false)
                ->where('canResetPassword', true)
                ->where('canPasskey', false)
            );
    }

    public function test_authenticated_dashboard_does_not_render_auth_splash(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk()
            ->assertDontSee('data-ui-wake="manual"', false)
            ->assertSee('data-ui-motion="off"', false)
            ->assertDontSee('id="ui-app-splash"', false);
    }

    public function test_guest_can_view_forgot_password_page(): void
    {
        $this->get(route('password.request'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/ForgotPassword'));
    }

    public function test_requesting_reset_link_sends_notification(): void
    {
        Notification::fake();
        $admin = User::factory()->create();

        $this->post(route('password.email'), ['email' => $admin->email])->assertRedirect();

        Notification::assertSentTo($admin, ResetPassword::class);
    }

    public function test_guest_can_view_reset_password_page_with_token_and_email(): void
    {
        $admin = User::factory()->create();
        $token = Password::createToken($admin);

        $this->get(route('password.reset', ['token' => $token, 'email' => $admin->email]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/ResetPassword')
                ->where('email', $admin->email)
                ->where('token', $token)
            );
    }

    public function test_submitting_valid_token_resets_the_password(): void
    {
        $admin = User::factory()->create();
        $token = Password::createToken($admin);

        $this->post(route('password.update'), [
            'token' => $token,
            'email' => $admin->email,
            'password' => 'brandnewpass',
            'password_confirmation' => 'brandnewpass',
        ])->assertRedirect();

        $this->assertTrue(Hash::check('brandnewpass', $admin->fresh()->password));
    }
}
