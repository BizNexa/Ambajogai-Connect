<!DOCTYPE html>
<html lang="en">
<!-- begin::Head -->
@include('layout.head')
<!-- end::Head -->
<!-- end::Body -->
@stack('css')
<body class="m-page--fluid m--skin- m-content--skin-light2 m-header--fixed m-header--fixed-mobile m-aside-left--enabled m-aside-left--skin-dark m-aside-left--fixed m-aside-left--offcanvas m-footer--push m-aside--offcanvas-default">
    @include('sweetalert::alert')
    <!-- begin:: Page -->
    <div class="m-grid m-grid--hor m-grid--root m-page">
        <!-- BEGIN: Header -->
        @include('layout.header')
        <!-- END: Header -->
        <!-- begin::Body -->
        <div class="m-grid__item m-grid__item--fluid m-grid m-grid--ver-desktop m-grid--desktop m-body">
            <!-- BEGIN: Left Aside -->
            <button class="m-aside-left-close m-aside-left-close--skin-dark" id="m_aside_left_close_btn">
                <i class="la la-close"></i>
            </button>
            <!-- Start Left Aside -->
            @include('layout.sidebar')
            <!-- END: Left Aside -->
            @yield('content')
            <!-- end:: Body -->
        </div>
        <!-- begin::Footer -->
        @include('layout.footer')
        <!-- end::Footer -->
    </div>
    <!-- end:: Page -->
    <!-- begin::Quick Sidebar -->
    @include('layout.quick-sidebar')
    <!-- end::Quick Sidebar -->
    <!-- begin::Scroll Top -->
    @include('layout.top-scroll')
    <!-- end::Scroll Top -->
    <!-- begin::Quick Nav -->
    @include('layout.sticky')
    <!-- begin::Quick Nav -->
    @include('layout.scripts')
    @stack('js')
</body>
<!-- end::Body -->

</html>
