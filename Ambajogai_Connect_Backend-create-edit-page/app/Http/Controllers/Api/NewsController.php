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

class NewsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(?string $tag = null)
    {

        $user_id = auth('api')->user()->id;
        $news = News::query();
        $news = $news->where('user_id', $user_id);
         if ($tag == 'latest') {
             $news = $news->latest()->get();
         }
         elseif ($tag !=  null && $tag != '') {
             $tag = Tag::where('name', $tag)->firstOrFail();
             $news = $tag->news()->get();
         }
         else
         {
             $news = $news->get()->sortByDesc('created_at');
         }

        return NewsResource::collection($news);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(NewsStoreRequest $request)
    {

        $user_id = auth('api')->user()->id;

        $news = new News();
        $news->title = $request->title;
        $news->slug = Str::slug($request->title);
        $news->user_id = $user_id;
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
        $news->increment('view_count');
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
        $news->title = $request->title;
        $news->user_id = auth('api')->user()->id;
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
        $news->approved_at = $request->approved_at;
        $news->save();
        return new NewsResource($news);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(News $news): \Illuminate\Http\JsonResponse
    {
        $news->delete();
        $message = [
            'message' => 'News successfully deleted.',
        ];
        return response()->json($message,  204);
    }

    public function allNews()
    {
        $news = News::query();
//        $news = $news->where('approved_at', '!=', null);
        $news = $news->latest()->get();
        return NewsResource::collection($news);
    }
}
