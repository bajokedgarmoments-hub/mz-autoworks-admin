<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

class Booking extends Model
{
    public const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

    protected $fillable = [
        'user_id', 'service_id', 'service_name', 'full_name', 'contact', 'email',
        'vehicle', 'vehicle_type', 'scheduled_date', 'scheduled_time', 'notes',
        'status', 'paid_at', 'hidden_by_customer',
    ];

    protected $casts = [
        'scheduled_date' => 'date',
        'paid_at' => 'datetime',
        'hidden_by_customer' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function dateLabel(): string
    {
        return $this->scheduled_date->format('M j, Y');
    }

    public function timeLabel(): string
    {
        return Carbon::parse($this->scheduled_time)->format('g:i A');
    }

    /** What the customer website shows. */
    public function toCustomerArray(): array
    {
        return [
            'id' => $this->id,
            'service' => $this->service_name,
            'vehicle' => $this->vehicle,
            'vehicleType' => $this->vehicle_type,
            'date' => $this->dateLabel(),
            'time' => $this->timeLabel(),
            'status' => $this->status,
            'notes' => $this->notes ?? '',
            'paid' => $this->paid_at !== null,
        ];
    }

    /** What the admin panel shows. */
    public function toAdminArray(): array
    {
        return [
            'id' => $this->id,
            'customer' => $this->full_name,
            'contact' => $this->contact,
            'email' => $this->email ?? '',
            'vehicle' => $this->vehicle,
            'vehicleType' => $this->vehicle_type,
            'service' => $this->service_name,
            'date' => $this->dateLabel(),
            'dateIso' => $this->scheduled_date->format('Y-m-d'),
            'time' => $this->timeLabel(),
            'status' => $this->status,
            'notes' => $this->notes ?? '',
            'submitted' => $this->created_at->format('M j, Y'),
            'paid' => $this->paid_at !== null,
        ];
    }
}