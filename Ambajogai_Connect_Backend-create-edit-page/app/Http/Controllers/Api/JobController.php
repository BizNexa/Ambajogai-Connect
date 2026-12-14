<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\JobStoreRequest;
use App\Http\Requests\Api\JobUpdateRequest;
use App\Http\Resources\JobResource;
use App\Models\Job;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;

class JobController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user_id = Auth::guard('api')->user()->id;
        $result = Job::query();
        $result = $result->where('user_id', $user_id);
        $result = $result->get();

        return new JobResource($result);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(JobStoreRequest $request)
    {
        $job = new Job();
        $user_id = auth('api')->user()->id;
        if ($request->image) {
            $base64Image = $request->input('image');
            list($type, $data) = explode(';', $base64Image);
            list(, $data) = explode(',', $data);
            $data = base64_decode($data);
            preg_match('/image\/(.*?);/', $type, $matches);
            $extension = $matches[1] ?? 'png';
            $fileName = Str::random(40) . '.' . $extension;
            $destinationPath = public_path('images/job');
            file_put_contents($destinationPath . '/' . $fileName, $data);
            $job->image = 'images/job/'.$fileName;
        }
        $job->job_type = $request->input('job_type');
        $job->user_id = $user_id;
        $job->category = $request->input('category');
        $job->job_designation = $request->input('job_designation');
        $job->job_description = $request->input('job_description');
        $job->job_contact_no = $request->input('job_contact_no');
        $job->job_address = $request->input('job_address');
        $job->salary = $request->input('salary');
        $job->save();

        return new JobResource($job);
    }

    /**
     * Display the specified resource.
     */
    public function show(Job $job)
    {
        return new JobResource($job);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(JobUpdateRequest $request, Job $job)
    {
        if ($request->image) {
            $base64Image = $request->input('image');
            list($type, $data) = explode(';', $base64Image);
            list(, $data) = explode(',', $data);
            $data = base64_decode($data);
            preg_match('/image\/(.*?);/', $type, $matches);
            $extension = $matches[1] ?? 'png';
            $fileName = Str::random(40) . '.' . $extension;
            $destinationPath = public_path('images/job');
            file_put_contents($destinationPath . '/' . $fileName, $data);
            $job->image = 'images/job/'.$fileName;
        }
        $job->job_type = $request->input('job_type');
        $job->category = $request->input('category');
        $job->job_designation = $request->input('job_designation');
        $job->job_description = $request->input('job_description');
        $job->job_contact_no = $request->input('job_contact_no');
        $job->job_address = $request->input('job_address');
        $job->salary = $request->input('salary');
        $job->save();

        return new JobResource($job);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Job $job)
    {
        $job->delete();
        $message = "Job has been deleted";

        return response()->json(compact('message'), 204);
    }

    public function allJobs()
    {
        $result = Job::query();
        $result= $result->latest();
        $result = $result->get();
        return new JobResource($result);
    }
}
