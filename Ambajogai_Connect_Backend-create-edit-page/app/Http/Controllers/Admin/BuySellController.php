<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BuySell;
use App\Models\BuySellImages;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BuySellController extends Controller
{
    public function index()
    {
        $items = BuySell::latest()->paginate(10);
        return view('admin.buy-sell.index', compact('items'));
    }

    public function create()
    {
        return view('admin.buy-sell.create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|array',
            'category' => 'nullable|string|max:255',
            'condition' => 'required|in:New,Old',
            'price' => 'nullable|numeric|min:0',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'contact_no' => 'nullable|string|max:20',
            'description' => 'nullable|string',
        ]);

        $buySell = new BuySell();
        $buySell->user_id = auth()->guard('web')->user()->id;
        $buySell->name = $request->name;
        $buySell->category = $request->category;
        $buySell->condition = $request->condition;
        $buySell->price = $request->price;
        $buySell->city = $request->city;
        $buySell->state = $request->state;
        $buySell->contact_no = $request->contact_no;
        $buySell->description = $request->description;

        if ($request->images) {
            foreach ($request->images as $image) {

                $destinationPath = 'images/offers';
                if (!file_exists($destinationPath)) {
                    mkdir($destinationPath, 0777, true);
                }

                $filename = time() . '_' . Str::random(6) . '.' . $image->extension();
                $request->image->move(public_path('images/buy_sell'), $filename);
                $buySell->image = 'images/buy_sell/'.$filename;

                $image = new BuySellImages();
                $image->buy_sell_id = $buySell->id;
                $image->images      = 'images/buy_sell/' . $filename;
                $image->save();
            }
        }

        $buySell->save();

        return redirect()->route('buy-sell.index')->with('success', 'Item created successfully!');
    }

    public function edit(BuySell $buySell)
    {
        return view('admin.buy-sell.edit', compact('buySell'));
    }

    public function update(Request $request, BuySell $buySell)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|image|mimes:jpg,png,jpeg|max:10240',
            'category' => 'nullable|string|max:255',
            'condition' => 'required|in:New,Old',
            'price' => 'nullable|numeric|min:0',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'contact_no' => 'nullable|string|max:20',
            'description' => 'nullable|string',
        ]);

        $buySell->name = $request->name;
        $buySell->category = $request->category;
        $buySell->condition = $request->condition;
        $buySell->price = $request->price;
        $buySell->city = $request->city;
        $buySell->state = $request->state;
        $buySell->contact_no = $request->contact_no;
        $buySell->description = $request->description;

        if ($request->hasFile('images')) {

            $buySellImages = BuySellImages::where('property_id', $buySell->id)->get();
            foreach ($buySellImages as $buySellImage) {
                if(file_exists(public_path($buySellImage->images))) {
                    unlink(public_path($buySellImage->images));
                }
                $buySellImage->delete();
            }

            foreach ($request->images as $image) {

                $destinationPath = 'images/offers';
                if (!file_exists($destinationPath)) {
                    mkdir($destinationPath, 0777, true);
                }

                $filename = time() . '_' . Str::random(6) . '.' . $image->extension();
                $request->image->move(public_path('images/buy_sell'), $filename);
                $buySell->image = 'images/buy_sell/'.$filename;



                $image = new BuySellImages();
                $image->buy_sell_id = $buySell->id;
                $image->images      = 'images/buy_sell/' . $filename;
                $image->save();
            }
        }

        $buySell->save();

        return redirect()->route('buy-sell.index')->with('success', 'Item updated successfully!');
    }

    public function destroy(BuySell $buySell)
    {
        if ($buySell->image) {
            Storage::disk('public')->delete($buySell->image);
        }

        $buySell->delete();

        return redirect()->route('buy-sell.index')->with('success', 'Item deleted successfully!');
    }
}
