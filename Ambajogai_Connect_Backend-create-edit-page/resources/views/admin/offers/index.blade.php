@extends('layout.app')

@section('content')

<link href="https://cdn.datatables.net/1.13.6/css/jquery.dataTables.min.css" rel="stylesheet">

<div class="m-content">
    <div class="m-portlet m-portlet--mobile" style="width:110%;">
        <div class="m-portlet__head">
            <div class="m-portlet__head-caption">
                <div class="m-portlet__head-title d-flex justify-content-between w-100 align-items-center">
                    <h3 class="m-portlet__head-text" style="font-size:22px; font-weight:600;">Offers List</h3>
                    <a href="{{ route('offers.create') }}" class="btn btn-success">+ Create New Offer</a>
                </div>
            </div>
        </div>
        <div class="m-portlet__body">
            <!-- DataTable -->
            <table id="offers_table" class="table table-bordered table-hover align-middle text-center" style="width:100%;">
                <thead class="table-light">
                    <tr>
                        <th>Id</th>
                        <th>Discount Name</th>
                        <th>Place Name</th>
                        <th>Price</th>
                        <th>Discount %</th>
                        <th>Status</th>
                        <th>Image</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($offers as $offer)
                    <tr>
                        <td>{{ $loop->iteration }}</td>
                        <td>{{ $offer->discount_name }}</td>
                        <td>{{ $offer->place_name }}</td>
                        <td>{{ $offer->price }}</td>
                        <td>{{ $offer->discount }}</td>
                        <td>
                            <span class="badge {{ $offer->offer_status == 'active' ? 'badge-success' : 'badge-danger' }}">
                                {{ ucfirst($offer->offer_status) }}
                            </span>
                        </td>
                        <td>
                            @if($offer->image)
                            <img src="{{ asset($offer->image) }}"
                                alt="Offer Image"
                                width="80" height="80"
                                style="object-fit:cover; border-radius:8px;">
                            @else
                            <span class="badge badge-secondary">No Image</span>
                            @endif
                        </td>
                        <td>
                            <div class="d-flex justify-content-center align-items-center actions-btns">
                                <a href="{{ route('offers.edit', $offer->id) }}" class="btn btn-outline-primary rounded-circle btn-sm" title="Edit">
                                    <i class="la la-edit"></i>
                                </a>
                                <form action="{{ route('offers.destroy', $offer->id) }}" method="POST" onsubmit="return confirm('Delete this Offer?');">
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
            <!--end: Datatable -->
        </div>
    </div>
</div>
<!-- Styling -->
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

<!-- Scripts -->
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
                $('#offers_table').DataTable({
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
@endsection
