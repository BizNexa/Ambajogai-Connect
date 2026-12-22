<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BuySell;
use App\Models\Event;
use App\Models\Job;
use App\Models\News;
use App\Models\Offer;
use App\Models\Properties;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class ModerationController extends Controller
{
    private const MODELS = [
        'news' => [News::class, 'title', 'content'],
        'offers' => [Offer::class, 'discount_name', 'description'],
        'events' => [Event::class, 'title', 'description'],
        'jobs' => [Job::class, 'job_designation', 'job_description'],
        'properties' => [Properties::class, 'title', 'description'],
        'buy-sell' => [BuySell::class, 'name', 'description'],
    ];

    public function index()
    {
        $pending = new Collection();
        foreach (self::MODELS as $type => [$model, $titleColumn, $summaryColumn]) {
            $items = $model::where('status', 'pending')->latest()->get();
            foreach ($items as $item) {
                $pending->push([
                    'type' => $type,
                    'id' => $item->id,
                    'title' => $item->{$titleColumn} ?: '(Untitled listing)',
                    'summary' => $item->{$summaryColumn},
                    'user_id' => $item->user_id,
                    'created_at' => $item->created_at,
                ]);
            }
        }

        return view('admin.moderation.index', [
            'pending' => $pending->sortByDesc('created_at')->values(),
        ]);
    }

    public function update(Request $request, string $type, int $id)
    {
        abort_unless(isset(self::MODELS[$type]), 404);
        $data = $request->validate([
            'status' => ['required', 'in:approved,rejected'],
            'reason' => ['nullable', 'string', 'max:2000'],
            'is_featured' => ['sometimes', 'boolean'],
        ]);

        [$model] = self::MODELS[$type];
        $content = $model::findOrFail($id);

        $content->status = $data['status'];
        $content->moderation_reason = $data['reason'] ?? null;
        $content->reviewed_by = $request->user('web')->id;
        $content->reviewed_at = now();
        $content->is_featured = $data['status'] === 'approved' && (bool) ($data['is_featured'] ?? false);
        if ($type === 'news') {
            $content->approved_at = $data['status'] === 'approved' ? now() : null;
        }
        $content->save();

        return redirect()->route('moderation.index')->with('success', 'Listing review saved.');
    }
}
