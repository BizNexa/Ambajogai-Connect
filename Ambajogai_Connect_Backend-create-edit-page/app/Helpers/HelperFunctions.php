<?php

namespace App\Helpers;

class HelperFunctions
{
    public static function getYouTubeID(string $url): ?string
    {
        $matches = [];
        $pattern = '/(?:youtube(?:-nocookie)?\.com\/(?:shorts\/|[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i';


        if (preg_match($pattern, $url, $matches)) {
            return $matches[1];
        }
        return null;
    }

}
