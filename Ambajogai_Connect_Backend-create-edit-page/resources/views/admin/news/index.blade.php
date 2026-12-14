@extends('layout.app')
@push('css')
    <link href="https://cdn.datatables.net/1.13.6/css/jquery.dataTables.min.css" rel="stylesheet">
    <style>
        .actions-btns>*+* {
            margin-left: 5px;
            /* Adjust as needed */
        }

        .dataTables_wrapper .dataTables_paginate {
            margin-top: 18px;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .dataTables_wrapper .dataTables_paginate .paginate_button {
            border-radius: 50%;
            padding: 6px 12px;
            margin: 4px;
            background: #f3f0ff;
            color: #5a4fcf !important;
            border: none !important;
            min-width: 36px;
            height: 36px;
            display: inline-flex;
            justify-content: center;
            align-items: center;
        }

        .dataTables_wrapper .dataTables_paginate .paginate_button.current {
            background: #5a4fcf !important;
            color: #fff !important;
        }

        .dataTables_wrapper .dataTables_paginate .paginate_button.disabled {
            background: #f9f9f9 !important;
            color: #cfcfcf !important;
            cursor: not-allowed;
        }

        .dataTables_wrapper .dataTables_paginate .paginate_button:hover:not(.current) {
            background: #e6e0ff !important;
            color: #5a4fcf !important;
        }

        .dataTables_wrapper .dataTables_paginate .paginate_button:before {
            content: "";
        }
    </style>
@endpush
@section('content')
<div class="m-content">
    <div class="m-portlet m-portlet--mobile" style="width:145%;">
        <div class="m-portlet__head">
            <div class="m-portlet__head-caption">
                <div class="m-portlet__head-title d-flex justify-content-between w-100 align-items-center">
                    <h3 class="m-portlet__head-text" style="font-size:22px; font-weight:600;">News List</h3>
                    <a href="{{ route('news.create') }}" class="btn btn-success">+ Create News</a>
                </div>
            </div>
        </div>
        <div class="m-portlet__body">
            <!-- DataTable -->
            <div class="row">
                <div class="col-md-12">
                    <table id="news_table" class="table table-bordered table-hover" >
                        <thead class="table-light">
                            <tr>
                                <th>Id</th>
                                <th>Title</th>
                                <th>Description</th>
                                <th>Media</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($news as $item)
                            <tr>
                                <td>{{ $item->id }}</td>
                                <td style="font-weight:500;">{{ $item->title }}</td>
                                <td>{!! Str::limit(strip_tags($item->content), 60) !!}</td>
                                <td>
                                    @if(($item->media_type == 'image' || $item->media_type == 'file') && $item->media_file)
                                    <img src="{{ asset('uploads/news/'.$item->media_file) }}" width="100" style="border-radius:6px;">
                                    @elseif($item->media_type == 'link' && $item->media_url)
                                    <a href="{{ $item->media_url }}" target="_blank" class="btn btn-sm btn-outline-primary">View Media</a>
                                    @else
                                    <span class="text-muted">No Media</span>
                                    @endif
                                </td>
                                <td>
                                    <div class="d-flex justify-content-center align-items-center actions-btns">
                                        <a href="{{ route('news.edit', $item->id) }}" class="btn btn-outline-primary rounded-circle btn-sm" title="Edit">
                                            <i class="la la-edit"></i>
                                        </a>
                                        <form action="{{ route('news.destroy', $item->id) }}" method="POST" onsubmit="return confirm('Delete this News?');">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" class="btn btn-outline-danger rounded-circle btn-sm" title="Delete">
                                                <i class="la la-trash"></i>
                                            </button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
            <!--end: Datatable -->
        </div>
    </div>
</div>
<!-- Styling -->


<!-- Scripts -->

@endsection
@push('js')
    <script>
        (function() {
            function loadScript(url, cb) {
                var s = document.createElement('script');
                s.src = url;
                s.onload = cb;
                s.onerror = function() {
                    console.error('Failed to load', url);
                    cb && cb();
                };
                document.head.appendChild(s);
            }

            function ensureJQuery(cb) {
                if (window.jQuery) {
                    console.log('jQuery already present:', $.fn && $.fn.jquery);
                    return cb();
                }
                loadScript('https://code.jquery.com/jquery-3.6.0.min.js', function() {
                    console.log('jQuery loaded dynamically:', window.jQuery && $.fn.jquery);
                    cb();
                });
            }

            ensureJQuery(function() {
                if (!$.fn.DataTable) {
                    loadScript('https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js', initDataTable);
                } else {
                    initDataTable();
                }
            });

            function initDataTable() {
                console.log('DataTable plugin present?', !!$.fn.DataTable);
                try {
                    $('#news_table').DataTable({
                        responsive: true,
                        pageLength: 5,
                        lengthMenu: [5, 10, 25, 50],
                        pagingType: "full_numbers",
                        language: {
                            search: "🔍 Search:",
                            paginate: {
                                first: '«',
                                previous: '‹',
                                next: '›',
                                last: '»'
                            }
                        },

                        dom: '<"d-flex justify-content-between mb-2"lf>t<"d-flex justify-content-between mt-2"ip>'
                    });
                    console.log('DataTable initialized.');
                } catch (err) {
                    console.error('DataTables init error:', err);
                    alert('DataTables init failed. See console for details.');
                }
            }
        })();
    </script>
@endpush
