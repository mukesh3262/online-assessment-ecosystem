<?php

declare(strict_types=1);

namespace App\Helpers;

use App\Models\Role;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class Helper
{
    public static function getPermissions($role = Role::ROLE_SUPER_ADMIN): Collection
    {
        /**
         * Common Permissions for super admin and developer
         */
        $permissions = [
            [
                'name' => 'user list',
                'module_name' => 'Users',
                'permission_label' => 'List',
            ],
            [
                'name' => 'user add',
                'module_name' => 'Users',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'user edit',
                'module_name' => 'Users',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'user view',
                'module_name' => 'Users',
                'permission_label' => 'View',
            ],

            [
                'name' => 'cms list',
                'module_name' => 'Content Pages',
                'permission_label' => 'List',
            ],
            [
                'name' => 'cms add',
                'module_name' => 'Content Pages',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'cms edit',
                'module_name' => 'Content Pages',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'cms view',
                'module_name' => 'Content Pages',
                'permission_label' => 'View',
            ],
            [
                'name' => 'cms delete',
                'module_name' => 'Content Pages',
                'permission_label' => 'delete',
            ],

            [
                'name' => 'sub admin list',
                'module_name' => 'Sub Admins',
                'permission_label' => 'List',
            ],
            [
                'name' => 'sub admin add',
                'module_name' => 'Sub Admins',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'sub admin edit',
                'module_name' => 'Sub Admins',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'sub admin view',
                'module_name' => 'Sub Admins',
                'permission_label' => 'View',
            ],
            [
                'name' => 'sub admin delete',
                'module_name' => 'Sub Admins',
                'permission_label' => 'delete',
            ],

            [
                'name' => 'role list',
                'module_name' => 'Roles',
                'permission_label' => 'List',
            ],
            [
                'name' => 'role add',
                'module_name' => 'Roles',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'role edit',
                'module_name' => 'Roles',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'role delete',
                'module_name' => 'Roles',
                'permission_label' => 'Delete',
            ],

            [
                'name' => 'faq list',
                'module_name' => 'FAQs',
                'permission_label' => 'List',
            ],
            [
                'name' => 'faq add',
                'module_name' => 'FAQs',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'faq edit',
                'module_name' => 'FAQs',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'faq view',
                'module_name' => 'FAQs',
                'permission_label' => 'View',
            ],
            [
                'name' => 'faq delete',
                'module_name' => 'FAQs',
                'permission_label' => 'delete',
            ],

            [
                'name' => 'banner list',
                'module_name' => 'Banners',
                'permission_label' => 'List',
            ],
            [
                'name' => 'banner add',
                'module_name' => 'Banners',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'banner edit',
                'module_name' => 'Banners',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'banner view',
                'module_name' => 'Banners',
                'permission_label' => 'View',
            ],
            [
                'name' => 'banner delete',
                'module_name' => 'Banners',
                'permission_label' => 'delete',
            ],
            [
                'name' => 'question list',
                'module_name' => 'Questions',
                'permission_label' => 'List',
            ],
            [
                'name' => 'question add',
                'module_name' => 'Questions',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'question edit',
                'module_name' => 'Questions',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'question view',
                'module_name' => 'Questions',
                'permission_label' => 'View',
            ],
            [
                'name' => 'question delete',
                'module_name' => 'Questions',
                'permission_label' => 'delete',
            ],
            [
                'name' => 'question duplicate',
                'module_name' => 'Questions',
                'permission_label' => 'duplicate',
            ],

            [
                'name' => 'question upload list',
                'module_name' => 'Question Uploads',
                'permission_label' => 'List',
            ],
            [
                'name' => 'question upload add',
                'module_name' => 'Question Uploads',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'question upload view',
                'module_name' => 'Question Uploads',
                'permission_label' => 'View',
            ],
            [
                'name' => 'question upload delete',
                'module_name' => 'Question Uploads',
                'permission_label' => 'delete',
            ],

            [
                'name' => 'exam list',
                'module_name' => 'Exams',
                'permission_label' => 'List',
            ],
            [
                'name' => 'exam add',
                'module_name' => 'Exams',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'exam edit',
                'module_name' => 'Exams',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'exam view',
                'module_name' => 'Exams',
                'permission_label' => 'View',
            ],
            [
                'name' => 'exam delete',
                'module_name' => 'Exams',
                'permission_label' => 'delete',
            ],
            [
                'name' => 'exam lock',
                'module_name' => 'Exams',
                'permission_label' => 'lock',
            ],

            [
                'name' => 'assessment class list',
                'module_name' => 'Assessment Classes',
                'permission_label' => 'List',
            ],
            [
                'name' => 'assessment class add',
                'module_name' => 'Assessment Classes',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'assessment class edit',
                'module_name' => 'Assessment Classes',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'assessment class view',
                'module_name' => 'Assessment Classes',
                'permission_label' => 'View',
            ],
            [
                'name' => 'assessment class delete',
                'module_name' => 'Assessment Classes',
                'permission_label' => 'Delete',
            ],

            [
                'name' => 'enquiry list',
                'module_name' => 'Help & Support',
                'permission_label' => 'List',
            ],
            [
                'name' => 'enquiry edit',
                'module_name' => 'Help & Support',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'enquiry view',
                'module_name' => 'Help & Support',
                'permission_label' => 'View',
            ],

            [
                'name' => 'report list',
                'module_name' => 'Reports',
                'permission_label' => 'List',
            ],

            [
                'name' => 'site setting list',
                'module_name' => 'Site Settings',
                'permission_label' => 'List',
            ],
            [
                'name' => 'site setting edit',
                'module_name' => 'Site Settings',
                'permission_label' => 'Edit',
            ],

            // Chapter permissions
            [
                'name' => 'chapter list',
                'module_name' => 'Chapters',
                'permission_label' => 'List',
            ],
            [
                'name' => 'chapter add',
                'module_name' => 'Chapters',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'chapter edit',
                'module_name' => 'Chapters',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'chapter view',
                'module_name' => 'Chapters',
                'permission_label' => 'View',
            ],
            [
                'name' => 'chapter delete',
                'module_name' => 'Chapters',
                'permission_label' => 'Delete',
            ],

            // Help & Support permissions
            [
                'name' => 'help and support list',
                'module_name' => 'Help & Support',
                'permission_label' => 'List',
            ],
            [
                'name' => 'help and support add',
                'module_name' => 'Help & Support',
                'permission_label' => 'Add',
            ],
            [
                'name' => 'help and support edit',
                'module_name' => 'Help & Support',
                'permission_label' => 'Edit',
            ],
            [
                'name' => 'help and support view',
                'module_name' => 'Help & Support',
                'permission_label' => 'View',
            ],
            [
                'name' => 'help and support delete',
                'module_name' => 'Help & Support',
                'permission_label' => 'Delete',
            ],

            // Import Monitoring permissions
            [
                'name' => 'import monitoring list',
                'module_name' => 'Import Monitoring',
                'permission_label' => 'List',
            ],
            [
                'name' => 'import monitoring view',
                'module_name' => 'Import Monitoring',
                'permission_label' => 'View',
            ],

            // Progress Tracking permissions  
            [
                'name' => 'progress tracking list',
                'module_name' => 'Progress Tracking',
                'permission_label' => 'List',
            ],
            [
                'name' => 'progress tracking view',
                'module_name' => 'Progress Tracking',
                'permission_label' => 'View',
            ],

            // Question Import Recovery permissions
            [
                'name' => 'question import recovery list',
                'module_name' => 'Question Import Recovery',
                'permission_label' => 'List',
            ],
            [
                'name' => 'question import recovery view',
                'module_name' => 'Question Import Recovery',
                'permission_label' => 'View',
            ],
            [
                'name' => 'question import recovery retry',
                'module_name' => 'Question Import Recovery',
                'permission_label' => 'Retry',
            ],
        ];

        // Developer specific permissions
        if ($role === Role::ROLE_DEVELOPER) {
            $permissions = [
                ...$permissions,
                ...[

                    [
                        'name' => 'seeder list',
                        'module_name' => 'Seeders',
                        'permission_label' => 'List',
                    ],
                    [
                        'name' => 'seeder execute',
                        'module_name' => 'Seeders',
                        'permission_label' => 'Execute',
                    ],

                    [
                        'name' => 'smtp config list',
                        'module_name' => 'SMTP Config',
                        'permission_label' => 'List',
                    ],
                    [
                        'name' => 'smtp config edit',
                        'module_name' => 'SMPT Config',
                        'permission_label' => 'Edit',
                    ],

                    [
                        'name' => 'permission list',
                        'module_name' => 'Permissions',
                        'permission_label' => 'List',
                    ],
                    [
                        'name' => 'permission add',
                        'module_name' => 'Permissions',
                        'permission_label' => 'Add',
                    ],
                    [
                        'name' => 'permission edit',
                        'module_name' => 'Permissions',
                        'permission_label' => 'Edit',
                    ],
                    [
                        'name' => 'permission delete',
                        'module_name' => 'Permissions',
                        'permission_label' => 'Delete',
                    ],
                ],
            ];
        }

        return collect($permissions);
    }

    public static function paginator(mixed $data, ?int $currentPage, ?int $perPage): mixed
    {
        $perPage = config('utility.pagination.per_page', 15);
        $offset = ($currentPage - 1) * $perPage;

        return new LengthAwarePaginator(
            $data->slice($offset, $perPage),
            $data->count(),
            $perPage,
            $currentPage,
            ['path' => request()->url(), 'query' => request()->query()]
        );
    }

    public static function generateOtp(): string
    {
        $digit = config('constant.otp_length') ?? 4;
        $string = (string) (mt_rand(0, (int) str_repeat('9', $digit)));

        return mb_str_pad($string, $digit, '0', STR_PAD_LEFT);
    }
}
