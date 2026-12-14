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
                        Add News
                    </h3>
                </div>
            </div>
        </div>
        <!--begin::Form-->
        <form action="{{ route('news.store') }}" method="POST" enctype="multipart/form-data" class="m-form m-form--fit m-form--label-align-right">
            @csrf
            <div class="m-portlet__body">
                <div class="m-portlet__body">
                    <div class="form-group m-form__group row">
                        <!-- Title -->
                        <div class="col-md-12">
                            <label for="title"><strong>Title</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="title" name="title" placeholder="Enter Title" required>
                        </div>

                        <!-- Upload Media -->
                        <div class="col-md-4">
                            <label for="media_type">
                                <strong>Choose Media Type</strong>
                            </label>
                            <div class="m-radio-inline">
                                <!-- Radio for File -->
                                <label class="m-radio" for="mediaFileOption">
                                    <input type="radio" name="media_type" id="mediaFileOption" value="image" checked>
                                    Upload File
                                    <span></span>
                                </label>
                                <!-- Radio for URL -->
                                <label class="m-radio" for="mediaUrlOption">
                                    <input type="radio" name="media_type" id="mediaUrlOption" value="link">
                                    Media URL
                                    <span></span>
                                </label>
                            </div>
                        </div>
                        <div class="col-md-8">
                            <div id="fileInputWrapper" class="mt-3">
                                <label for="mediaFile" class="form-label"><strong>Upload Image / Video</strong></label>
                                <input type="file" class="form-control" id="mediaFile" name="media_file" placeholder="https://example.com/media">
                                <!-- <input type="image" class="form-control" id="mediaFile" name="media_file" accept="image/*,video/*"> -->
                                <div class="form-text"><b>Allowed: JPG, PNG, MP4</b></div>
                            </div>

                            <!-- URL Input -->
                            <div id="urlInputWrapper" class="d-none mt-3">
                                <label for="mediaUrl" class="form-label"><strong>Media URL</strong></label>
                                <input type="link" class="form-control" id="mediaUrl" name="media_link" placeholder="https://example.com/media">
                                <div class="form-text"><b>Supports JPG, PNG, MP4, YouTube, Vimeo</b></div>
                            </div>
                        </div>
                        <!-- Content -->
                        <div class="col-md-12 ">
                            <label for="content"><strong>Description</strong></label>
                            <textarea class="form-control m-input m-input--air" id="content" name="content" rows="6" placeholder="Enter Description" required></textarea>
                        </div>
                    </div>
                </div>
            </div>
            <div class="m-portlet__foot m-portlet__foot--fit">
                <div class="m-form__actions">
                    <button type="submit" class="btn btn-metal">
                        Submit
                    </button>
                    <button type="reset" class="btn btn-secondary">
                        Cancel
                    </button>
                </div>
            </div>
        </form>
        <!--end::Form-->
    </div>
</div>

<!-- All Scripts -->
<script src="https://cdn.ckeditor.com/4.21.0/standard/ckeditor.js"></script>
<script>
    CKEDITOR.replace('content', {
        height: 300,
        removeButtons: ''
    });
</script>

<script>
    document.addEventListener("DOMContentLoaded", function() {
        const fileInputWrapper = document.getElementById("fileInputWrapper");
        const urlInputWrapper = document.getElementById("urlInputWrapper");
        const fileRadio = document.getElementById("mediaFileOption");
        const urlRadio = document.getElementById("mediaUrlOption");

        fileRadio.addEventListener("change", function() {
            if (this.checked) {
                fileInputWrapper.classList.remove("d-none");
                urlInputWrapper.classList.add("d-none");
                document.getElementById("mediaUrl").value = "";
            }
        });

        urlRadio.addEventListener("change", function() {
            if (this.checked) {
                urlInputWrapper.classList.remove("d-none");
                fileInputWrapper.classList.add("d-none");
                document.getElementById("mediaFile").value = "";
            }
        });
    });
</script>

@endsection
