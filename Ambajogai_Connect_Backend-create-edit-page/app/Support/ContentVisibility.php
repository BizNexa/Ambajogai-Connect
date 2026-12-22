<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class ContentVisibility
{
    public static function published(Builder $query): Builder
    {
        return $query
            ->where('status', 'approved')
            ->where(function (Builder $query): void {
                $query->whereNull('expires_at')->orWhere('expires_at', '>', now());
            });
    }

    public static function submitForReview(Model $content): void
    {
        $content->status = 'pending';
        $content->moderation_reason = null;
        $content->reviewed_by = null;
        $content->reviewed_at = null;
        if ($content->getAttribute('approved_at') !== null) {
            $content->approved_at = null;
        }
    }
}
