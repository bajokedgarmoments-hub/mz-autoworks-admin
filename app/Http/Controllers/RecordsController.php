<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class RecordsController extends Controller
{
    /** Finished work: completed and cancelled bookings. */
    public function history(): Response
    {
        $items = Booking::whereIn('status', ['Completed', 'Cancelled'])
            ->orderByDesc('scheduled_date')
            ->orderByDesc('id')
            ->limit(1000)
            ->get()
            ->map(fn (Booking $b) => $b->toAdminArray())
            ->all();

        return Inertia::render('History', ['items' => $items]);
    }

    /** Customer list with how many bookings and services each one has. */
    public function customers(): Response
    {
        $items = User::where('role', 'customer')
            ->withCount([
                'bookings',
                'bookings as completed_count' => fn ($q) => $q->where('status', 'Completed'),
            ])
            ->withMax('bookings', 'scheduled_date')
            ->orderBy('name')
            ->limit(1000)
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'contact' => $u->contact ?? '',
                'email' => $u->email ?? '',
                'bookings' => (int) $u->bookings_count,
                'completed' => (int) $u->completed_count,
                'last' => $u->bookings_max_scheduled_date ? date('M j, Y', strtotime($u->bookings_max_scheduled_date)) : '—',
                'joined' => $u->created_at->format('M j, Y'),
            ])
            ->all();

        return Inertia::render('Customers', ['items' => $items]);
    }
}