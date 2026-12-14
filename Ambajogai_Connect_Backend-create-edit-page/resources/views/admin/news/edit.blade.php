@extends('layout.app')
@section('content')
<div class="col-md-12">
    <div class="m-portlet m-portlet--tab">
        <div class="m-portlet__head">
            <div class="m-portlet__head-caption">
                <div class="m-portlet__head-title">
                    <h3 class="m-portlet__head-text">
                        Edit News
                    </h3>
                </div>
            </div>
        </div>

        <!--begin::Form-->
        <form action="{{ route('news.update', $news->id) }}" method="POST" enctype="multipart/form-data" class="m-form m-form--fit m-form--label-align-right">
            @csrf
            @method('PUT')

            <div class="m-portlet__body">
                <div class="form-group m-form__group row">

                    <!-- Title -->
                    <div class="col-md-6">
                        <label for="title"><strong>Title</strong></label>
                        <input type="text" class="form-control" id="title" name="title"
                            value="{{ old('title', $news->title) }}" required>
                    </div>

                    <!-- Upload Media -->
                    <div class="col-md-6">
                        <label><strong>Choose Media Type</strong></label>
                        <div class="m-radio-inline">
                            <label class="m-radio">
                                <input type="radio" name="media_type" value="image" {{ $news->media_type === 'image' ? 'checked' : '' }}>
                                Upload File
                                <span></span>
                            </label>
                            <label class="m-radio">
                                <input type="radio" name="media_type" value="link" {{ $news->media_type === 'link' ? 'checked' : '' }}>
                                Media URL
                                <span></span>
                            </label>
                        </div>

                        <!-- File Upload -->
                        <div id="fileInputWrapper" class="{{ $news->media_type === 'image' ? '' : 'd-none' }}">
                            <label for="mediaFile"><strong>Upload Image / Video</strong></label>
                            <input type="file" class="form-control" id="mediaFile" name="media_file" accept="image/*,video/*">
                            @if($news->media_file)
                            <small>Current file: <a href="{{ asset('uploads/news/'.$news->media_file) }}" target="_blank">{{ $news->media_file }}</a></small>
                            @endif
                        </div>

                        <!-- URL Input -->
                        <div id="urlInputWrapper" class="{{ $news->media_type === 'link' ? '' : 'd-none' }}">
                            <label for="mediaUrl"><strong>Media URL</strong></label>
                            <input type="url" class="form-control" id="mediaUrl" name="media_url" value="{{ old('media_url', $news->media_url) }}">
                        </div>
                    </div>

                    <!-- Content -->
                    <div class="col-md-12 mt-3">
                        <label for="content"><strong>Description</strong></label>
                        <textarea class="form-control" id="content" name="content" rows="6" required>{{ old('content', $news->content) }}</textarea>
                    </div>
                </div>
            </div>

            <div class="m-portlet__foot m-portlet__foot--fit">
                <div class="m-form__actions">
                    <button type="submit" class="btn btn-metal">Update</button>
                    <a href="{{ route('news.index') }}" class="btn btn-secondary">Cancel</a>
                </div>
            </div>
        </form>
        <!--end::Form-->
    </div>
</div>

<!-- CKEditor -->
<script src="https://cdn.ckeditor.com/4.21.0/standard/ckeditor.js"></script>
<script>
    CKEDITOR.replace('content', {
        height: 300
    });
</script>

<!-- Toggle File/URL Inputs -->
<script>
    document.addEventListener("DOMContentLoaded", function() {
        const fileInputWrapper = document.getElementById("fileInputWrapper");
        const urlInputWrapper = document.getElementById("urlInputWrapper");

        document.querySelectorAll("input[name='media_type']").forEach(radio => {
            radio.addEventListener("change", function() {
                if (this.value === "image") {
                    fileInputWrapper.classList.remove("d-none");
                    urlInputWrapper.classList.add("d-none");
                } else {
                    urlInputWrapper.classList.remove("d-none");
                    fileInputWrapper.classList.add("d-none");
                }
            });
        });
    });
</script>
@endsection