<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PasswordResetOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(private readonly string $otp)
    {
    }

    public function build(): self
    {
        return $this->subject('Your Ambajogai.com password reset code')->html(
            '<p>Your password reset code is <strong>' . e($this->otp) .
            '</strong>. It expires in 10 minutes. If you did not request this, ignore this email.</p>'
        );
    }
}
