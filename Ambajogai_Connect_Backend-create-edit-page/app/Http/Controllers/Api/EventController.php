<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;
use App\Http\Resources\EventResource;
use App\Http\Requests\Api\EventStoreRequest;
use App\Http\Requests\Api\EventUpdateRequest;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Gate;
use App\Support\ContentVisibility;

class EventController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $event = ContentVisibility::published(Event::query())->latest()->paginate(20);

        return EventResource::collection($event);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(EventStoreRequest $request)
    {
        $event = new Event();
        $event->type = $request->type;
        $event->user_id = auth('api')->user()->id;
        $event->status = 'pending';
        $event->title = $request->title;
        $event->slug = Str::slug($event->title);
        $event->description = $request->description;
        $event->event_date = date('Y-m-d',strtotime($request->date));
        $event->event_time = date('H:i:s',strtotime($request->time));
        $event->city = $request->city;
        if ($request->image) {
            $base64Image = $request->input('image');
            list($type, $data) = explode(';', $base64Image);
            list(, $data) = explode(',', $data);
            $data = base64_decode($data);
            preg_match('/image\/(.*?);/', $type, $matches);
            $extension = $matches[1] ?? 'png';
            $fileName = Str::random(40) . '.' . $extension;
            $destinationPath = public_path('images/event');
            file_put_contents($destinationPath . '/' . $fileName, $data);
            $event->image = 'images/event/'.$fileName;
        }
        $event->link = $request->link;
        $event->save();

        return new EventResource($event);
    }

    /**
     * Display the specified resource.
     */
    public function show(Event $event)
    {
        Gate::authorize('view', $event);
        $event->increment('views_count');
        return new EventResource($event);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Event $event)
    {
        return new EventResource($event);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(EventUpdateRequest $request, Event $event)
    {
        Gate::authorize('update', $event);
        $event->type = $request->type;
        $event->title = $request->title;
        $event->slug = Str::slug($event->title);
        $event->description = $request->description;
        $event->event_date = date('Y-m-d',strtotime($request->date));
        $event->event_time = date('H:i:s',strtotime($request->time));
        $event->city = $request->city;
        if ($request->image) {
            // Get the uploaded file

            $base64Image = $request->input('image');
            list($type, $data) = explode(';', $base64Image);
            list(, $data) = explode(',', $data);
            $data = base64_decode($data);
            preg_match('/image\/(.*?);/', $type, $matches);
            $extension = $matches[1] ?? 'png';
            $fileName = Str::random(40) . '.' . $extension;
            $destinationPath = public_path('images/event');
            if (file_exists(public_path() . $event->image)) {
                // Define the destination path within the public folder
                $destinationPath = public_path('images/event'); // This targets public/images
                if (file_exists(public_path() . $event->image)) {
                    unlink(public_path() . $event->image);
                }
                file_put_contents($destinationPath . '/' . $fileName, $data);
                $event->image = 'images/event/' . $fileName;
            }
        }
        $event->link = $request->link;
        ContentVisibility::submitForReview($event);
        $event->save();

        return new EventResource($event);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Event $event)
    {
        Gate::authorize('delete', $event);
        $event->delete();
        $message = 'Event Deleted';
        return response()->json(compact('message'), 204);
    }

    public function allEvents()
    {
        $events = ContentVisibility::published(Event::query())->latest()->paginate(20);
        return EventResource::collection($events);
    }
}
