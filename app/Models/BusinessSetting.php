<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BusinessSetting extends Model
{
    protected $table = 'business_settings';

    protected $fillable = ['name', 'value'];

    public const DEFAULTS = [
        'phone' => '0991 046 6415',
        'address' => '[Address — to be confirmed]',
        'hours' => '[Business hours — to be confirmed]',
        'facebook' => 'MZ Autoworks',
        'facebook_url' => 'https://www.facebook.com/',
    ];

    /** Stored values with defaults for anything empty. */
    public static function values(): array
    {
        $stored = static::query()->pluck('value', 'name')->all();
        $stored = array_filter($stored, fn ($v) => $v !== null && $v !== '');

        return array_merge(self::DEFAULTS, $stored);
    }

    /** Shape used by the customer website (shared to every page). */
    public static function publicMap(): array
    {
        $v = static::values();

        return [
            'phone' => $v['phone'],
            'phoneRaw' => preg_replace('/\D+/', '', $v['phone']),
            'address' => $v['address'],
            'hours' => $v['hours'],
            'facebook' => $v['facebook'],
            'facebookUrl' => $v['facebook_url'],
        ];
    }
}