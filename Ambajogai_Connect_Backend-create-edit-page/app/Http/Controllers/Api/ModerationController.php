<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BuySell;
use App\Models\Event;
use App\Models\Job;
use App\Models\News;
use App\Models\Offer;
use App\Models\Properties;
use Illuminate\Http\Request;

class ModerationController extends Controller
{
    private const MODELS = [
        'news' => News::class,
        'offers' => Offer::class,
        'events' => Event::class,
        'jobs' => Job::class,
        'properties' => Properties::class,
        'buy-sell' => BuySell::class,
    ];

    public function update(Request $request, string $type, int $id)
    {
        abort_unless(isset(self::MODELS[$type]), 404);
        $user = auth('api')->user();
        abort_unless($user->roles()->whereIn('name', ['Admin', 'Super Admin'])->exists(), 403);

        $data = $request->validate([
            'status' => ['required', 'in:approved,rejected'],
            'reason' => ['nullable', 'string', 'max:2000'],
            'is_featured' => ['sometimes', 'boolean'],
        ]);
        $model = self::MODELS[$type];
        $content = $model::query()->findOrFail($id);

        $content->status = $data['status'];
        $content->moderation_reason = $data['reason'] ?? null;
        $content->reviewed_by = $user->getKey();
        $content->reviewed_at = now();
        if ($data['status'] !== 'approved') {
            $content->is_featured = false;
        } elseif (array_key_exists('is_featured', $data)) {
            $content->is_featured = (bool) $data['is_featured'];
        }
        if ($content->getAttribute('approved_at') !== null || $type === 'news') {
            $content->approved_at = $data['status'] === 'approved' ? now() : null;
        }
        $content->save();

        return response()->json(['data' => $content->fresh()]);
    }
}
