# Online Assessment Ecosystem

<p align="center">
    <img src="https://img.shields.io/static/v1?label=php&message=%E2%89%A58.2&color=7A86B8&logo=php" alt="PHP Version">
    <img src="https://img.shields.io/static/v1?label=laravel&message=%E2%89%A511.31&color=F32E21&logo=laravel" alt="Laravel Version">
    <img src="https://img.shields.io/static/v1?label=node&message=%E2%89%A522.3&color=339933&logo=node.js" alt="Node.js Version">
    <img src="https://img.shields.io/static/v1?label=inertia&message=%E2%89%A52.0&color=9553E9&logo=Inertia&logoColor=white" alt="Inertia.js Version">
    <img src="https://img.shields.io/static/v1?label=react&message=%E2%89%A519.0&color=61DAFB&logo=react" alt="React.js Version">
</p>

## Index

1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)

### Introduction

- The project is an online mock exam platform designed for students preparing for competitive exams such as:
    - JEE (for Engineering)
    - NEET (for Medical)

### Prerequisites

| **Plugin** | **Version** |
| ---------- | ----------- |
| PHP        | ^8.2        |
| MySQL      | ~8.0        |
| Laravel    | ^11.31      |
| Node       | ^22.3.0     |
| InertiaJS  | ~2.0        |
| ReactJS    | ~19.0       |

### Installation

##### Create .env file

```sh
cp .env.example .env
```

> ##### 1. Update .env details as following:

```sh
DB_DATABASE=DATABASE_NAME
DB_USERNAME=DATABASE_USER
DB_PASSWORD=DATABASE_PASSWORD
```

> ##### 2. Setup The Project

```sh
composer setup
```

> ##### 3. Run seeders to add some data to kickstart

```sh
php artisan db:seed --class=RolesTableSeeder # If you're willing to add all roles data then run following command
php artisan db:seed --class=AdminsTableSeeder # If you're willing to add all admins data then run following command
php artisan db:seed --class=ContentPagesTableSeeder # If you're willing to add all content pages data then run following command
```

> ##### 4. Following accounts will be available @ `/admin/login`

##### For client use

```html
admin@example.com / admin@spaceo
```

##### For developer use

```html
developer@example.com / developer@spaceo
```

###### 5. To run admin panel in local server

```sh
npm run dev
```

###### 6. To create build in dev and production server

```sh
npm run build
```
