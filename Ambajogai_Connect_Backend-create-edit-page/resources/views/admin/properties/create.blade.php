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
                <h3 class="m-portlet__head-text">Create Property Listing</h3>
            </div>
        </div>

        <div class="m-portlet__body p-4">
            @if ($errors->any())
            <div class="alert alert-danger mb-3">
                <ul class="mb-0">@foreach($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul>
            </div>
            @endif

            <form action="{{ route('properties.store') }}" method="POST" enctype="multipart/form-data" id="propertyForm">
                @csrf

                <div class="row g-4">
                    <!-- Images -->
                    <div class="col-lg-6">
                        <div class="form-section-title">Photos</div>

                        <div id="photosCarouselWrap" class="mb-3">
                            <div id="photosCarousel" class="carousel slide" data-bs-ride="carousel">
                                <div class="carousel-inner" id="carouselInner">
                                    <div class="carousel-item active">
                                        <div class="d-flex align-items-center justify-content-center" style="height:320px;background:#fafafa;border-radius:6px;border:1px dashed #eee;">
                                            <div class="text-center text-muted">No images yet<br><small>Upload multiple images below</small></div>
                                        </div>
                                    </div>
                                </div>
                                <button class="carousel-control-prev" type="button" data-bs-target="#photosCarousel" data-bs-slide="prev">
                                    <span class="carousel-control-prev-icon"></span>
                                </button>
                                <button class="carousel-control-next" type="button" data-bs-target="#photosCarousel" data-bs-slide="next">
                                    <span class="carousel-control-next-icon"></span>
                                </button>
                                <div class="carousel-indicators mt-2" id="carouselIndicators"></div>
                            </div>
                        </div>

                        <label class="form-label"><strong>Upload Images</strong></label>
                        <input type="file" class="form-control" id="imagesInput" name="image" accept="image/*" multiple>
                        <div class="form-text">Upload multiple images (max 10)</div>
                        <div class="thumb-list" id="thumbList"></div>
                        <div id="hiddenInputs"></div>
                    </div>

                    <!-- Details -->
                    <div class="col-lg-6">
                        <div class="form-section-title">Property Info</div>

                        <!-- Title -->
                        <div class="mb-3">
                            <label class="form-label"><strong>Title</strong></label>
                            <input type="text" name="title" value="{{ old('title') }}" class="form-control" placeholder="Enter property title" required>
                        </div>

                        <!-- City -->
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label class="form-label"><strong>City</strong></label>
                                <input type="text" name="city" value="{{ old('city') }}" class="form-control" placeholder="Enter city name">
                            </div>

                            <!-- Landmark -->
                            <div class="col-md-6">
                                <label class="form-label"><strong>Landmark</strong></label>
                                <input type="text" name="landmark" value="{{ old('landmark') }}" class="form-control" placeholder="Nearby landmark">
                            </div>
                        </div>

                        <!-- Address -->
                        <div class="mt-3">
                            <label class="form-label"><strong>Full Location</strong></label>
                            <input type="text" name="full_location" value="{{ old('full_location') }}" class="form-control" placeholder="Full address of the property">
                        </div>

                        <!-- Price -->
                        <div class="row g-3 mt-3">
                            <div class="col-md-6">
                                <label class="form-label"><strong>Price / Rent</strong></label>
                                <input type="number" name="price" value="{{ old('price') }}" class="form-control" placeholder="Enter price or monthly rent">
                            </div>

                            <!-- Contact no -->
                            <div class="col-md-6">
                                <label class="form-label"><strong>Contact No.</strong></label>
                                <input type="text" name="contact_no" value="{{ old('contact_no') }}" class="form-control" placeholder="Owner contact number">
                            </div>
                        </div>


                        <div class="row g-3 mt-3">
                            <div class="col-md-6">
                                <label class="form-label"><strong>Property Type</strong></label>
                                <select class="form-control" name="properties_type" >
                                    <option {{ old('properties_type') == 'Land' }} value="Land" >Land</option>
                                    <option {{ old('properties_type') == 'Plot' }} value="Plot" >Plot</option>
                                    <option {{ old('properties_type') == 'Rental' }} value="Rental" >Rental</option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label"><strong>Locality</strong></label>
                                <input type="text" class="form-control" name="locality" value="{{ old('locality') }}">
                            </div>
                        </div>

                        <!-- Description -->
                        <div class="mt-3">
                            <label class="form-label"><strong>Description</strong></label>
                            <textarea name="description" id="description" rows="6" class="form-control">{{ old('description') }}</textarea>
                        </div>
                    </div>
                </div>

                <div class="form-group mt-4 text-end">
                    <a href="{{ route('properties.index') }}" class="btn btn-outline-secondary me-2">
                        Cancel
                    </a>
                    <button type="submit" class="btn btn-primary">
                        Save Property
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Scripts -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.ckeditor.com/4.22.1/standard/ckeditor.js"></script>
<script>
    // Initialize CKEditor
    CKEDITOR.replace('description');

    // Image handling (same as before)
    const imagesInput = document.getElementById('imagesInput');
    const thumbList = document.getElementById('thumbList');
    const carouselInner = document.getElementById('carouselInner');
    const carouselIndicators = document.getElementById('carouselIndicators');
    const hiddenInputs = document.getElementById('hiddenInputs');

    let selectedFiles = [];

    function rebuildCarousel() {
        carouselInner.innerHTML = '';
        carouselIndicators.innerHTML = '';
        if (selectedFiles.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'carousel-item active';
            empty.innerHTML = '<div class="d-flex align-items-center justify-content-center" style="height:320px;background:#fafafa;border-radius:6px;border:1px dashed #eee;"><div class="text-center text-muted">No images yet<br><small>Upload multiple images below</small></div></div>';
            carouselInner.appendChild(empty);
            return;
        }
        selectedFiles.forEach((fileObj, idx) => {
            const item = document.createElement('div');
            item.className = 'carousel-item' + (idx === 0 ? ' active' : '');
            const img = document.createElement('img');
            img.className = 'd-block w-100 image-preview';
            img.src = fileObj.url;
            item.appendChild(img);
            carouselInner.appendChild(item);

            const ind = document.createElement('button');
            ind.type = 'button';
            ind.setAttribute('data-bs-target', '#photosCarousel');
            ind.setAttribute('data-bs-slide-to', idx);
            ind.className = idx === 0 ? 'active' : '';
            carouselIndicators.appendChild(ind);
        });
    }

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
                rebuildCarousel();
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
        console.log(files)
        for (const f of files) {
            const url = await previewFile(f);
            selectedFiles.push({
                file: f,
                url
            });
        }
        rebuildThumbs();
        rebuildCarousel();
        imagesInput.value = '';
    });
</script>
@endsection
