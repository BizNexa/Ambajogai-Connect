@extends('layout.app')

@section('content')
<div class="col-md-12">
    <div class="m-portlet m-portlet--tab">
        <div class="m-portlet__head">
            <div class="m-portlet__head-caption">
                <div class="m-portlet__head-title">
                    <h3 class="m-portlet__head-text">Edit Event</h3>
                </div>
            </div>
        </div>

        <form action="{{ route('events.update', $event->id) }}" method="POST" enctype="multipart/form-data" class="m-form m-form--fit m-form--label-align-right">
            @csrf
            @method('PUT')

            <div class="m-portlet__body">
                <div class="form-group m-form__group row">
                    <!-- Title -->
                    <div class="col-md-6">
                        <label><strong>Event Title</strong></label>
                        <input type="text" class="form-control m-input" name="title" value="{{ old('title', $event->title) }}" required>
                    </div>

                    <!-- Media Type -->
                    <div class="col-md-6">
                        <label><strong>Media Type</strong></label>
                        <div class="m-radio-inline">
                            <label class="m-radio">
                                <input type="radio" name="media_type" value="file" {{ $event->media_type == 'file' ? 'checked' : '' }}> Upload File <span></span>
                            </label>
                            <label class="m-radio">
                                <input type="radio" name="media_type" value="url" {{ $event->media_type == 'url' ? 'checked' : '' }}> Media URL <span></span>
                            </label>
                        </div>

                        <div id="fileInputWrapper" class="{{ $event->media_type == 'url' ? 'd-none' : '' }}">
                            <input type="file" class="form-control" name="media_file" accept="image/*,video/*">
                            @if($event->media_file)
                            <p><img src="{{ asset('uploads/events/'.$event->media_file) }}" width="80"></p>
                            @endif
                        </div>

                        <div id="urlInputWrapper" class="{{ $event->media_type == 'file' ? 'd-none' : '' }}">
                            <input type="url" class="form-control" name="media_url" value="{{ old('media_url', $event->media_url) }}">
                        </div>
                    </div>

                    <!-- Event Type -->
                    <div class="col-md-6">
                        <label><strong>Event Type</strong></label>
                        <div class="m-radio-inline">
                            <label class="m-radio">
                                <input type="radio" name="event_type" value="Live" {{ $event->event_type == 'Live' ? 'checked' : '' }}> Live <span></span>
                            </label>
                            <label class="m-radio">
                                <input type="radio" name="event_type" value="Offline" {{ $event->event_type == 'Offline' ? 'checked' : '' }}> Offline <span></span>
                            </label>
                        </div>
                    </div>

                    <!-- Event Link -->
                    <div class="col-md-6">
                        <label><strong>Event Link</strong> (optional)</label>
                        <input type="text" class="form-control" name="event_link" value="{{ old('event_link', $event->event_link) }}">
                    </div>

                    <!-- Date and Time Picker -->
                    <div class="col-md-6">
                        <label for="daterange"><strong>Select Date & Time Range</strong></label>
                        <input type="text" class="form-control" id="daterange" name="daterange"
                            value="{{ old('daterange', $event->daterange) }}"
                            placeholder="e.g. 2025-09-03 14:00:00 - 2025-09-03 15:00:00" />
                    </div>


                    <!-- Youtube Link -->
                    <div class="col-md-6">
                        <label><strong>Youtube Link</strong> (optional)</label>
                        <input type="text" class="form-control" name="yt_link" value="{{ old('yt_link', $event->yt_link) }}">
                    </div>

                    <!-- Attachment -->
                    <div class="col-md-6">
                        <label><strong>Attachment</strong> (optional)</label>
                        <input type="file" class="form-control" name="attachment">
                        @if($event->attachment)
                        <p><a href="{{ asset('uploads/events/'.$event->attachment) }}" target="_blank">View File</a></p>
                        @endif
                    </div>
                </div>

                <!-- Description -->
                <div class="form-group m-form__group">
                    <label><strong>Description</strong></label>
                    <textarea class="form-control" name="description" rows="6">{{ old('description', $event->description) }}</textarea>
                </div>
            </div>

            <div class="m-portlet__foot">
                <button type="submit" class="btn btn-success">Update</button>
                <a href="{{ route('events.index') }}" class="btn btn-secondary">Cancel</a>
            </div>
        </form>
    </div>
</div>

<script src="https://cdn.ckeditor.com/4.21.0/standard/ckeditor.js"></script>
<script>
    CKEDITOR.replace('description');
</script>

<!-- jQuery -->
<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>

<!-- Moment.js -->
<script src="https://cdn.jsdelivr.net/momentjs/latest/moment.min.js"></script>

<!-- Daterangepicker -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/daterangepicker/daterangepicker.css" />
<script src="https://cdn.jsdelivr.net/npm/daterangepicker/daterangepicker.min.js"></script>

<script>
    $(function() {
        let oldValue = "{{ old('daterange', $event->daterange) }}";

        $('#daterange').daterangepicker({
            autoUpdateInput: false,
            timePicker: true,
            timePicker24Hour: true,
            timePickerSeconds: true,
            locale: {
                format: 'YYYY-MM-DD HH:mm:ss',
                cancelLabel: 'Clear'
            }
        });

        // If there's already a saved value, set it
        if (oldValue) {
            let dates = oldValue.split(' - ');
            if (dates.length === 2) {
                $('#daterange').data('daterangepicker').setStartDate(moment(dates[0]));
                $('#daterange').data('daterangepicker').setEndDate(moment(dates[1]));
                $('#daterange').val(oldValue);
            }
        }

        // On select
        $('#daterange').on('apply.daterangepicker', function(ev, picker) {
            $(this).val(picker.startDate.format('YYYY-MM-DD HH:mm:ss') + ' - ' + picker.endDate.format('YYYY-MM-DD HH:mm:ss'));
        });

        // On clear
        $('#daterange').on('cancel.daterangepicker', function(ev, picker) {
            $(this).val('');
        });
    });
</script>

@endsection