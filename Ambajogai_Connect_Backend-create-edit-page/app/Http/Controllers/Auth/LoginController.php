<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use RealRashid\SweetAlert\Facades\Alert;

class LoginController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $credentials = $request->only('email', 'password');

        if(auth()->guard('web')->attempt($credentials)) {
            $request->session()->regenerate();
            Alert::success('Login Successful');
            return redirect()->intended('/dashboard');
        }

        Alert::error('Login error', 'Your credentials do not match our records.');
        return back();
    }

    public function login()
    {
        return view('admin.auth.login');
    }
}
