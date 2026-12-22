@extends('layout.app')

@section('content')
<div class="m-grid__item m-grid__item--fluid m-wrapper">
    <div class="m-subheader">
        <div class="d-flex align-items-center">
            <div class="mr-auto">
                <h3 class="m-subheader__title">Pending moderation</h3>
            </div>
        </div>
    </div>
    <div class="m-content">
        @if (session('success'))
            <div class="alert alert-success">{{ session('success') }}</div>
        @endif
        <div class="m-portlet">
            <div class="m-portlet__body">
                @if ($pending->isEmpty())
                    <p>No listings are waiting for review.</p>
                @else
                    <div class="table-responsive">
                        <table class="table table-bordered table-hover">
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Listing</th>
                                    <th>Details</th>
                                    <th>Owner ID</th>
                                    <th>Submitted</th>
                                    <th>Review</th>
                                </tr>
                            </thead>
                            <tbody>
                                @foreach ($pending as $item)
                                    <tr>
                                        <td>{{ str_replace('-', ' ', ucfirst($item['type'])) }}</td>
                                        <td>{{ $item['title'] }}</td>
                                        <td>{{ \Illuminate\Support\Str::limit(strip_tags($item['summary'] ?? ''), 240) }}</td>
                                        <td>{{ $item['user_id'] ?? '-' }}</td>
                                        <td>{{ $item['created_at'] }}</td>
                                        <td>
                                            <form action="{{ route('moderation.update', [$item['type'], $item['id']]) }}" method="POST" class="d-flex flex-wrap">
                                                @csrf
                                                @method('PATCH')
                                                <input type="text" name="reason" class="form-control mb-2" placeholder="Optional review note">
                                                <label class="form-check mb-2">
                                                    <input class="form-check-input" type="checkbox" name="is_featured" value="1">
                                                    Feature on home
                                                </label>
                                                <button type="submit" name="status" value="approved" class="btn btn-success mr-2">Approve</button>
                                                <button type="submit" name="status" value="rejected" class="btn btn-danger">Reject</button>
                                            </form>
                                            <a href="{{ route($item['type'] . '.edit', $item['id']) }}" class="btn btn-link">Edit details</a>
                                        </td>
                                    </tr>
                                @endforeach
                            </tbody>
                        </table>
                    </div>
                @endif
            </div>
        </div>
    </div>
</div>
@endsection
