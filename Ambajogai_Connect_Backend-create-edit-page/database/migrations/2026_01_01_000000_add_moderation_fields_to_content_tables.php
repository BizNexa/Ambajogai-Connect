<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    private array $tables = [
        'news',
        'offers',
        'events',
        'abjobs',
        'properties',
        'buy_sells',
    ];

    public function up(): void
    {
        foreach ($this->tables as $tableName) {
            $existing = array_flip(Schema::getColumnListing($tableName));

            Schema::table($tableName, function (Blueprint $table) use ($existing): void {
                if (! isset($existing['status'])) {
                    $table->string('status', 20)->default('pending')->index();
                }
                if (! isset($existing['expires_at'])) {
                    $table->timestamp('expires_at')->nullable()->index();
                }
                if (! isset($existing['slug'])) {
                    $table->string('slug')->nullable()->index();
                }
                if (! isset($existing['views_count'])) {
                    $table->unsignedInteger('views_count')->default(0);
                }
                if (! isset($existing['is_featured'])) {
                    $table->boolean('is_featured')->default(false)->index();
                }
                if (! isset($existing['moderation_reason'])) {
                    $table->text('moderation_reason')->nullable();
                }
                if (! isset($existing['reviewed_by'])) {
                    $table->unsignedBigInteger('reviewed_by')->nullable()->index();
                }
                if (! isset($existing['reviewed_at'])) {
                    $table->timestamp('reviewed_at')->nullable();
                }
            });
        }

        DB::table('news')
            ->where(function ($query): void {
                $query->whereNotNull('approved_at')->orWhere('is_published', true);
            })
            ->update(['status' => 'approved']);
        DB::table('news')->update(['views_count' => DB::raw('view_count')]);

        $slugTitles = [
            'news' => 'title',
            'offers' => 'discount_name',
            'events' => 'title',
            'abjobs' => 'job_designation',
            'properties' => 'title',
            'buy_sells' => 'name',
        ];
        foreach ($slugTitles as $tableName => $titleColumn) {
            $rows = DB::table($tableName)->whereNull('slug')->select('id', $titleColumn)->orderBy('id')->get();
            foreach ($rows as $row) {
                $base = Str::slug((string) ($row->{$titleColumn} ?? ''));
                DB::table($tableName)->where('id', $row->id)->update([
                    'slug' => ($base !== '' ? $base : 'listing') . '-' . $row->id,
                ]);
            }
        }

        if (! Schema::hasColumn('users', 'profile_image')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->string('profile_image')->nullable();
            });
        }

        Schema::create('password_reset_otps', function (Blueprint $table): void {
            $table->id();
            $table->string('email')->index();
            $table->string('token_hash');
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->timestamp('expires_at')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('password_reset_otps');

        $columns = [
            'status',
            'expires_at',
            'slug',
            'views_count',
            'is_featured',
            'moderation_reason',
            'reviewed_by',
            'reviewed_at',
        ];
        foreach ($this->tables as $tableName) {
            $preserved = in_array($tableName, ['news', 'offers', 'events'], true) ? ['slug'] : [];
            $present = array_diff(
                array_intersect($columns, Schema::getColumnListing($tableName)),
                $preserved
            );
            if ($present !== []) {
                Schema::table($tableName, function (Blueprint $table) use ($present): void {
                    $table->dropColumn(array_values($present));
                });
            }
        }

        if (Schema::hasColumn('users', 'profile_image')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->dropColumn('profile_image');
            });
        }
    }
};
