<?php

namespace App\Http\Controllers;

use App\Models\BusinessSetting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function index(Request $request): Response
    {
        $me = $request->user()->id;

        $admins = User::where('role', 'admin')
            ->orderByDesc('is_super')
            ->orderByDesc('can_edit')
            ->orderBy('id')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'username' => $u->username ?? '',
                'isSuper' => (bool) $u->is_super,
                'canEdit' => (bool) $u->can_edit,
                'isSelf' => $u->id === $me,
            ])
            ->all();

        return Inertia::render('Settings', [
            'business' => BusinessSetting::values(),
            'admins' => $admins,
        ]);
    }

    public function password(Request $request): RedirectResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'current' => ['required', 'string'],
            'next' => ['required', 'string', 'min:8', 'max:100'],
            'confirm' => ['required', 'same:next'],
        ], [
            'current.required' => 'Current password is required.',
            'next.required' => 'New password is required.',
            'next.min' => 'New password must be at least 8 characters.',
            'confirm.required' => 'Please confirm your new password.',
            'confirm.same' => 'Passwords do not match.',
        ]);

        if (! Hash::check($data['current'], $user->password)) {
            return back()->withErrors(['current' => 'Current password is incorrect.']);
        }

        $user->password = $data['next'];
        $user->must_change_password = false;
        $user->save();

        return back()->with('success', 'Password changed.');
    }

    /** Only the owner (Shop Admin) can change the shop address, hours and number. */
    public function business(Request $request): RedirectResponse
    {
        if (! $request->user()->is_super) {
            return back()->with('error', 'Only the owner (Shop Admin) can change the business information.');
        }

        $data = $request->validate([
            'phone' => ['required', 'string', 'regex:/^[0-9+()\-\s]{7,25}$/'],
            'address' => ['nullable', 'string', 'max:255'],
            'hours' => ['nullable', 'string', 'max:255'],
            'facebook' => ['nullable', 'string', 'max:120'],
            'facebook_url' => ['nullable', 'url', 'max:255'],
        ], [
            'phone.required' => 'Contact number is required.',
            'phone.regex' => 'Enter a valid contact number.',
            'facebook_url.url' => 'Enter a full link, for example https://www.facebook.com/yourpage',
        ]);

        foreach ($data as $name => $value) {
            BusinessSetting::updateOrCreate(['name' => $name], ['value' => $value]);
        }

        return back()->with('success', 'Business information saved. It now shows on the customer website.');
    }

    /** Only the owner can create admin accounts. New accounts are view-only unless "full access" is ticked. */
    public function addAdmin(Request $request): RedirectResponse
    {
        if (! $request->user()->is_super) {
            return back()->with('error', 'Only the owner (Shop Admin) can add admin accounts.');
        }

        $request->merge(['username' => Str::lower(trim((string) $request->input('username')))]);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'username' => ['required', 'alpha_dash:ascii', 'min:3', 'max:40', 'unique:users,username'],
            'password' => ['required', 'string', 'min:8', 'max:100'],
        ], [
            'name.required' => 'Name is required.',
            'username.required' => 'Username is required.',
            'username.alpha_dash' => 'Use letters, numbers, dashes and underscores only.',
            'username.min' => 'Username must be at least 3 characters.',
            'username.unique' => 'That username is already taken.',
            'password.required' => 'Password is required.',
            'password.min' => 'Password must be at least 8 characters.',
        ]);

        $full = $request->boolean('full');

        User::create([
            'name' => trim($data['name']),
            'username' => $data['username'],
            'password' => $data['password'],
            'role' => 'admin',
            'is_super' => false,
            'can_edit' => $full,
            'must_change_password' => false,
        ]);

        return back()->with('success', $full ? 'Admin account added (full access).' : 'Admin account added (view-only).');
    }

    public function removeAdmin(Request $request, int $id): RedirectResponse
    {
        $actor = $request->user();
        $target = User::where('role', 'admin')->findOrFail($id);

        abort_if($target->is_super, 403, 'The owner account cannot be removed.');

        $self = $actor->id === $target->id;

        abort_unless($self || $actor->is_super, 403);

        if ($self) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        $target->delete();

        return $self ? redirect('/login') : back()->with('success', 'Admin account removed.');
    }
}