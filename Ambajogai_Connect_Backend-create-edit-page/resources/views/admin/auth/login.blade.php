<!DOCTYPE html>
<html lang="en">
<!-- begin::Head -->

<head>
    <meta charset="utf-8" />
    <title>
        Metronic | Login Page - 2
    </title>
    <meta name="description" content="Latest updates and statistic charts">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <!--begin::Web font -->
    <script src="https://cdn.bootcss.com/webfont/1.6.16/webfontloader.js"></script>
    <script>
        WebFont.load({
            google: {
                "families": ["Poppins:300,400,500,600,700", "Roboto:300,400,500,600,700"]
            },
            active: function() {
                sessionStorage.fonts = true;
            }
        });
    </script>
    <!--end::Web font -->
    <!--begin::Base Styles -->
    <link href="{{ asset('assets/vendors/base/vendors.bundle.css') }}" rel="stylesheet" type="text/css" />
    <link href="{{ asset('assets/demo/default/base/style.bundle.css') }}" rel="stylesheet" type="text/css" />
    <!--end::Base Styles -->
    <link rel="shortcut icon" href="{{ asset('assets/demo/default/media/img/logo/favicon.ico') }}" />
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
    @vite(['resources/js/app.js'])
    @endif
</head>
<!-- end::Head -->
<!-- end::Body -->

<body class="m--skin- m-header--fixed m-header--fixed-mobile m-aside-left--enabled m-aside-left--skin-dark m-aside-left--offcanvas m-footer--push m-aside--offcanvas-default">
    <!-- begin:: Page -->
    @include('sweetalert::alert')
    <div class="m-grid m-grid--hor m-grid--root m-page">
        <div class="m-grid__item m-grid__item--fluid m-grid m-grid--hor m-login m-login--singin m-login--2 m-login-2--skin-1" id="m_login" style="background-image: url({{ asset('assets/app/media/img//bg/bg-1.jpg') }});">
            <div class="m-grid__item m-grid__item--fluid	m-login__wrapper">
                <div class="m-login__container">
                    <div class="m-login__logo">
                        <a href="#">
                            <img src="{{ asset('assets/app/media/img/logos/logo-1.png') }}">
                        </a>
                    </div>
                    <div class="m-login__signin">
                        <div class="m-login__head">
                            <h3 class="m-login__title">
                                Sign In To Admin
                            </h3>
                        </div>
                        <form class="m-login__form m-form" action="{{ route('login') }}" method="post">
                            @csrf
                            <div class="form-group m-form__group">
                                <input class="form-control m-input" type="text" placeholder="Email" name="email" autocomplete="off">
                            </div>
                            <div class="form-group m-form__group">
                                <input class="form-control m-input m-login__form-input--last" type="password" placeholder="Password" name="password">
                            </div>
                            <div class="row m-login__form-sub">
                                <div class="col m--align-left m-login__form-left">
                                    <label class="m-checkbox  m-checkbox--light">
                                        <input type="checkbox" name="remember">
                                        Remember me
                                        <span></span>
                                    </label>
                                </div>
                            </div>
                            <div class="m-login__form-action">
                                <button type="submit" class="btn btn-focus m-btn m-btn--pill m-btn--custom m-btn--air  m-login__btn m-login__btn--primary">
                                    Sign In
                                </button>
                            </div>
                        </form>
                    </div>
                    {{-- <div class="m-login__signup">--}}
                    {{-- <div class="m-login__head">--}}
                    {{-- <h3 class="m-login__title">--}}
                    {{-- Sign Up--}}
                    {{-- </h3>--}}
                    {{-- <div class="m-login__desc">--}}
                    {{-- Enter your details to create your account:--}}
                    {{-- </div>--}}
                    {{-- </div>--}}
                    {{-- <form class="m-login__form m-form" action="">--}}
                    {{-- <div class="form-group m-form__group">--}}
                    {{-- <input class="form-control m-input" type="text" placeholder="Fullname" name="fullname">--}}
                    {{-- </div>--}}
                    {{-- <div class="form-group m-form__group">--}}
                    {{-- <input class="form-control m-input" type="text" placeholder="Email" name="email" autocomplete="off">--}}
                    {{-- </div>--}}
                    {{-- <div class="form-group m-form__group">--}}
                    {{-- <input class="form-control m-input" type="password" placeholder="Password" name="password">--}}
                    {{-- </div>--}}
                    {{-- <div class="form-group m-form__group">--}}
                    {{-- <input class="form-control m-input m-login__form-input--last" type="password" placeholder="Confirm Password" name="rpassword">--}}
                    {{-- </div>--}}
                    {{-- <div class="row form-group m-form__group m-login__form-sub">--}}
                    {{-- <div class="col m--align-left">--}}
                    {{-- <label class="m-checkbox m-checkbox--light">--}}
                    {{-- <input type="checkbox" name="agree">--}}
                    {{-- I Agree the--}}
                    {{-- <a href="#" class="m-link m-link--focus">--}}
                    {{-- terms and conditions--}}
                    {{-- </a>--}}
                    {{-- .--}}
                    {{-- <span></span>--}}
                    {{-- </label>--}}
                    {{-- <span class="m-form__help"></span>--}}
                    {{-- </div>--}}
                    {{-- </div>--}}
                    {{-- <div class="m-login__form-action">--}}
                    {{-- <button id="m_login_signup_submit" class="btn m-btn m-btn--pill m-btn--custom m-btn--air m-login__btn m-login__btn--primary">--}}
                    {{-- Sign Up--}}
                    {{-- </button>--}}
                    {{-- &nbsp;&nbsp;--}}
                    {{-- <button id="m_login_signup_cancel" class="btn m-btn m-btn--pill m-btn--custom m-btn--air m-login__btn">--}}
                    {{-- Cancel--}}
                    {{-- </button>--}}
                    {{-- </div>--}}
                    {{-- </form>--}}
                    {{-- </div>--}}
                </div>
            </div>
        </div>
    </div>
    <!-- end:: Page -->
    <!--begin::Base Scripts -->
    <script src="{{ asset('assets/vendors/base/vendors.bundle.js') }}" type="text/javascript"></script>
    <script src="{{ asset('assets/demo/default/base/scripts.bundle.js') }}" type="text/javascript"></script>
    <!--end::Base Scripts -->
    <!--begin::Page Snippets -->
    <!--end::Page Snippets -->
</body>
<!-- end::Body -->

</html>