<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'price' => $this->price,
            'category' => $this->category,
            'image' => $this->image,
            'badge' => $this->badge,
            'description' => $this->description,
            'stock' => $this->stock,
            'gallery' => $this->gallery ?? [$this->image],
            'is_featured' => $this->is_featured,
        ];
    }
}
