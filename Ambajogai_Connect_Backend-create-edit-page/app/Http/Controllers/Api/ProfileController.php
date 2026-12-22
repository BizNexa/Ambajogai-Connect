<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    public function show()
    {
        return response()->json(auth('api')->user());
    }

    public function update(Request $request)
    {
        $user = auth('api')->user();
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'profile_image' => ['nullable', 'string', 'max:7000000'],
        ]);

        if (array_key_exists('profile_image', $data) && $data['profile_image'] !== null && $data['profile_image'] !== '') {
            $path = $this->storeProfileImage($data['profile_image']);
            $user->profile_image = 'storage/' . $path;
        }

        if (array_key_exists('name', $data)) {
            $user->name = $data['name'];
        }
        if (array_key_exists('email', $data)) {
            $user->email = $data['email'];
        }
        $user->save();

        return response()->json([
            'message' => 'Profile updated successfully.',
            'user' => $user->fresh(),
        ]);
    }

    private function storeProfileImage(string $dataUri): string
    {
        if (! preg_match('/^data:image\\/(jpeg|png|webp);base64,([A-Za-z0-9+\\/=\\r\\n]+)$/', $dataUri, $matches)) {
            throw ValidationException::withMessages([
                'profile_image' => ['The profile image must be a PNG, JPEG, or WebP data URI.'],
            ]);
        }

        $contents = base64_decode($matches[2], true);
        if ($contents === false || strlen($contents) > 5 * 1024 * 1024) {
            throw ValidationException::withMessages([
                'profile_image' => ['The profile image must be at most 5 MB.'],
            ]);
        }

        $image = getimagesizefromstring($contents);
        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (! $image || ! in_array($image['mime'], $allowedMimeTypes, true)) {
            throw ValidationException::withMessages([
                'profile_image' => ['The uploaded content is not a supported image.'],
            ]);
        }

        $extension = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$image['mime']];
        $path = 'profile_images/' . \Illuminate\Support\Str::random(40) . '.' . $extension;
        if (! Storage::disk('public')->put($path, $contents)) {
            throw new \RuntimeException('Unable to store the profile image.');
        }

        return $path;
    }
}
