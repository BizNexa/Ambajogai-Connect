<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\PasswordResetOtpMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class PasswordResetController extends Controller
{
    public function forgot(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:255']]);
        $user = User::where('email', $data['email'])->first();

        if ($user) {
            $otp = (string) random_int(100000, 999999);
            DB::table('password_reset_otps')->where('email', $user->email)->delete();
            DB::table('password_reset_otps')->insert([
                'email' => $user->email,
                'token_hash' => Hash::make($otp),
                'attempts' => 0,
                'expires_at' => now()->addMinutes(10),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            Mail::to($user->email)->send(new PasswordResetOtpMail($otp));
        }

        return response()->json([
            'message' => 'If the email is registered, a password reset code has been sent.',
        ]);
    }

    public function verify(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'otp' => ['required', 'digits:6'],
        ]);
        $record = $this->validOtp($data['email'], $data['otp']);

        if (! $record) {
            return response()->json([
                'verified' => false,
                'message' => 'The reset code is invalid or expired.',
            ], 422);
        }

        return response()->json(['verified' => true]);
    }

    public function reset(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'otp' => ['required', 'digits:6'],
            'password' => ['required', 'string', 'min:8'],
            'confirmPassword' => ['required', 'same:password'],
        ]);
        $record = $this->validOtp($data['email'], $data['otp']);
        if (! $record) {
            throw ValidationException::withMessages([
                'otp' => ['The reset code is invalid or expired.'],
            ]);
        }

        $user = User::where('email', $data['email'])->firstOrFail();
        $user->password = $data['password'];
        $user->save();
        DB::table('password_reset_otps')->where('email', $data['email'])->delete();

        return response()->json(['message' => 'Password reset successfully.']);
    }

    private function validOtp(string $email, string $otp): ?object
    {
        $record = DB::table('password_reset_otps')
            ->where('email', $email)
            ->where('expires_at', '>', now())
            ->where('attempts', '<', 5)
            ->latest('id')
            ->first();

        if ($record && Hash::check($otp, $record->token_hash)) {
            return $record;
        }

        if ($record) {
            DB::table('password_reset_otps')->where('id', $record->id)->increment('attempts');
        }

        return null;
    }
}
