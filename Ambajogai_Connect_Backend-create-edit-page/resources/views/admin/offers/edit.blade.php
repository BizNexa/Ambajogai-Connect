@extends('layout.app')
@section('content')
<div class="col-md-12">
    <!--begin::Portlet-->
    <div class="m-portlet m-portlet--tab">
        <div class="m-portlet__head">
            <div class="m-portlet__head-caption">
                <div class="m-portlet__head-title">
                    <span class="m-portlet__head-icon m--hide">
                        <i class="la la-gear"></i>
                    </span>
                    <h3 class="m-portlet__head-text">
                        Edit Offer
                    </h3>
                </div>
            </div>
        </div>
        <!--begin::Form-->
        <form action="{{ route('offers.update', $offer->id) }}" method="POST" enctype="multipart/form-data" class="m-form m-form--fit m-form--label-align-right">
            @csrf
            @method('PUT')
            <div class="m-portlet__body">
                <div class="m-portlet__body">
                    <div class="form-group m-form__group row">
                        <!-- Discount Name -->
                        <div class="col-md-6">
                            <label for="discount_name"><strong>Discount Name</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="discount_name" name="discount_name" value="{{ old('discount_name', $offer->discount_name) }}" placeholder="Enter Discount Name" required>
                        </div>

                        <!-- Item Name -->
                        <div class="col-md-6">
                            <label for="item_name"><strong>Item Name</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="item_name" name="item_name" value="{{ old('item_name', $offer->item_name) }}" placeholder="Enter Item Name" required>
                        </div>

                        <!-- Place Name -->
                        <div class="col-md-6">
                            <label for="place_name"><strong>Place Name</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="place_name" name="place_name" value="{{ old('place_name', $offer->place_name) }}" placeholder="Enter Place Name" required>
                        </div>

                        <!-- Upload Media -->
                        <div class="form-group">
                            <label for="image"><strong>Image</strong></label>
                            <input type="file" value="{{ old('image', $offer->image) }}" name="image" id="image" class="form-control">
                        </div>

                        <!-- Address-->
                        <div class="col-md-6">
                            <label for="address"><strong>Address</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="address" name="address" value="{{ old('address', $offer->address) }}" placeholder="Enter Address" required>
                        </div>

                        <!-- Contact no. -->
                        <div class="col-md-6">
                            <label for="contact_no"><strong>Contact no.</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="contact_no" name="contact_no" value="{{ old('contact_no', $offer->contact_no) }}" placeholder="Enter Contact no." required>
                        </div>

                        <!-- Offer Type -->
                        <div class="col-md-6">
                            <label for="offer_type"><strong>Offer Type</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="offer_type" name="offer_type" value="{{ old('offer_type', $offer->offer_type) }}" placeholder="e.g. food,garments,electronics etc." required>
                        </div>

                        <!-- Offer Status -->
                        <div class="col-md-6">
                            <label for="offer_status"><strong>Offer Status</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="offer_status" name="offer_status" value="{{ old('offer_status', $offer->offer_status) }}" placeholder="Enter Offer Status" required>
                        </div>

                        <!-- Discount -->
                        <div class="col-md-6">
                            <label for="discount"><strong>Discount (%)</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="discount" name="discount" value="{{ old('discount', $offer->discount) }}" placeholder="Enter Discount (%)" required>
                        </div>

                        <!-- Price -->
                        <div class="col-md-6">
                            <label for="price"><strong>Price</strong></label>
                            <input type="number" class="form-control m-input m-input--square" id="price" name="price" value="{{ old('price', $offer->price) }}" placeholder="Enter Price" required>
                        </div>
                    </div>

                    <!-- Description -->
                    <div class="form-group m-form__group">
                        <label for="description"><strong>Offer Description</strong></label>
                        <textarea class="form-control m-input m-input--air" id="description" name="description" rows="6"  placeholder="Enter Offer Description" required>{{ old('description', $offer->description) }}</textarea>
                    </div>
                </div>
            </div>
            <div class="m-portlet__foot m-portlet__foot--fit">
                <div class="m-form__actions">
                    <button type="submit" class="btn btn-metal">Update</button>
                    <a href="{{ route('offers.index') }}" class="btn btn-secondary">Cancel</a>
                </div>
            </div>
        </form>
    </div>
</div>

<!-- All Scripts -->
<script src="https://cdn.ckeditor.com/4.21.0/standard/ckeditor.js"></script>
<script>
    CKEDITOR.replace('description', {
        height: 300,
        removeButtons: ''
    });
</script>


@endsection