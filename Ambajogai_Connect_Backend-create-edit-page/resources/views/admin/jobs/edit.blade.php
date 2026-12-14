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
                        Edit Job
                    </h3>
                </div>
            </div>
        </div>

        <!--begin::Form-->
        <form action="{{ route('jobs.update', $job->id) }}" method="POST" enctype="multipart/form-data" class="m-form m-form--fit m-form--label-align-right">
            @csrf
            @method('PUT')

            <div class="m-portlet__body">
                <div class="form-group m-form__group row">
                    <!-- Job Title -->
                    <div class="col-md-6">
                        <label for="title"><strong>Job Title</strong></label>
                        <input type="text" class="form-control m-input m-input--square" id="title" name="job_designation"
                            value="{{ old('title', $job->job_designation) }}" required>
                    </div>

                    <!-- Upload Image -->
                    <div class="col-md-6">
                        <label for="image"><strong>Upload Image</strong></label>
                        <input type="file" class="form-control" id="image" name="image">
                        @if($job->image)
                        <div class="mt-2">
                            <img src="{{ asset($job->image) }}"
                                alt="Job Image" width="100" class="img-thumbnail">
                        </div>
                        @endif
                    </div>

                    <!-- Categories -->
                    <div class="col-md-6">
                        <label for="categories"><strong>Categories</strong></label>
                        <select class="form-control m-input @error('category') is-invalid @enderror" id="category" name="category">
                            <option value="">-- Select Category --</option>
                            <option value="data entry & back office" {{ old('category', $job->category) == 'data entry & back office' ? 'selected' : '' }}>Data entry & Bank office</option>
                            <option value="sales & marketing" {{ old('category', $job->category) == 'sales & marketing' ? 'selected' : '' }}>Sales & Marketing</option>
                            <option value="bpo & telecaller" {{ old('category', $job->category) == 'bpo & telecaller' ? 'selected' : '' }}>BPO & Telecaller</option>
                            <option value="driver" {{ old('category', $job->category) == 'driver' ? 'selected' : '' }}>Driver</option>
                            <option value="office assistant" {{ old('category', $job->category) == 'office assistant' ? 'selected' : '' }}>Office Assistant</option>
                            <option value="delivery & collection" {{ old('category', $job->category) == 'delivery & collection' ? 'selected' : '' }}>Delivery & Collection</option>
                            <option value="teacher" {{ old('category', $job->category) == 'teacher' ? 'selected' : '' }}>Teacher</option>
                            <option value="cook" {{ old('category', $job->category) == 'cook' ? 'selected' : '' }}>Cook</option>
                            <option value="other" {{ old('category', $job->category) == 'other' ? 'selected' : '' }}>Other</option>
                        </select>
                    </div>

                    <!-- Salary -->
                    <div class="col-md-6">
                        <label for="salary"><strong>Salary</strong></label>
                        <input type="number" class="form-control m-input m-input--square" id="salary" name="salary"
                            value="{{ old('salary', $job->salary) }}" required>
                    </div>

                    <!-- Job Type -->
                    <div class="col-md-6">
                        <label for="job_type"><strong>Job Type</strong></label>
                        <select class="form-control m-input @error('job_type') is-invalid @enderror" id="job_type" name="job_type">
                            <option value="Full Time" {{ old('job_type', $job->job_type) == 'Full Time' ? 'selected' : '' }}>Full Time</option>
                            <option value="Part Time" {{ old('job_type', $job->job_type) == 'Part Time' ? 'selected' : '' }}>Part Time</option>
                            <option value="Temporary" {{ old('job_type', $job->job_type) == 'Temporary' ? 'selected' : '' }}>Temporary</option>
                        </select>
                    </div>

                    <!-- Contact no. -->
                    <div class="col-md-6">
                        <label for="contact_no"><strong>Contact no.</strong></label>
                        <input type="text" class="form-control m-input m-input--square" id="contact_no" name="job_contact_no"
                            value="{{ old('contact_no', $job->job_contact_no) }}" required>
                    </div>

                    <!-- Address -->
                    <div class="col-md-6">
                        <label for="address"><strong>Address</strong></label>
                        <input type="text" class="form-control m-input m-input--square" id="address" name="job_address"
                            value="{{ old('address', $job->job_address) }}" required>
                    </div>
                </div>

                <!-- Description -->
                <div class="form-group m-form__group">
                    <label for="description"><strong>Job Description</strong></label>
                    <textarea class="form-control m-input m-input--air" id="description" name="job_description" rows="6" required>{{ old('description', $job->job_description) }}</textarea>
                </div>
            </div>

            <div class="m-portlet__foot m-portlet__foot--fit">
                <div class="m-form__actions">
                    <button type="submit" class="btn btn-success">Update</button>
                    <a href="{{ route('jobs.index') }}" class="btn btn-secondary">Cancel</a>
                </div>
            </div>
        </form>
    </div>
</div>

<!-- CKEditor -->
<script src="https://cdn.ckeditor.com/4.21.0/standard/ckeditor.js"></script>
<script>
    CKEDITOR.replace('description', {
        height: 300,
        removeButtons: ''
    });
</script>
@endsection
