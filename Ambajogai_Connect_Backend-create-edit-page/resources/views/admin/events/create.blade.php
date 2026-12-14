@extends('layout.app')
@section('content')
<!-- Bootstrap CSS (already in your project probably) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/daterangepicker/daterangepicker.css" />

<!-- jQuery (required for daterangepicker) -->
<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>

<!-- Moment.js (required for date handling) -->
<script src="https://cdn.jsdelivr.net/momentjs/latest/moment.min.js"></script>

<!-- Daterangepicker JS -->
<script src="https://cdn.jsdelivr.net/npm/daterangepicker/daterangepicker.min.js"></script>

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
                        Create Event
                    </h3>
                </div>
            </div>
        </div>
        <!--begin::Form-->
        <form action="{{ route('events.store') }}" method="POST" enctype="multipart/form-data" class="m-form m-form--fit m-form--label-align-right">
            @csrf
            <div class="m-portlet__body">
                <div class="m-portlet__body">
                    <div class="form-group m-form__group row">
                        <!-- Title -->
                        <div class="col-md-6">
                            <label for="title"><strong>Event Title</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="title" name="title" placeholder="Enter Event Title" required>
                        </div>

                        <!-- Upload Media -->
                        <div class="col-md-6">
                            <div class="m-radio-inline">
                                <div id="fileInputWrapper">
                                    <label for="mediaFile" class="form-label"><strong>Upload Image / Video</strong></label>
                                    <input type="file" class="form-control" id="mediaFile" name="media_file" accept="image/*,video/*">
                                    <div class="form-text"><b>Allowed: JPG, PNG, MP4</b></div>
                                </div>
                            </div>
                        </div>

                        <!-- Event Type -->
                        <div class="col-md-6">
                            <label for="event_type">
                                <strong>Event Type</strong>
                            </label>
                            <div class="m-radio-inline">
                                <label class="m-radio">
                                    <input type="radio" name="event_type" value="Live">
                                    Live
                                    <span></span>
                                </label>
                                <label class="m-radio">
                                    <input type="radio" name="event_type" value="Offline">
                                    Offline
                                    <span></span>
                                </label>
                            </div>
                        </div>

                        <!-- Date and Time Picker -->
                        <div class="col-md-6">
                            <label for="daterange"><strong>Select Date Range</strong></label>
                            <input type="date" class="form-control" id="daterange" name="event_date" placeholder="e.g. 2025-09-01 - 2025-09-15" />
                        </div>

                        <div class="col-md-4">
                            <label for="daterange"><strong>Select Time</strong></label>
                            <input type="time" class="form-control" id="daterange" name="event_time" placeholder="e.g. 2025-09-01 - 2025-09-15" />
                        </div>
                        <!-- Youtube Link -->
                        <div class="col-md-4">
                            <label for="yt_link"><strong>Youtube Link</strong>(optional)</label>
                            <input type="text" class="form-control m-input m-input--square" id="yt_link" name="event_link" placeholder="Enter Youtube Link">
                        </div>

                        <div class="col-md-4">
                            <label for="yt_link"><strong>City</strong></label>
                            <input type="text" class="form-control m-input m-input--square" id="city" name="city" placeholder="Enter Youtube Link">
                        </div>
                    </div>

                    <!-- Event Description -->
                    <div class="form-group m-form__group">
                        <label for="description"><strong>Event Description</strong></label>
                        <textarea class="form-control m-input m-input--air" id="description" name="description" rows="6" placeholder="Enter Event Description" required></textarea>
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

<script>
    // $(function() {
    //     $('#daterange').daterangepicker({
    //         autoUpdateInput: false,
    //         locale: {
    //             format: 'YYYY-MM-DD',
    //             cancelLabel: 'Clear'
    //         }
    //     });
    //
    //     // When user selects a range
    //     $('#daterange').on('apply.daterangepicker', function(ev, picker) {
    //         $(this).val(picker.startDate.format('YYYY-MM-DD') + ' - ' + picker.endDate.format('YYYY-MM-DD'));
    //     });
    //
    //     // When user clears the selection
    //     $('#daterange').on('cancel.daterangepicker', function(ev, picker) {
    //         $(this).val('');
    //     });
    // });
</script>


@endsection
