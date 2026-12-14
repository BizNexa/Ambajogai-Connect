<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EventController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $events = Event::latest()->get();
        return view('admin.events.index', compact('events'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('admin.events.create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
//        dd($request->all());
//        $request->validate([
//            'title' => 'required',
//            'event_type' => 'required',
//            'event_date' => 'required',
//            'event_time' => 'required',
//            'description' => 'required',
//            'media_file' => 'required|string',
//            'city' => 'required',
//        ]);

        $event = new Event();
        $event->type        = $request->event_type;
        $event->title       = $request->title;
        $event->description = $request->description;
        $event->city        = $request->city;
        $event->event_date = $request->event_date;
        $event->event_time = $request->event_time;
        $event->link        = $request->event_link;
        $event->user_id     = Auth::guard('web')->user()->id; // assuming events are created by logged-in admin

        if ($request->hasFile('media_file')) {
            $filename = time() . '.' . $request->media_file->extension();
            $request->media_file->move(public_path('images/event'), $filename);
            $event->image = 'images/event/'.$filename;
        }

        $event->save();

        return redirect()->route('events.index')->with('success', 'Event created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Event $event)
    {
        return view('admin.events.edit', compact('event'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Event $event)
    {
        $event->type        = $request->event_type;
        $event->title       = $request->title;
        $event->description = $request->description;
        $event->city        = $request->city;
        $event->event_date = $request->event_date;
        $event->event_time = $request->event_time;
        $event->link        = $request->event_link;

        if ($request->hasFile('media_file')) {
            $filename = time() . '.' . $request->media_file->extension();
            $request->media_file->move(public_path('images/event'), $filename);
            $event->image = 'images/event/'.$filename;
        }

        $event->save();

        return redirect()->route('events.index')->with('success', 'Event updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Event $event)
    {
        $event->delete();
        return redirect()->route('events.index')->with('success', 'Event deleted successfully.');
    }
}
