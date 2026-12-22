<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

class OwnedContentPolicy
{
    public function view(?User $user, Model $content): bool
    {
        if (
            $content->status === 'approved'
            && (! $content->expires_at || Carbon::parse($content->expires_at)->isFuture())
        ) {
            return true;
        }

        return $user !== null
            && ((int) $content->user_id === (int) $user->getKey() || $this->isAdmin($user));
    }

    public function update(User $user, Model $content): bool
    {
        return (int) $content->user_id === (int) $user->getKey() || $this->isAdmin($user);
    }

    public function delete(User $user, Model $content): bool
    {
        return $this->update($user, $content);
    }

    private function isAdmin(User $user): bool
    {
        return $user->roles()->whereIn('name', ['Admin', 'Super Admin'])->exists();
    }
}
