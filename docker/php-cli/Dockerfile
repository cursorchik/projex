FROM php:8.4-cli

RUN apt-get update && apt-get install -y libmcrypt-dev mariadb-client \
    && docker-php-ext-install pdo_mysql pcntl

RUN docker-php-ext-configure exif \
    && docker-php-ext-install exif \
    && docker-php-ext-enable exif

RUN apt-get install -y wget unzip curl cron

COPY --from=composer:latest /usr/bin/composer /usr/local/bin/composer

USER 1000:1000
WORKDIR /var/www
