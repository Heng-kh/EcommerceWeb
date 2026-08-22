<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_media', function (Blueprint $table) {
            $table->string('subtitle')->nullable()->after('label');
            $table->string('shop_category')->nullable()->after('subtitle');
            $table->string('badge')->nullable()->after('shop_category');
            $table->unsignedSmallInteger('sort_order')->default(0)->after('badge');
        });
    }

    public function down(): void
    {
        Schema::table('site_media', function (Blueprint $table) {
            $table->dropColumn(['subtitle', 'shop_category', 'badge', 'sort_order']);
        });
    }
};
