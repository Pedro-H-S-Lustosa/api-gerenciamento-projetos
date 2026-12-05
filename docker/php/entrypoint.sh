#!/bin/sh
set -e

# Marca de "pronto": só existe depois que tudo abaixo terminar.
# O healthcheck do docker-compose usa este arquivo.
rm -f /tmp/app-ready

# Instala as dependências na primeira execução (pode levar alguns minutos)
if [ ! -f vendor/autoload.php ]; then
    echo "Instalando dependências com o Composer..."
    composer install --no-interaction --prefer-dist --no-progress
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

touch /tmp/app-ready
echo "Aplicação pronta em http://localhost:8000/api"

exec "$@"
