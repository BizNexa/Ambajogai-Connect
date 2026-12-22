<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\Request;
use App\Http\Resources\OfferResource;
use App\Http\Requests\Api\OfferStoreRequest;
use App\Http\Requests\Api\OfferUpdateRequest;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Gate;
use App\Support\ContentVisibility;
class OfferController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $offers = ContentVisibility::published(Offer::query())->latest()->paginate(20);
        return OfferResource::collection($offers);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(OfferStoreRequest $request)
    {
        $offer = new Offer();
        $user_id = auth('api')->user()->id;
        $offer->user_id = $user_id;
        $offer->status = 'pending';
        $offer->discount_name = $request->discount_name;
        $offer->item_name = $request->item_name;
        $offer->setSlugAttribute($request->discount_name);
        $offer->place_name = $request->place_name;
        if ($request->image) {
            $base64Image = $request->input('image');
            list($type, $data) = explode(';', $base64Image);
            list(, $data) = explode(',', $data);
            $data = base64_decode($data);
            preg_match('/image\/(.*?);/', $type, $matches);
            $extension = $matches[1] ?? 'png';
            $fileName = Str::random(40) . '.' . $extension;
            $destinationPath = public_path('images/offer');
            file_put_contents($destinationPath . '/' . $fileName, $data);
            $offer->image = 'images/offer/'.$fileName;
        }
        $offer->description = $request->description;
        $offer->price = $request->price;
        $offer->address = $request->address;
        $offer->contact_no = $request->contact_no;
        $offer->offer_status = $request->offer_status;
        $offer->discount = $request->discount;
        $offer->save();
        return new OfferResource($offer);
    }

    /**
     * Display the specified resource.
     */
    public function show(Offer $offer)
    {
        Gate::authorize('view', $offer);
        $offer->increment('views_count');
        return new OfferResource($offer);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Offer $offer)
    {
        return new OfferResource($offer);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Offer $offer)
    {
        Gate::authorize('update', $offer);
        $request->validate([
            'discount_name' => 'required',
            'item_name' => 'required',
            'place_name' => 'required',
            'description' => 'required',
            'price' => 'required',
            'contact_no' => 'required',
            'offer_status' => 'required',
            'discount' => 'required',
        ]);


        $offer->discount_name = $request->discount_name;
        $offer->item_name = $request->item_name;
        $offer->setSlugAttribute($request->discount_name);
        $offer->place_name = $request->place_name;
        if ($request->image != null) {

            $base64Image = $request->input('image');
            list($type, $data) = explode(';', $base64Image);
            list(, $data) = explode(',', $data);
            $data = base64_decode($data);
            preg_match('/image\/(.*?);/', $type, $matches);
            $extension = $matches[1] ?? 'png';
            $fileName = Str::random(40) . '.' . $extension;
            $destinationPath = public_path('images/offer');
            if (file_exists(public_path().$offer->image)){
                unlink(public_path().$offer->image);
            }
            file_put_contents($destinationPath . '/' . $fileName, $data);
            $offer->image = 'images/offer/'.$fileName;
        }
        $offer->description = $request->description;
        $offer->price = $request->price;
        $offer->address = $request->address;
        $offer->contact_no = $request->contact_no;
        $offer->offer_status = $request->offer_status;
        $offer->discount = $request->discount;
        ContentVisibility::submitForReview($offer);
        $offer->save();

        return new OfferResource($offer);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Offer $offer)
    {
        Gate::authorize('delete', $offer);
        $offer->delete();
        $message = 'Offer deleted successfully';
        return response()->json($message, 204);
    }

    public function allOffers()
    {
        $offers = ContentVisibility::published(Offer::query())->latest()->paginate(20);
        return OfferResource::collection($offers);
    }
}
