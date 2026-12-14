@extends('layout.app')

@section('content')
<div class="container mt-4">
    <div class="card shadow-sm">
        <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
            <h4>Edit Property</h4>
            <a href="{{ route('properties.index') }}" class="btn btn-light btn-sm">← Back</a>
        </div>
        <div class="card-body">
            <form action="{{ route('properties.update', $property->id) }}" method="POST" enctype="multipart/form-data">
                @csrf
                @method('PUT')

                <!-- Title -->
                <div class="mb-3">
                    <label class="form-label"><strong>Title</strong></label>
                    <input type="text" name="title" value="{{ old('title', $property->title) }}"
                        class="form-control" placeholder="Enter property title" required>
                </div>

                <!-- City -->
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label"><strong>City</strong></label>
                        <input type="text" name="city" value="{{ old('city', $property->city) }}"
                            class="form-control" placeholder="Enter city name">
                    </div>

                    <!-- Landmark -->
                    <div class="col-md-6">
                        <label class="form-label"><strong>Landmark</strong></label>
                        <input type="text" name="landmark" value="{{ old('landmark', $property->landmark) }}"
                            class="form-control" placeholder="Nearby landmark">
                    </div>
                </div>

                <!-- Address -->
                <div class="mt-3">
                    <label class="form-label"><strong>Address</strong></label>
                    <input type="text" name="address" value="{{ old('address', $property->address) }}"
                        class="form-control" placeholder="Full address of the property">
                </div>

                <!-- Price -->
                <div class="row g-3 mt-3">
                    <div class="col-md-6">
                        <label class="form-label"><strong>Price / Rent</strong></label>
                        <input type="number" name="price" value="{{ old('price', $property->price) }}"
                            class="form-control" placeholder="Enter price or monthly rent">
                    </div>

                    <!-- Contact no -->
                    <div class="col-md-6">
                        <label class="form-label"><strong>Contact No.</strong></label>
                        <input type="text" name="contact_no" value="{{ old('contact_no', $property->contact_no) }}"
                            class="form-control" placeholder="Owner contact number">
                    </div>
                </div>

                <!-- Owner name -->
                <div class="mt-3">
                    <label class="form-label"><strong>Owner</strong></label>
                    <input type="text" name="owner" value="{{ old('owner', $property->owner) }}"
                        class="form-control" placeholder="Property owner name">
                </div>

                <!-- Description -->
                <div class="mt-3">
                    <label class="form-label"><strong>Description</strong></label>
                    <textarea name="description" id="ckeditor" rows="4" class="form-control"
                        placeholder="Write detailed description here">{{ old('description', $property->description) }}</textarea>
                </div>

                <!-- Images -->
                <div class="mt-3">
                    <label class="form-label"><strong>Upload Images</strong></label>
                    <input type="file" name="images[]" class="form-control" multiple>
                    @if($property->images)
                    <div class="mt-2">
                        @foreach(json_decode($property->images) as $img)
                        <img src="{{ asset('storage/'.$img) }}" width="80" class="me-2 mb-2 rounded">
                        @endforeach
                    </div>
                    @endif
                </div>

                <button type="submit" class="btn btn-primary mt-4 w-100">Update Property</button>
            </form>
        </div>
    </div>
</div>

<script src="https://cdn.ckeditor.com/4.16.2/standard/ckeditor.js"></script>
<script>
    CKEDITOR.replace('ckeditor');
</script>
@endsection