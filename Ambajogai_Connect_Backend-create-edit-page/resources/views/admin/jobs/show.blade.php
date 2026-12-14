@extends('layout.app')

@section('content')
<div class="col-md-12">
    <!--begin::Portlet-->
    <div class="m-portlet m-portlet--tab">
        <div class="m-portlet__head">
            <div class="m-portlet__head-caption">
                <div class="m-portlet__head-title">
                    <span class="m-portlet__head-icon m--hide">
                        <i class="la la-briefcase"></i>
                    </span>
                    <h3 class="m-portlet__head-text">
                        Job Details
                    </h3>
                </div>
            </div>
        </div>

        <div class="m-portlet__body">
            <div class="row">
                <!-- Job Image -->
                <div class="col-md-4 text-center mb-4">
                    @if($job->image)
                    <img src="{{ asset('uploads/jobs/' . $job->image) }}"
                        alt="Job Image"
                        class="img-fluid rounded shadow"
                        style="max-height: 250px; object-fit: cover;">
                    @else
                    <img src="https://via.placeholder.com/300x200?text=No+Image"
                        class="img-fluid rounded shadow">
                    @endif
                </div>

                <!-- Job Info -->
                <div class="col-md-8">
                    <h2 class="mb-3">{{ $job->title }}</h2>

                    <p><strong>Category:</strong> {{ $job->categories }}</p>
                    <p><strong>Job Type:</strong> {{ $job->job_type }}</p>
                    <p><strong>Salary:</strong> {{ $job->salary ? number_format($job->salary, 2) : 'N/A' }}</p>
                    <p><strong>Contact No:</strong> {{ $job->contact_no }}</p>
                    <p><strong>Address:</strong> {{ $job->address }}</p>

                    <div class="mt-4">
                        <h4>Description</h4>
                        <p>{!! $job->description !!}</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Back Button -->
        <div class="m-portlet__foot m-portlet__foot--fit">
            <div class="m-form__actions">
                <a href="{{ route('jobs.index') }}" class="btn btn-secondary">
                    Back to Jobs
                </a>
            </div>
        </div>
    </div>
</div>
@endsection