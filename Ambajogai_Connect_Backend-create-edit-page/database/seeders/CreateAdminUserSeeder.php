<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Spatie\Permission\Models\Role;

class CreateAdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [];
        foreach (['Super Admin', 'Admin', 'User'] as $name) {
            $roles[$name] = Role::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
        }

        $permissions = \Spatie\Permission\Models\Permission::where('guard_name', 'web')->get();
        $roles['Super Admin']->syncPermissions($permissions);
        $roles['Admin']->syncPermissions($permissions);

        $email = config('services.initial_admin.email');
        $password = config('services.initial_admin.password');
        if (! $email && ! $password) {
            return;
        }
        if (! filter_var($email, FILTER_VALIDATE_EMAIL) || ! $password || strlen($password) < 12) {
            throw new \InvalidArgumentException(
                'Set a valid INITIAL_ADMIN_EMAIL and an INITIAL_ADMIN_PASSWORD of at least 12 characters.'
            );
        }

        $admin = User::firstOrCreate(
            ['email' => $email],
            [
                'name' => config('services.initial_admin.name', 'Ambajogai Admin'),
                'password' => $password,
            ]
        );
        if ($admin->wasRecentlyCreated || ! $admin->roles()->exists()) {
            $admin->assignRole($roles['Super Admin']);
        }
    }
}
