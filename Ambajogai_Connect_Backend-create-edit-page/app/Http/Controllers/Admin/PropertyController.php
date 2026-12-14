<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Properties;
use Illuminate\Http\Request;
use App\Models\PropertyImages;
use Illuminate\Support\Str;

class PropertyController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $properties = Properties::latest()->get();
        return view('admin.properties.index', compact('properties'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('admin.properties.create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
//        dd($request->all());
        $request->validate([
            'image' => 'required|array',
            'properties_type' => 'required',
            'city' => 'required',
            'locality' => 'required',
            'landmark' => 'required',
            'contact_no' => 'required',
            'description' => 'required',
        ]);

        $property = new Properties();
        $property->user_id = auth()->guard('web')->user()->id;
        $property->title = $request->title;
        $property->full_location = $request->full_location;
        $property->properties_type = $request->properties_type;
        $property->city = $request->city;
        $property->locality = $request->locality;
        $property->price = $request->price;
        $property->landmark = $request->landmark;
        $property->contact_no = $request->contact_no;
        $property->description = $request->description;


        // Store Multiple Images
        if ($request->hasFile('images')) {

            foreach ($request->file('images') as $image) {

                $filename = time() . '_' . Str::random(6) . '.' . $request->image->extension();
                $image->move(public_path('images/properties'), $filename);

                $properImage = new PropertyImages();
                $properImage->property_id = $property->id;
                $properImage->images = 'images/properties/' . $filename;
                $properImage->save();
            }
        }

        $property->save();

        return redirect()->route('properties.index')->with('success', 'Property created successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Properties $property)
    {
        // Convert facilities JSON back to array for checkboxes
        $property->facilities = $property->facilities ? json_decode($property->facilities, true) : [];

        return view('admin.properties.edit', compact('property'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Properties $property)
    {

        $request->validate([
            'image' => 'required|array',
            'properties_type' => 'required',
            'city' => 'required',
            'locality' => 'required',
            'landmark' => 'required',
            'contact_no' => 'required',
            'description' => 'required',
        ]);

        $property->user_id = auth()->guard('web')->user()->id;
        $property->title = $request->title;
        $property->full_location = $request->full_location;
        $property->properties_type = $request->properties_type;
        $property->city = $request->city;
        $property->locality = $request->locality;
        $property->price = $request->price;
        $property->landmark = $request->landmark;
        $property->contact_no = $request->contact_no;
        $property->description = $request->description;


        // Optional: delete old images if you want to replace
        if ($request->hasFile('images')) {

            $propertyImages = PropertyImages::where('property_id', $property->id)->get();
            foreach ($propertyImages as $propertyImage) {
                if(file_exists(public_path($propertyImage->images))) {
                    unlink(public_path($propertyImage->images));
                }
                $propertyImage->delete();
            }

            foreach ($request->file('images') as $image) {

                $filename = time() . '_' . Str::random(6) . '.' . $request->image->extension();
                $image->move(public_path('images/properties'), $filename);

                $properImage = new PropertyImages();
                $properImage->property_id = $property->id;
                $properImage->images = 'images/properties/' . $filename;
                $properImage->save();

            }
        }

        $property->save();

        return redirect()->route('properties.index')->with('success', 'Property updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Properties $property)
    {
        if ($property->media_file && file_exists(public_path($property->media_file))) {
            unlink(public_path($property->media_file));
        }

        $property->delete();

        return redirect()->route('properties.index')->with('success', 'Property deleted successfully.');
    }
}
