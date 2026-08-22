<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteMedia extends Model
{
    protected $fillable = [
        'key',
        'label',
        'subtitle',
        'shop_category',
        'badge',
        'sort_order',
        'section',
        'image_url',
    ];
}
