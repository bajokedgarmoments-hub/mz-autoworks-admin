# MZ Autoworks (Admin Web)

Laravel 13 + Inertia + React.

## Requirements
- PHP 8.3 or higher (check with `php -v`)
- Composer
- Node.js 20 or higher
- XAMPP (MySQL)

## Setup
1. Start **MySQL** in XAMPP.
2. Use the same database as the customer web (`mz_autoworks`). If it is not imported yet, open http://localhost/phpmyadmin, create `mz_autoworks`, then Import `database/mz_autoworks.sql`.
3. Open a terminal in this project folder and run:

```
composer install
copy .env.example .env
php artisan key:generate
```

4. Open `.env` and make sure these values are set:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mz_autoworks
DB_USERNAME=root
DB_PASSWORD=
```

5. Build and run:

```
npm install
npm run build
php artisan optimize:clear
php artisan serve --host=127.0.0.1 --port=8001
```

6. Open http://127.0.0.1:8001

## Notes
- Admin login username: `shopadmin` (ask the developer for the password).
- If `composer install` says PHP 8.3 is required, update XAMPP to a version with PHP 8.3 or higher.