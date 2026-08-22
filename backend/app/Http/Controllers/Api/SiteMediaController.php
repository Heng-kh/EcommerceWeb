<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteMedia;
use Illuminate\Http\Resources\Json\JsonResource;

class SiteMediaController extends Controller
{
    public function index()
    {
        $items = SiteMedia::query()
            ->orderBy('section')
            ->orderBy('id')
            ->get();

        return JsonResource::collection($items);
    }
}
