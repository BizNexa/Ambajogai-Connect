<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BuySell;
use App\Models\Event;
use App\Models\Job;
use App\Models\News;
use App\Models\Offer;
use App\Models\Properties;
use App\Support\ContentVisibility;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class ContentDiscoveryController extends Controller
{
    private const MODULES = [
        'news' => [News::class, 'title', ['title', 'content'], null],
        'offers' => [Offer::class, 'discount_name', ['discount_name', 'item_name', 'description', 'place_name'], 'offer_type'],
        'events' => [Event::class, 'title', ['title', 'description', 'city'], 'type'],
        'jobs' => [Job::class, 'job_designation', ['job_designation', 'job_description', 'category'], 'category'],
        'properties' => [Properties::class, 'title', ['title', 'description', 'city', 'locality'], 'properties_type'],
        'buy-sell' => [BuySell::class, 'name', ['name', 'description', 'category'], 'category'],
    ];

    public function home()
    {
        $modules = [];
        foreach (self::MODULES as $type => [$model, $titleColumn, $searchColumns]) {
            $base = ContentVisibility::published($model::query());
            $modules[$type] = [
                'featured' => $this->listing((clone $base)->where('is_featured', true)->latest()->limit(8)->get(), $type, $titleColumn),
                'latest' => $this->listing((clone $base)->latest()->limit(8)->get(), $type, $titleColumn),
            ];
        }

        return response()->json(['data' => $modules]);
    }

    public function search(Request $request)
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:1', 'max:200'],
            'type' => ['nullable', 'string', 'in:news,offers,events,jobs,properties,buy-sell'],
            'category' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string', 'in:latest,oldest,popular'],
            'page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);
        $types = ! empty($validated['type']) ? [$validated['type']] : array_keys(self::MODULES);
        $sort = $validated['sort'] ?? 'latest';
        $results = [];
        $total = 0;
        $pageNumber = (int) ($validated['page'] ?? 1);
        $offset = ($pageNumber - 1) * 20;

        foreach ($types as $type) {
            [$model, $titleColumn, $searchColumns, $categoryColumn] = self::MODULES[$type];
            if (! empty($validated['category']) && $categoryColumn === null) {
                continue;
            }
            $query = ContentVisibility::published($model::query())
                ->where(function (Builder $query) use ($searchColumns, $validated): void {
                    foreach ($searchColumns as $index => $column) {
                        $method = $index === 0 ? 'where' : 'orWhere';
                        $query->{$method}($column, 'like', '%' . $validated['q'] . '%');
                    }
                });
            if (! empty($validated['category']) && $categoryColumn !== null) {
                $query->where($categoryColumn, $validated['category']);
            }
            if ($sort === 'oldest') {
                $query->oldest();
            } elseif ($sort === 'popular') {
                $query->orderByDesc('views_count')->latest();
            } else {
                $query->latest();
            }

            $total += (clone $query)->count();
            $results = array_merge(
                $results,
                $this->listing($query->limit($offset + 20)->get(), $type, $titleColumn)
            );
        }

        usort($results, function (array $left, array $right) use ($sort): int {
            if ($sort === 'popular' && $left['views_count'] !== $right['views_count']) {
                return $right['views_count'] <=> $left['views_count'];
            }
            $comparison = strcmp((string) $left['created_at'], (string) $right['created_at']);
            return $sort === 'oldest' ? $comparison : -$comparison;
        });
        $results = array_slice($results, $offset, 20);

        return response()->json([
            'data' => $results,
            'meta' => [
                'page' => $pageNumber,
                'per_page' => 20,
                'total' => $total,
                'last_page' => max(1, (int) ceil($total / 20)),
            ],
        ]);
    }

    private function listing(iterable $records, string $type, string $titleColumn): array
    {
        return collect($records)->map(function ($record) use ($type, $titleColumn): array {
            $summaryColumn = match ($type) {
                'news' => 'content',
                'jobs' => 'job_description',
                default => 'description',
            };

            return [
                'type' => $type,
                'id' => $record->id,
                'title' => $record->{$titleColumn},
                'slug' => $record->slug,
                'summary' => $record->{$summaryColumn} ?? null,
                'is_featured' => (bool) $record->is_featured,
                'views_count' => (int) $record->views_count,
                'created_at' => $record->created_at,
            ];
        })->all();
    }
}
