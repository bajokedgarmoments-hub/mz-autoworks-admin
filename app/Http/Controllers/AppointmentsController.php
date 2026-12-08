<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Notice;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentsController extends Controller
{
    private function items(): array
    {
        return Booking::orderByDesc('id')
            ->limit(500)
            ->get()
            ->map(fn (Booking $b) => $b->toAdminArray())
            ->all();
    }

    public function dashboard(): Response
    {
        return Inertia::render('Dashboard', [
            'items' => $this->items(),
            'stats' => [
                'total' => Booking::count(),
                'pending' => Booking::where('status', 'Pending')->count(),
                'confirmed' => Booking::where('status', 'Confirmed')->count(),
                'completed' => Booking::where('status', 'Completed')->count(),
                'cancelled' => Booking::where('status', 'Cancelled')->count(),
                'today' => Booking::whereDate('scheduled_date', today())->whereIn('status', ['Pending', 'Confirmed'])->count(),
            ],
        ]);
    }

    public function index(): Response
    {
        return Inertia::render('Appointments', ['items' => $this->items()]);
    }

    public function show(int $id): Response
    {
        $booking = Booking::find($id);

        return Inertia::render('AppointmentShow', [
            'appointment' => $booking?->toAdminArray(),
        ]);
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(Booking::STATUSES)],
        ]);

        $booking = Booking::findOrFail($id);

        $allowed = [
            'Pending' => ['Confirmed', 'Cancelled'],
            'Confirmed' => ['Completed', 'Cancelled'],
        ];

        if (! in_array($data['status'], $allowed[$booking->status] ?? [], true)) {
            return back()->withErrors([
                'status' => "A {$booking->status} appointment cannot be changed to {$data['status']}.",
            ]);
        }

        $changes = ['status' => $data['status']];

        // Payment is face to face, so completing the service means it was paid in person.
        if ($data['status'] === 'Completed') {
            $changes['paid_at'] = now();
        }

        $booking->update($changes);

        $this->notifyCustomer($booking, $data['status']);

        return back()->with('success', 'Appointment updated. The customer was notified.');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        Booking::findOrFail($id)->delete();

        if ($request->boolean('toList')) {
            return redirect('/appointments')->with('success', 'Appointment deleted.');
        }

        return back()->with('success', 'Appointment deleted.');
    }

    /** Sends a notification to the customer's bell when the shop changes the booking status. */
    private function notifyCustomer(Booking $booking, string $status): void
    {
        if (! $booking->user_id) {
            return;
        }

        $what = "{$booking->service_name} on {$booking->dateLabel()} at {$booking->timeLabel()}";

        $messages = [
            'Confirmed' => ['Booking confirmed', "Good news! Your appointment for {$what} was approved. Please pay in person at the shop. See you at MZ Autoworks."],
            'Completed' => ['Service completed', "Your {$booking->service_name} service is done. Thank you for choosing MZ Autoworks!"],
            'Cancelled' => ['Booking cancelled', "Your appointment for {$what} was cancelled by MZ Autoworks. Please contact us or book a new schedule."],
        ];

        if (! isset($messages[$status])) {
            return;
        }

        [$title, $message] = $messages[$status];

        Notice::create([
            'user_id' => $booking->user_id,
            'booking_id' => $booking->id,
            'title' => $title,
            'message' => $message,
        ]);
    }
}