<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    private function galleryFor(string $category, string $mainImage): array
    {
        $pools = [
            'Running' => [
                'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=88',
                'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=88',
                'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=88',
            ],
            'Sneakers' => [
                'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=88',
                'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=88',
                'https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=900&q=88',
            ],
            'Sport' => [
                'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=88',
                'https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=900&q=88',
                'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=900&q=88',
            ],
            'Lifestyle' => [
                'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=88',
                'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=900&q=88',
                'https://images.unsplash.com/photo-1460353581641-37baddab0fa0?auto=format&fit=crop&w=900&q=88',
            ],
        ];

        $pool = $pools[$category] ?? $pools['Sneakers'];

        return array_slice(array_values(array_unique([$mainImage, ...$pool])), 0, 3);
    }

    public function run(): void
    {
        $products = [
            [
                'name' => 'Running Sole',
                'price' => 85,
                'category' => 'Running',
                'image' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=88',
                'badge' => 'New',
            ],
            [
                'name' => 'Canvas Sneakers',
                'price' => 90,
                'category' => 'Sneakers',
                'image' => 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=88',
            ],
            [
                'name' => 'One Color Sneakers',
                'price' => 70,
                'category' => 'Lifestyle',
                'image' => 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=88',
            ],
            [
                'name' => 'Leather Sport Shoes',
                'price' => 80,
                'category' => 'Sport',
                'image' => 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=88',
            ],
            [
                'name' => 'Rio Branco',
                'price' => 70,
                'category' => 'Running',
                'image' => 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=88',
            ],
            [
                'name' => 'Red Sneakers',
                'price' => 80,
                'category' => 'Sneakers',
                'image' => 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=88',
                'badge' => 'Hot',
            ],
            [
                'name' => 'Shoes MT',
                'price' => 79,
                'category' => 'Sport',
                'image' => 'https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=900&q=88',
            ],
            [
                'name' => 'Colorful Sneakers',
                'price' => 92,
                'category' => 'Sneakers',
                'image' => 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=900&q=88',
            ],
            [
                'name' => 'Sport Shoes',
                'price' => 79,
                'category' => 'Sport',
                'image' => 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=88',
            ],
            [
                'name' => 'Malibu Sneaker',
                'price' => 90,
                'category' => 'Lifestyle',
                'image' => 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=900&q=88',
            ],
        ];

        foreach ($products as $product) {
            $gallery = array_slice($this->galleryFor($product['category'], $product['image']), 0, 3);

            Product::query()->updateOrCreate(
                ['slug' => Str::slug($product['name'])],
                [
                    ...$product,
                    'description' => 'Comfort-first footwear designed for daily wear.',
                    'stock' => 50,
                    'gallery' => $gallery,
                    'is_featured' => isset($product['badge']),
                ]
            );
        }
    }
}
