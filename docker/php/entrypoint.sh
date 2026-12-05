#!/bin/sh
set -e

# Instala as dependências na primeira execução
if [ ! -f vendor/autoload.php ]; then
    composer install --no-interaction --prefer-dist
fi

# Cria o .env a partir do exemplo, se ainda não existir
if [ ! -f .env ]; then
    cp .env.example .env
fi

# Gera a APP_KEY se estiver vazia
if ! grep -q '^APP_KEY=base64' .env; then
    php artisan key:generate --force
fi

# Aguarda o MySQL e roda as migrations
until php artisan migrate --force; do
    echo "Aguardando o banco de dados..."
    sleep 3
done

chown -R www-data:www-data storage bootstrap/cache

exec "$@"
