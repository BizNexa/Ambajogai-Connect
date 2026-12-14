<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\News;
use Illuminate\Http\Request;
use RealRashid\SweetAlert\Facades\Alert;

class NewsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $news = News::all();
        return view('admin.news.index', compact('news'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {

        return view('admin.news.create');
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(Request $request)
    {
        $request->validate([
            'title'      => 'required',
            'content'    => 'required',
            'media_type' => 'required|in:image,link',
            'media_file' => 'nullable|required_if:media_type,image|mimes:jpg,jpeg,png,gif,mp4|max:20480',
            'media_link'  => 'nullable|required_if:media_type,link|url',
        ]);

        $news = new News();
        $news->title = $request->title;
        $news->content = $request->content;
        $news->user_id = auth()->id() ?? 1;
        $news->media_type = $request->media_type;

        if ($request->media_type === 'image' && $request->hasFile('media_file')) {
            $filename = time() . '.' . $request->media_file->extension();
            $request->media_file->move(public_path('uploads/news'), $filename);
            $news->media_file = $filename;
        } elseif ($request->media_type === 'link') {
            $news->media_link = $request->media_link;
        }

        $news->save();


        return redirect()->route('news.index')->with('success', 'News created successfully.');
    }


    /**
     * Display the specified resource.
     */
    public function show(News $news)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(News $news)
    {
        return view('admin.news.edit', compact('news'));
    }

    /**
     * Update the specified resource in storage.
     */

    public function update(Request $request, News $news)
    {
        $request->validate([
            'title'      => 'required',
            'content'    => 'required',
            'media_type' => 'required|in:image,link',
            'media_file' => 'nullable|required_if:media_type,image|mimes:jpg,jpeg,png,gif,mp4|max:20480',
            'media_link'  => 'nullable|required_if:media_type,link|url',
        ]);

        $news->title = $request->title;
        $news->content = $request->content;
        $news->media_type = $request->media_type;

        if ($request->media_type === 'image' && $request->hasFile('media_file')) {
            $filename = time() . '.' . $request->media_file->extension();
            $request->media_file->move(public_path('uploads/news'), $filename);
            $news->media_file = $filename;
            $news->media_link = null;
        } elseif ($request->media_type === 'link') {
            $news->media_link = $request->media_link;
            $news->media_file = null;
        }

        $news->save();

        return redirect()->route('news.index')->with('success', 'News updated successfully.');
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(News $news)
    {
        $news->delete();
        return redirect()->route('news.index')->with('success', 'News deleted successfully!');
    }
}
