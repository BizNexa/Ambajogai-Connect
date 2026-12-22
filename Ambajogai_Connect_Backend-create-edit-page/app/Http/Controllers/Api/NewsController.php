<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\News;
use App\Http\Resources\NewsResource;
use App\Http\Requests\Api\NewsStoreRequest;
use App\Http\Requests\Api\NewsUpdateRequest;
use App\Models\Tag;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Gate;
use App\Support\ContentVisibility;

class NewsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $news = ContentVisibility::published(News::query())->latest();
        if ($request->filled('tag')) {
            $tag = Tag::where('name', $request->input('tag'))->firstOrFail();
            $news->whereIn('id', $tag->news()->select('news.id'));
        }
        return NewsResource::collection($news->paginate(20));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(NewsStoreRequest $request)
    {

        $user_id = auth('api')->user()->id;

        $news = new News();
        $news->title = $request->title;
        $news->slug = Str::slug($request->title) . '-' . Str::lower(Str::random(6));
        $news->user_id = $user_id;
        $news->status = 'pending';
        $news->content = $request->description;
        $news->media_type = $request->media_type;
        $news->location = $request->city;
        if ($request->media_type == 'image' && $request->get('media_file') != null) {

            $base64Image = $request->input('media_file');
            list($type, $data) = explode(';', $base64Image);
            list(, $data) = explode(',', $data);
            $data = base64_decode($data);
            preg_match('/image\/(.*?);/', $type, $matches);
            $extension = $matches[1] ?? 'png';
            $fileName = Str::random(40) . '.' . $extension;
            $destinationPath = public_path('images/news');
            file_put_contents($destinationPath . '/' . $fileName, $data);
            $news->media_file = 'images/news/'.$fileName;

//            // Get the uploaded file
//            $image = $request->file('media_file');
//            $destinationPath = public_path('images/news');
//            $imageName = time() . '.' . $image->getClientOriginalExtension();
//            $image->move($destinationPath, $imageName);
//            $news->media_file = 'images/news/'.$imageName;
        }
        if ($request->media_type == 'link') {
            $news->media_link = $request->media_link;
        }
        $news->save();
        return new NewsResource($news);

    }

    /**
     * Display the specified resource.
     */
    public function show(News $news)
    {
        Gate::authorize('view', $news);
        $news->increment('view_count');
        $news->increment('views_count');
        return new NewsResource($news);
    }

    public function edit(News $news)
    {
        return new NewsResource($news);
    }
    /**
     * Update the specified resource in storage.
     */
    public function update(NewsUpdateRequest $request, News $news)
    {
        Gate::authorize('update', $news);
        $news->title = $request->title;
        $news->slug = Str::slug($request->title) . '-' . Str::lower(Str::random(6));
        $news->content = $request->description;
        $news->media_type = $request->media_type;
        $news->location = $request->city;
        if ($request->media_type == 'image' && $request->get('media_file')) {
            $base64Image = $request->input('media_file');
            list($type, $data) = explode(';', $base64Image);
            list(, $data) = explode(',', $data);
            $data = base64_decode($data);
            preg_match('/image\/(.*?);/', $type, $matches);
            $extension = $matches[1] ?? 'png';
            $fileName = Str::random(40) . '.' . $extension;
            if (file_exists(public_path($news->media_file))) {
                // Define the destination path within the public folder
                $destinationPath = public_path('images/news'); // This targets public/images
                if (file_exists(public_path($news->media_file))) {
                    unlink(public_path($news->media_file));
                }
                file_put_contents($destinationPath . '/' . $fileName, $data);
                $news->media_file = 'images/news/' . $fileName;
            }

        }
        if ($request->media_type == 'link') {
            $news->media_link = $request->media_link;
        }
        ContentVisibility::submitForReview($news);
        $news->save();
        return new NewsResource($news);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(News $news): \Illuminate\Http\JsonResponse
    {
        Gate::authorize('delete', $news);
        $news->delete();
        $message = [
            'message' => 'News successfully deleted.',
        ];
        return response()->json($message,  204);
    }

    public function allNews(?string $tag = null)
    {
        $news = ContentVisibility::published(News::query());
        if ($tag !== null && $tag !== '') {
            $tagModel = Tag::where('name', $tag)->firstOrFail();
            $news->whereIn('id', $tagModel->news()->select('news.id'));
        }
        $news = $news->latest()->paginate(20);
        return NewsResource::collection($news);
    }
}
