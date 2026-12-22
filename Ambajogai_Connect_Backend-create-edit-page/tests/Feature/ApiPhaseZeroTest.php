<?php

use App\Mail\PasswordResetOtpMail;
use App\Models\News;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

function phaseZeroNews(User $owner, string $status = 'pending', string $title = 'Community update'): News
{
    return News::forceCreate([
        'user_id' => $owner->id,
        'title' => $title,
        'slug' => str($title)->slug() . '-' . uniqid(),
        'content' => 'A local announcement.',
        'status' => $status,
    ]);
}

test('content writes and account routes require API authentication', function () {
    $this->postJson('/api/news', [])->assertUnauthorized();
    $this->patchJson('/api/profile', [])->assertUnauthorized();
    $this->postJson('/api/logout')->assertUnauthorized();
});

test('a user cannot delete another users listing', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $news = phaseZeroNews($owner);

    $this->actingAs($otherUser, 'api')
        ->deleteJson('/api/news/' . $news->id)
        ->assertForbidden();

    $this->assertDatabaseHas('news', ['id' => $news->id]);
});

test('new buy and sell posts enter moderation as pending', function () {
    $user = User::factory()->create();

    $this->actingAs($user, 'api')
        ->postJson('/api/buy-sell', ['name' => 'Used bicycle'])
        ->assertOk()
        ->assertJsonPath('data.status', 'pending');

    $this->assertDatabaseHas('buy_sells', [
        'user_id' => $user->id,
        'name' => 'Used bicycle',
        'status' => 'pending',
    ]);
});

test('public feeds expose approved listings only', function () {
    $owner = User::factory()->create();
    phaseZeroNews($owner, 'pending', 'Waiting for review');
    phaseZeroNews($owner, 'approved', 'Approved announcement');

    $this->getJson('/api/all-news')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.title', 'Approved announcement');
});

test('administrators can approve listings and mark them featured', function () {
    $admin = User::factory()->create();
    $role = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
    $admin->assignRole($role);
    $owner = User::factory()->create();
    $news = phaseZeroNews($owner);

    $this->actingAs($admin, 'api')
        ->patchJson('/api/admin/moderation/news/' . $news->id, [
            'status' => 'approved',
            'is_featured' => true,
        ])
        ->assertOk()
        ->assertJsonPath('data.status', 'approved')
        ->assertJsonPath('data.is_featured', true);
});

test('home and unified search return approved content', function () {
    $owner = User::factory()->create();
    phaseZeroNews($owner, 'pending', 'Hidden community notice');
    phaseZeroNews($owner, 'approved', 'Visible community notice');

    $this->getJson('/api/home')
        ->assertOk()
        ->assertJsonPath('data.news.latest.0.title', 'Visible community notice');

    $this->getJson('/api/search?q=community')
        ->assertOk()
        ->assertJsonPath('data.0.type', 'news')
        ->assertJsonPath('data.0.title', 'Visible community notice');
});

test('password reset emails an OTP without returning it in the API response', function () {
    Mail::fake();
    $user = User::factory()->create();

    $response = $this->postJson('/api/password/forgot', ['email' => $user->email])
        ->assertOk()
        ->assertJsonMissingPath('otp');

    $this->assertDatabaseHas('password_reset_otps', ['email' => $user->email]);
    Mail::assertSent(PasswordResetOtpMail::class);
    expect(array_key_exists('otp', $response->json()))->toBeFalse();
});

test('a valid OTP can be verified and used once to reset a password', function () {
    $user = User::factory()->create();
    DB::table('password_reset_otps')->insert([
        'email' => $user->email,
        'token_hash' => Hash::make('123456'),
        'attempts' => 0,
        'expires_at' => now()->addMinutes(10),
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $this->postJson('/api/password/verify', [
        'email' => $user->email,
        'otp' => '123456',
    ])->assertOk()->assertJsonPath('verified', true);

    $this->postJson('/api/password/reset', [
        'email' => $user->email,
        'otp' => '123456',
        'password' => 'new-secure-password',
        'confirmPassword' => 'new-secure-password',
    ])->assertOk();

    expect(Hash::check('new-secure-password', $user->fresh()->password))->toBeTrue();
    $this->assertDatabaseMissing('password_reset_otps', ['email' => $user->email]);
});

test('profile can be read and updated with the authenticated account', function () {
    $user = User::factory()->create(['name' => 'Original']);

    $this->actingAs($user, 'api')
        ->getJson('/api/profile')
        ->assertOk()
        ->assertJsonPath('name', 'Original');

    $this->patchJson('/api/profile', ['name' => 'Updated'])
        ->assertOk()
        ->assertJsonPath('user.name', 'Updated');
});

test('google sign-in fails explicitly when the client is not configured', function () {
    config(['services.google.client_id' => null]);

    $this->postJson('/api/google-post', ['idToken' => 'unverified-token'])
        ->assertStatus(503);
});

test('database seeding is repeatable', function () {
    $this->seed(DatabaseSeeder::class);
    $roleCount = Role::count();
    $permissionCount = \Spatie\Permission\Models\Permission::count();

    $this->seed(DatabaseSeeder::class);

    expect(Role::count())->toBe($roleCount);
    expect(\Spatie\Permission\Models\Permission::count())->toBe($permissionCount);
});

test('login is rate limited', function () {
    for ($attempt = 0; $attempt < 5; $attempt++) {
        $this->postJson('/api/login', [
            'email' => 'nobody@example.test',
            'password' => 'invalid-password',
        ])->assertUnauthorized();
    }

    $this->postJson('/api/login', [
        'email' => 'nobody@example.test',
        'password' => 'invalid-password',
    ])->assertStatus(429);
});
