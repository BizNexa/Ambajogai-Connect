@extends('layout.app')

@section('content')
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">

<style>
    .image-preview {
        width: 100%;
        max-height: 320px;
        object-fit: cover;
        border-radius: 6px;
    }

    .thumb-list {
        display: flex;
        gap: 8px;
        margin-top: 10px;
        flex-wrap: wrap;
    }

    .thumb-item {
        position: relative;
        width: 84px;
        height: 64px;
        border-radius: 6px;
        overflow: hidden;
        border: 1px solid #e6e6ef;
        background: #fff;
    }

    .thumb-item img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .thumb-remove {
        position: absolute;
        right: 4px;
        top: 4px;
        background: #ff4d6d;
        color: #fff;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        cursor: pointer;
    }

    .carousel-indicators [data-bs-target] {
        width: 12px;
        height: 12px;
        border-radius: 50%;
    }

    .form-section-title {
        font-weight: 600;
        margin-bottom: 12px;
        color: #333;
    }
</style>

<div class="container-fluid">
    <div class="m-portlet m-portlet--tab">
        <div class="m-portlet__head px-3">
            <div class="m-portlet__head-caption d-flex justify-content-between align-items-center w-100">
                <h3 class="m-portlet__head-text">Edit Buy-Sell Listing</h3>
                <a href="{{ route('buy-sell.index') }}" class="btn btn-primary">Back to list</a>
            </div>
        </div>

        <div class="m-portlet__body p-4">
            @if ($errors->any())
            <div class="alert alert-danger mb-3">
                <ul class="mb-0">@foreach($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul>
            </div>
            @endif

            <form action="{{ route('buy-sell.update', $buySell->id) }}" method="POST" enctype="multipart/form-data" id="editForm">
                @csrf
                @method('PUT')

                <div class="row g-4">
                    <!-- Images -->
                    <div class="col-lg-6">
                        <div class="form-section-title">Photos</div>

                        <!-- Existing images -->
                        <div id="photosCarouselWrap" class="mb-3">
                            <div id="photosCarousel" class="carousel slide" data-bs-ride="carousel">
                                <div class="carousel-inner" id="carouselInner">
                                    @if($buySell->images !== null)
                                        @forelse($buySell->images as $idx => $img)
                                            <div class="carousel-item {{ $idx == 0 ? 'active' : '' }}">
                                                <img src="{{ asset($img->images) }}" class="d-block w-100 image-preview">
                                            </div>
                                            @empty
                                            <div class="carousel-item active">
                                                <div class="d-flex align-items-center justify-content-center" style="height:320px;background:#fafafa;border-radius:6px;border:1px dashed #eee;">
                                                    <div class="text-center text-muted">No images yet<br><small>Upload multiple images below</small></div>
                                                </div>
                                            </div>
                                        @endforelse
                                    @endif
                                </div>
                                <button class="carousel-control-prev" type="button" data-bs-target="#photosCarousel" data-bs-slide="prev">
                                    <span class="carousel-control-prev-icon"></span>
                                </button>
                                <button class="carousel-control-next" type="button" data-bs-target="#photosCarousel" data-bs-slide="next">
                                    <span class="carousel-control-next-icon"></span>
                                </button>
                                <div class="carousel-indicators mt-2" id="carouselIndicators">
                                    @if($buySell->images !== null)
                                        @foreach($buySell->images as $idx => $img)
                                        <button type="button" data-bs-target="#photosCarousel" data-bs-slide-to="{{ $idx }}" class="{{ $idx == 0 ? 'active' : '' }}"></button>
                                        @endforeach
                                    @endif
                                </div>
                            </div>
                        </div>

                        <!-- Upload new -->
                        <label class="form-label"><strong>Upload New Images</strong></label>
                        <input type="file" class="form-control" id="imagesInput" name="images[]" accept="image/*" multiple>
                        <div class="form-text">Upload multiple images (max 10)</div>
                        <div class="thumb-list" id="thumbList"></div>
                    </div>

                    <!-- Details -->
                    <div class="col-lg-6">
                        <div class="form-section-title">Buy-Sell Info</div>

                        <div class="mb-3">
                            <label class="form-label"><strong>Title</strong></label>
                            <input type="text" name="name" class="form-control" value="{{ old('name', $buySell->name) }}" placeholder="Enter buy-sell Name" required>
                        </div>

                        <div class="row g-3 mt-3">
                            <div class="col-md-6">
                                <label class="form-label"><strong>Condition</strong></label>
                                <select class="form-control" name="condition" required>
                                    <option value="">Select condition</option>
                                    <option value="New" {{ $buySell->condition == 'New' ? 'selected' : '' }}>New</option>
                                    <option value="Old" {{ $buySell->condition == 'Old' ? 'selected' : '' }}>Old</option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label"><strong>Category</strong></label>
                                <select class="form-control" name="category">
                                    <option value="">Select category</option>
                                    <option value="Mobile" {{ $buySell->category == 'Mobile' ? 'selected' : '' }}>Mobile</option>
                                    <option value="Clothes" {{ $buySell->category == 'Clothes' ? 'selected' : '' }}>Clothes</option>
                                    <option value="Electronics" {{ $buySell->category == 'Electronics' ? 'selected' : '' }}>Electronics</option>
                                    <option value="Furniture" {{ $buySell->category == 'Furniture' ? 'selected' : '' }}>Furniture</option>
                                </select>
                            </div>
                        </div>

                        <div class="row g-3 mt-3">
                            <div class="col-md-6">
                                <label class="form-label"><strong>City</strong></label>
                                <input type="text" class="form-control" name="city" value="{{ old('city', $buySell->city) }}" placeholder="Enter city">
                            </div>
                            <div class="col-md-6">
                                <label class="form-label"><strong>State</strong></label>
                                <input type="text" class="form-control" name="state" value="{{ old('state', $buySell->state) }}" placeholder="Enter state">
                            </div>
                        </div>

                        <div class="row g-3 mt-3">
                            <div class="col-md-6">
                                <label class="form-label"><strong>Price</strong></label>
                                <input type="number" name="price" class="form-control" value="{{ old('price', $buySell->price) }}" placeholder="Enter price or monthly rent">
                            </div>
                            <div class="col-md-6">
                                <label class="form-label"><strong>Contact No.</strong></label>
                                <input type="text" name="contact_no" class="form-control" value="{{ old('contact_no', $buySell->contact_no) }}" placeholder="Owner contact number">
                            </div>
                        </div>

                        <div class="mt-3">
                            <label class="form-label"><strong>Description</strong></label>
                            <textarea name="description" id="description" rows="6" class="form-control">{{ old('description', $buySell->description) }}</textarea>
                        </div>
                    </div>
                </div>

                <div class="form-group mt-4 text-end">
                    <a href="{{ route('buy-sell.index') }}" class="btn btn-outline-secondary me-2">Cancel</a>
                    <button type="submit" class="btn btn-primary">Update</button>
                </div>
            </form>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.ckeditor.com/4.22.1/standard/ckeditor.js"></script>
<script>
    CKEDITOR.replace('description');

    // Handle preview for NEW uploads
    const imagesInput = document.getElementById('imagesInput');
    const thumbList = document.getElementById('thumbList');
    let selectedFiles = [];

    function rebuildThumbs() {
        thumbList.innerHTML = '';
        selectedFiles.forEach((fileObj, idx) => {
            const wrap = document.createElement('div');
            wrap.className = 'thumb-item';
            const img = document.createElement('img');
            img.src = fileObj.url;
            wrap.appendChild(img);
            const removeBtn = document.createElement('div');
            removeBtn.className = 'thumb-remove';
            removeBtn.innerHTML = '&times;';
            removeBtn.onclick = () => {
                selectedFiles.splice(idx, 1);
                rebuildThumbs();
            };
            wrap.appendChild(removeBtn);
            thumbList.appendChild(wrap);
        });
    }

    function previewFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = e => reject(e);
            reader.readAsDataURL(file);
        });
    }

    imagesInput.addEventListener('change', async function(e) {
        const files = Array.from(e.target.files).slice(0, 10);
        for (const f of files) {
            const url = await previewFile(f);
            selectedFiles.push({
                file: f,
                url
            });
        }
        rebuildThumbs();
        imagesInput.value = '';
    });
</script>
@endsection
