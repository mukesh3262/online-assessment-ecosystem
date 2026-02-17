<?php

declare(strict_types=1);

namespace App\Models;

use App\Helpers\Helper;
use App\Notifications\Frontend\EmailVerificationNotification;
use Carbon\Carbon;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Facades\Storage;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasUuids, HasFactory, Notifiable, SoftDeletes, LogsActivity;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */

    protected $fillable = [
        'uuid',
        'first_name',
        'last_name',
        'assessment_class',
        'school_name',
        'username',
        'email',
        'email_verified_at',
        'password',
        'must_change_password',
        'locale',
        'isd_code',
        'mobile',
        'email_otp',
        'email_otp_expired_at',
        'profile_photo',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The model's default values for appends.
     *
     * @var array
     */
    protected $appends = [
        'profile_photo_url',
        'full_name',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'email_otp_expired_at' => 'datetime',
            'password' => 'hashed',
            'must_change_password' => 'boolean',
        ];
    }

    /**
     * Returns an array of unique identifiers for the model.
     *
     * By default, this includes the "uuid" field
     *
     * @return array<string>
     */
    public function uniqueIds()
    {
        return ['uuid'];
    }

    /**
     * Get the route key for the model.
     *
     * @return string
     */
    public function getRouteKeyName()
    {
        return 'uuid';
    }

    public function getFullNameAttribute()
    {
        return trim("{$this->first_name} {$this->last_name}");
    }
   
    protected function profilePhotoUrl(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->profile_photo  ? Storage::url('/user/'.$this->profile_photo) : asset("/storage/user/{$this->profile_photo}"),
        );
    }
    
    public function sendEmailVerificationNotification($otp="")
    {
        $this->notify(new EmailVerificationNotification($otp));
    }

    public function sendOTP()
    {
        $otp = Helper::generateOtp();
        
        $this->update([
            'email_otp' => $otp,
            'email_otp_expired_at' => Carbon::now()->addMinutes(config('constant.otp_expires_in')),
        ]);

        // Send OTP email
        $this->sendEmailVerificationNotification($otp);
    }

    public function notifications(){
        return $this->hasMany(Notification::class, 'receiver_id', 'id');
    }

    public function examAttendees()
    {
        return $this->hasMany(ExamAttendee::class, 'user_id', 'id');
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('user')
            ->logOnly(['first_name', 'last_name', 'assessment_class', 'school_name', 'mobile', 'email'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }
    
    public function getDescriptionForEvent(string $eventName): string
    {
        return "User has been {$eventName}";
    }
}
