<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BuySell;
use App\Models\BuySellImages;
use App\Models\Properties;
use Illuminate\Http\Request;
use App\Http\Resources\BuySellResource;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Gate;
use App\Support\ContentVisibility;

class BuySellController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $properties = ContentVisibility::published(BuySell::query())->latest()->paginate(20);

        return BuySellResource::collection($properties);
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $buySell = new BuySell();
        $user_id = auth('api')->user()->id;
        $buySell->user_id = $user_id;
        $buySell->status = 'pending';
        $buySell->name = $request->name;
        $buySell->slug = Str::slug($buySell->name);
        $buySell->description = $request->description;
        $buySell->category = $request->category;
        $buySell->condition = $request->condition;
        $buySell->price = $request->price;
        $buySell->city = $request->city;
        $buySell->state = $request->state;
        $buySell->contact_no = $request->contact_no;
        $buySell->save();

        if ($request->image) {
            foreach ($request->image as $base64Image) {
                list($type, $data) = explode(';', $base64Image);
                list(, $data) = explode(',', $data);
                $data = base64_decode($data);
                preg_match('/image\/(.*?);/', $type, $matches);
                $extension = $matches[1] ?? 'png';
                $fileName = Str::random(40) . '.' . $extension;
                $destinationPath = public_path('images/buy-sell');
                file_put_contents($destinationPath . '/' . $fileName, $data);

                $buySellImages = new BuySellImages();
                $buySellImages->buy_sell_id = $buySell->id;
                $buySellImages->images = 'images/buy-sell/' . $fileName;
                $buySellImages->save();
            }
        }

        return new BuySellResource($buySell);
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $buySell = BuySell::findOrFail($id);
        Gate::authorize('view', $buySell);
        $buySell->increment('views_count');
        return new BuySellResource($buySell);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit($id)
    {
        $buySell = BuySell::where('id', $id)->first();
        return new BuySellResource($buySell);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $buySell = BuySell::findOrFail($id);
        Gate::authorize('update', $buySell);
        $buySell->name = $request->name;
        $buySell->slug = Str::slug($buySell->name);
        $buySell->description = $request->description;
        $buySell->category = $request->category;
        $buySell->condition = $request->condition;
        $buySell->price = $request->price;
        $buySell->city = $request->city;
        $buySell->state = $request->state;
        $buySell->contact_no = $request->contact_no;
        ContentVisibility::submitForReview($buySell);
        $buySell->save();

        if ($request->image) {
            foreach ($request->image as $base64Image) {
                list($type, $data) = explode(';', $base64Image);
                list(, $data) = explode(',', $data);
                $data = base64_decode($data);
                preg_match('/image\/(.*?);/', $type, $matches);
                $extension = $matches[1] ?? 'png';
                $fileName = Str::random(40) . '.' . $extension;
                $destinationPath = public_path('images/buy-sell');
                file_put_contents($destinationPath . '/' . $fileName, $data);
                $buySellImagesOld = BuySellImages::where('buy_sell_id', $buySell->id)->get();

                foreach ($buySellImagesOld as $buySellImage) {
                    if (file_exists(public_path('images/buy-sell/' . $buySellImage->images))) {
                        unlink(public_path('images/buy-sell/' . $buySellImage->images));
                    }
                    $buySellImage->delete();
                }

                $buySellImages = new BuySellImages();
                $buySellImages->buy_sell_id = $buySell->id;
                $buySellImages->images = 'images/buy-sell/' . $fileName;
                $buySellImages->save();
            }
        }

        return new BuySellResource($buySell);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $buySell = BuySell::findOrFail($id);
        Gate::authorize('delete', $buySell);
        $buySell->delete();
        $message = 'BuySell successfully deleted';
        return response()->json(['message' =>  $message], 204);
    }

    public function allBuySell(Request $request)
    {
        $buySell = ContentVisibility::published(BuySell::query());
        if (!empty($request->search))
        {
            $buySell->where('name', 'like', '%' . $request->search . '%');
        }
        $buySell = $buySell->latest()->paginate(20);
        return BuySellResource::collection($buySell);
    }
}
