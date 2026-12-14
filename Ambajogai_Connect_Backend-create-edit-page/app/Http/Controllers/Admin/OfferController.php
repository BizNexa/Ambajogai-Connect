<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class OfferController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $offers = Offer::latest()->paginate(10);
        return view('admin.offers.index', compact('offers'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('admin.offers.create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, Offer $offer)
    {
        $request->validate([
            'discount_name' => 'required|string|max:255',
            'item_name' => 'required|string|max:255',
            'place_name' => 'required|string|max:255',
            'image' => 'nullable|image|mimes:jpg,png,jpeg|max:10240',
            'description' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'address' => 'nullable|string|max:255',
            'contact_no' => 'nullable|string|max:20',
            'offer_type' => 'nullable|string|max:100',
            'offer_status' => 'required|in:active,inactive',
            'discount' => 'nullable|numeric|min:0|max:100',
        ]);


        $offer->user_id = auth()->guard('web')->user()->id;
        $offer->discount_name = $request->discount_name;
        $offer->item_name = $request->item_name;
        $offer->place_name = $request->place_name;
        $offer->image = $request->image;
        $offer->description = $request->description;
        $offer->price = $request->price;
        $offer->address = $request->address;
        $offer->contact_no = $request->contact_no;
        $offer->offer_type = $request->offer_type;
        $offer->offer_status = $request->offer_status;
        $offer->discount = $request->discount;

        if ($request->hasFile('image')) {
            $filename = time() . '_' . Str::random(6) . '.' . $request->image->extension();
            $request->image->move(public_path('images/offer'), $filename);
            $offer->image = 'images/offer/'.$filename;
        }

        $offer->save();

        return redirect()->route('offers.index')->with('success', 'Offer created successfully!');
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
    public function edit(Offer $offer)
    {
        return view('admin.offers.edit', compact('offer'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Offer $offer)
    {
        $request->validate([
            'discount_name' => 'required|string|max:255',
            'item_name' => 'required|string|max:255',
            'place_name' => 'required|string|max:255',
            'image' => 'nullable|image|mimes:jpg,png,jpeg|max:10240',
            'description' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'address' => 'nullable|string|max:255',
            'contact_no' => 'nullable|string|max:20',
            'offer_type' => 'nullable|string|max:100',
            'offer_status' => 'required|in:active,inactive',
            'discount' => 'nullable|numeric|min:0|max:100',
        ]);

        $offer->user_id = auth()->guard('web')->user()->id;
        $offer->discount_name = $request->discount_name;
        $offer->item_name = $request->item_name;
        $offer->place_name = $request->place_name;
        $offer->image = $request->image;
        $offer->description = $request->description;
        $offer->price = $request->price;
        $offer->address = $request->address;
        $offer->contact_no = $request->contact_no;
        $offer->offer_type = $request->offer_type;
        $offer->offer_status = $request->offer_status;
        $offer->discount = $request->discount;

        if ($request->hasFile('image')) {

            if (file_exists(public_path($offer->image))) {
                unlink(public_path($offer->image));
            }

            $filename = time() . '_' . Str::random(6) . '.' . $request->image->extension();
            $request->image->move(public_path('images/offer'), $filename);
            $offer->image = 'images/offer/'.$filename;
        }

        $offer->save();


        return redirect()->route('offers.index')->with('success', 'Offer updated successfully!');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Offer $offer)
    {
        if ($offer->image) {
            if (file_exists(public_path($offer->image))) {
                unlink(public_path($offer->image));
            }
        }
        $offer->delete();

        return redirect()->route('offers.index')->with('success', 'Offer deleted successfully!');

    }
}
