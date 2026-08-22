FROM php:8.2-cli-alpine

RUN apk add --no-cache \
    sqlite-dev \
    libpng-dev \
    libjpeg-turbo-dev \
    freetype-dev \
    zip \
    unzip \
    git \
    curl \
    oniguruma-dev \
    libxml2-dev \
    && docker-php-ext-install pdo pdo_sqlite pdo_mysql mbstring gd xml

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /app

COPY . .

RUN composer install --no-interaction --no-dev --prefer-dist || true

RUN cp .env.example .env && php artisan key:generate --force || true
RUN touch database/database.sqlite || true

EXPOSE 8000

CMD ["sh", "-c", "php artisan migrate --seed --force || true; php artisan serve --host=0.0.0.0 --port=8000"]
