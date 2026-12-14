<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Job;
use Illuminate\Support\Str;
use Illuminate\Http\Request;

class JobController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $jobs = Job::latest()->get();
        return view('admin.jobs.index', compact('jobs'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('admin.jobs.create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'job_designation' => 'required|string|max:255',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'category' => 'required|string',
            'salary' => 'nullable|numeric',
            'job_type' => 'required|string',
            'job_contact_no' => 'required|string|max:20',
            'job_address' => 'required|string|max:255',
            'job_description' => 'required|string',
        ]);

        $job = new Job();
        $job->job_type = $request->job_type;
        $job->user_id = auth()->guard('web')->user()->id;
        $job->job_designation = $request->job_designation;
        $job->job_description = $request->job_description;
        $job->job_contact_no = $request->job_contact_no;
        $job->job_address = $request->job_address;
        $job->category = $request->category;
        $job->salary = $request->salary;

        // Upload image
        if ($request->hasFile('image')) {
            $filename = time() . '_' . Str::random(6) . '.' . $request->image->extension();
            $request->image->move(public_path('images/jobs'), $filename);
            $job->image = 'images/jobs/'.$filename;
        }

        $job->save();

        return redirect()->route('jobs.index')->with('success', 'Job created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Job $job)
    {
        return view('admin.jobs.show', compact('job'));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Job $job)
    {
        return view('admin.jobs.edit', compact('job'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Job $job)
    {
        $request->validate([
            'job_designation' => 'required|string|max:255',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'category' => 'required|string',
            'salary' => 'nullable|numeric',
            'job_type' => 'required|string',
            'job_contact_no' => 'required|string|max:20',
            'job_address' => 'required|string|max:255',
            'job_description' => 'required|string',
        ]);

        $job->job_type = $request->job_type;
        $job->job_designation = $request->job_designation;
        $job->job_description = $request->job_description;
        $job->job_contact_no = $request->job_contact_no;
        $job->job_address = $request->job_address;
        $job->category = $request->category;
        $job->salary = $request->salary;

        // Upload image
        if ($request->hasFile('image')) {
            $filename = time() . '_' . Str::random(6) . '.' . $request->image->extension();
            $request->image->move(public_path('images/jobs'), $filename);
            $job->image = 'images/jobs/'.$filename;
        }

        $job->save();

        return redirect()->route('jobs.index')->with('success', 'Job Updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Job $job)
    {
        if ($job->image && file_exists(public_path('uploads/jobs/' . $job->image))) {
            unlink(public_path('uploads/jobs/' . $job->image));
        }

        $job->delete();
        return redirect()->route('jobs.index')->with('success', 'Job deleted successfully.');
    }
}
