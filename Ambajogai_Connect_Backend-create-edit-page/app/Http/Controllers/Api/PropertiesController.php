<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Properties;
use Illuminate\Http\Request;
use App\Http\Requests\Api\PropertiesStoreRequest;
use App\Http\Requests\Api\PropertieUpdateRequest;
use App\Http\Resources\PropertiesResource;
use Illuminate\Support\Str;
use App\Models\PropertyImages;
use Illuminate\Support\Facades\Gate;
use App\Support\ContentVisibility;

class PropertiesController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $properties = ContentVisibility::published(Properties::query())->latest()->paginate(20);

        return PropertiesResource::collection($properties);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PropertiesStoreRequest $request)
    {
        $user_id = auth('api')->user()->id;
        $properties = new Properties();
        $properties->user_id = $user_id;
        $properties->status = 'pending';
        $properties->title = $request->input('title');
        $properties->slug = Str::slug($properties->title);
        $properties->full_location = $request->input('full_location');
        $properties->properties_type = $request->input('properties_type');
        $properties->city = $request->input('city');
        $properties->locality = $request->input('locality');
        $properties->price = $request->input('price');
        $properties->landmark = $request->input('landmark');
        $properties->contact_no = $request->input('contact_no');
        $properties->description = $request->input('description');
        $properties->save();

        if ($request->image) {
            foreach ($request->image as $base64Image) {
//                dd($base64Image);
                list($type, $data) = explode(';', $base64Image);
                list(, $data) = explode(',', $data);
                $data = base64_decode($data);
                preg_match('/image\/(.*?);/', $type, $matches);
                $extension = $matches[1] ?? 'png';
                $fileName = Str::random(40) . '.' . $extension;
                $destinationPath = public_path('images/properties');
                file_put_contents($destinationPath . '/' . $fileName, $data);

                $properImage = new PropertyImages();
                $properImage->property_id = $properties->id;
                $properImage->images = 'images/properties/' . $fileName;
                $properImage->save();
            }
        }

        return new PropertiesResource($properties);
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $properties = Properties::findOrFail($id);
        Gate::authorize('view', $properties);
        $properties->increment('views_count');
        return new PropertiesResource($properties);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit($id)
    {
        $properties = Properties::where('id', $id)->first();
        return new PropertiesResource($properties);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(PropertieUpdateRequest $request, $id)
    {
        $properties = Properties::findOrFail($id);
        Gate::authorize('update', $properties);
        $properties->title = $request->input('title');
        $properties->slug = Str::slug($properties->title);
        $properties->full_location = $request->input('full_location');
        $properties->properties_type = $request->input('properties_type');
        $properties->city = $request->input('city');
        $properties->locality = $request->input('locality');
        $properties->price = $request->input('price');
        $properties->landmark = $request->input('landmark');
        $properties->contact_no = $request->input('contact_no');
        $properties->description = $request->input('description');
        ContentVisibility::submitForReview($properties);
        $properties->save();

        if ($request->image) {
            PropertyImages::where('property_id', $properties->id)->delete();

            foreach ($request->image as $base64Image) {
                list($type, $data) = explode(';', $base64Image);
                list(, $data) = explode(',', $data);
                $data = base64_decode($data);
                preg_match('/image\/(.*?);/', $type, $matches);
                $extension = $matches[1] ?? 'png';
                $fileName = Str::random(40) . '.' . $extension;
                $destinationPath = public_path('images/properties');
                file_put_contents($destinationPath . '/' . $fileName, $data);

                $properImage = new PropertyImages();
                $properImage->property_id = $properties->id;
                $properImage->images = 'images/properties/' . $fileName;
                $properImage->save();
            }
        }

        return new PropertiesResource($properties);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $properties = Properties::findOrFail($id);
        Gate::authorize('delete', $properties);
        $properties->delete();
        $message = 'Property Deleted';
        return response()->json(['message' => $message], 204);
    }


    public function allProperties($location = null, $type = null)
    {

        $properties = ContentVisibility::published(Properties::query());
        if ($location) {
            $properties = $properties->where('city', $location);
        }
        if ($type) {
            $properties = $properties->where('properties_type', $type);
        }
        $properties = $properties->latest()->paginate(20);
        return PropertiesResource::collection($properties);
    }
}
