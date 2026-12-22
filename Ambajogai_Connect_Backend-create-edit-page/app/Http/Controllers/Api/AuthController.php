<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;

class AuthController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422); // Unprocessable Entity
        }
        $credentials = request(['email', 'password']);

        if (! $token = auth()->guard('api')->attempt($credentials)) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
        $user = User::where('email', $request->email)->first();
        return response()->json([
            'message' => 'Login successful',
            'user' => $user,
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth()->factory()->getTTL() * 60
        ]);
    }

    public function logout(Request $request)
    {
        auth('api')->logout();

        return response()->json(['message' => 'Successfully logged out']);

    }

    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users',
            'password' => 'required|string|min:8',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422); // Unprocessable Entity
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);
        $role = Role::firstOrCreate(['name' => 'User', 'guard_name' => 'web']);
        $user->assignRole($role);
        return response()->json([
            'message' => 'Register successful',
        ], 200);
    }
    public function user(Request $request)
    {
        return response()->json(auth('api')->user());
    }

    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'old_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'min:8', 'different:old_password'],
        ]);
        $user = auth('api')->user();

        if (! Hash::check($data['old_password'], $user->password)) {
            throw ValidationException::withMessages([
                'old_password' => ['The current password is incorrect.'],
            ]);
        }

        $user->password = $data['new_password'];
        $user->save();
        auth('api')->logout();

        return response()->json(['message' => 'Password changed successfully.']);
    }

    public function googlePost(Request $request)
    {
        $idToken = $request->input('idToken', $request->input('id_token'));
        if (! is_string($idToken) || strlen($idToken) > 10000 || $idToken === '') {
            return response()->json(['message' => 'A Google ID token is required.'], 422);
        }
        $clientId = config('services.google.client_id');
        if (! $clientId) {
            return response()->json(['message' => 'Google sign-in is not configured.'], 503);
        }

        $googleResponse = Http::timeout(5)->get('https://oauth2.googleapis.com/tokeninfo', [
            'id_token' => $idToken,
        ]);
        if (! $googleResponse->successful()) {
            return response()->json(['message' => 'Google token could not be verified.'], 401);
        }

        $claims = $googleResponse->json();
        if (
            ! is_array($claims)
            || ($claims['aud'] ?? null) !== $clientId
            || ! in_array($claims['email_verified'] ?? null, ['true', true], true)
            || empty($claims['email'])
            || empty($claims['sub'])
        ) {
            return response()->json(['message' => 'Google token is invalid.'], 401);
        }

        $user = User::firstOrCreate(
            ['email' => $claims['email']],
            [
                'name' => $claims['name'] ?? $claims['email'],
                'password' => Hash::make(\Illuminate\Support\Str::random(48)),
                'email_verified_at' => now(),
            ]
        );
        if ($user->wasRecentlyCreated) {
            $user->assignRole(Role::firstOrCreate(['name' => 'User', 'guard_name' => 'web']));
        }
        $token = auth('api')->login($user);

        return response()->json([
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
            'user' => $user,
        ]);
    }

    public function refresh()
    {
        return $this->respondWithToken(auth()->refresh());
    }

    protected function respondWithToken($token)
    {
        return response()->json([
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth()->factory()->getTTL() * 60
        ]);
    }
}
