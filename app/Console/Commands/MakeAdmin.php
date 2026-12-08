<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class MakeAdmin extends Command
{
    protected $signature = 'mz:admin {username? : Login username} {--name= : Display name} {--password= : Password (min 8 characters)} {--super : Make this admin an owner} {--viewer : View-only admin (cannot edit or delete)} {--full : Full-access admin}';

    protected $description = 'Create an admin account, or reset the password of an existing admin';

    public function handle(): int
    {
        $username = Str::lower(trim((string) ($this->argument('username') ?: $this->ask('Username'))));

        if (! preg_match('/^[a-z0-9_-]{3,40}$/', $username)) {
            $this->error('Username must be 3-40 characters: letters, numbers, dash or underscore.');

            return self::FAILURE;
        }

        $user = User::where('username', $username)->first();

        if ($user && $user->role !== 'admin') {
            $this->error('That username belongs to a customer account.');

            return self::FAILURE;
        }

        $name = $this->option('name') ?: $this->ask('Display name', $user->name ?? $username);
        $password = $this->option('password') ?: $this->secret('Password (min 8 characters)');

        if (strlen((string) $password) < 8) {
            $this->error('Password must be at least 8 characters.');

            return self::FAILURE;
        }

        if ($user) {
            $changes = [
                'name' => $name,
                'password' => $password,
                'must_change_password' => false,
            ];

            if ($this->option('viewer')) {
                $changes['can_edit'] = false;
            }

            if ($this->option('full')) {
                $changes['can_edit'] = true;
            }

            $user->update($changes);
            $this->info("Admin '{$username}' updated. The new password is active.");

            return self::SUCCESS;
        }

        User::create([
            'name' => $name,
            'username' => $username,
            'password' => $password,
            'role' => 'admin',
            'is_super' => (bool) $this->option('super'),
            'can_edit' => ! $this->option('viewer'),
            'must_change_password' => false,
        ]);

        $this->info("Admin '{$username}' created. You can log in now.");

        return self::SUCCESS;
    }
}