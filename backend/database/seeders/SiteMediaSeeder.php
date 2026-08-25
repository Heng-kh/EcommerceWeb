<?php

namespace Database\Seeders;

use App\Models\SiteMedia;
use Illuminate\Database\Seeder;

class SiteMediaSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'key' => 'home_men_banner',
                'label' => "Men's Collection",
                'subtitle' => 'From $50',
                'shop_category' => 'Sport',
                'section' => 'home_collections',
                'image_url' => '/assets/Men2Colection.jpg',
                'sort_order' => 1,
            ],
            [
                'key' => 'home_women_banner',
                'label' => "Women's Collection",
                'subtitle' => 'New season',
                'shop_category' => 'Lifestyle',
                'section' => 'home_collections',
                'image_url' => '/assets/WomanCollection.jpg',
                'sort_order' => 2,
            ],
            [
                'key' => 'collection_men',
                'label' => "Men's Collection",
                'subtitle' => 'Sport & street silhouettes',
                'shop_category' => 'Sport',
                'section' => 'featured_collections',
                'image_url' => '/assets/Men2Colection.jpg',
                'sort_order' => 1,
            ],
            [
                'key' => 'collection_women',
                'label' => "Women's Collection",
                'subtitle' => 'Everyday comfort & style',
                'shop_category' => 'Lifestyle',
                'section' => 'featured_collections',
                'image_url' => '/assets/WomanCollection.jpg',
                'sort_order' => 2,
            ],
            [
                'key' => 'collection_running',
                'label' => 'Running',
                'subtitle' => 'Lightweight performance',
                'shop_category' => 'Running',
                'section' => 'featured_collections',
                'image_url' => '/assets/Men2Colection.jpg',
                'sort_order' => 3,
            ],
            [
                'key' => 'collection_sneakers',
                'label' => 'Sneakers',
                'subtitle' => 'Classic canvas & court',
                'shop_category' => 'Sneakers',
                'section' => 'featured_collections',
                'image_url' => '/assets/WomanCollection.jpg',
                'sort_order' => 4,
            ],
            [
                'key' => 'featured_men_spotlight',
                'label' => "Men's Shoes",
                'subtitle' => 'Sport & street silhouettes',
                'shop_category' => 'Sport',
                'badge' => 'New',
                'section' => 'featured_spotlight',
                'image_url' => '/assets/MenCollection.jpg',
                'sort_order' => 1,
            ],
            [
                'key' => 'featured_women_spotlight',
                'label' => "Women's Shoes",
                'subtitle' => 'Everyday comfort & style',
                'shop_category' => 'Lifestyle',
                'badge' => 'Hot',
                'section' => 'featured_spotlight',
                'image_url' => '/assets/WomanCollection.jpg',
                'sort_order' => 2,
            ],
            [
                'key' => 'hero_slider_1',
                'label' => 'Shoes Collection',
                'subtitle' => 'Up to 30% off first order',
                'badge' => 'Special Offer',
                'shop_category' => 'All',
                'section' => 'hero_slider',
                'image_url' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=2200&q=90',
                'sort_order' => 1,
            ],
            [
                'key' => 'hero_slider_2',
                'label' => 'Street Sneakers',
                'subtitle' => 'Fresh pairs for every city route',
                'badge' => 'New Season',
                'shop_category' => 'Sneakers',
                'section' => 'hero_slider',
                'image_url' => 'https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=2200&q=90',
                'sort_order' => 2,
            ],
            [
                'key' => 'hero_slider_3',
                'label' => 'Sport Essentials',
                'subtitle' => 'Performance comfort, everyday style',
                'badge' => 'Run Light',
                'shop_category' => 'Sport',
                'section' => 'hero_slider',
                'image_url' => 'https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=2200&q=90',
                'sort_order' => 3,
            ],
        ];

        foreach ($items as $item) {
            SiteMedia::query()->updateOrCreate(
                ['key' => $item['key']],
                $item
            );
        }
    }
}
