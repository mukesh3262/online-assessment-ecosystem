import { Permission } from '@/constants/Permission';

export default [
    {
        name: 'Dashboard',
        icon: 'fas fa-gauge',
        route: 'admin.dashboard',
        active: 'admin.dashboard',
        permission: Permission.IGNORE,
    },
    {
        name: 'Students',
        icon: 'fas fa-users',
        route: 'admin.users.index',
        active: 'admin.users.*',
        permission: [
            Permission.USER_LIST,
            Permission.USER_ADD,
            Permission.USER_VIEW,
            Permission.USER_EDIT,
        ],
    },
    {
        name: 'Exams',
        icon: 'fas fa-file-invoice',
        route: 'admin.exams.index',
        active: 'admin.exams.*',
        permission: [
            Permission.EXAM_LIST,
            Permission.EXAM_ADD,
            Permission.EXAM_EDIT,
            Permission.EXAM_VIEW,
            Permission.EXAM_DELETE,
        ],
    },
    {
        name: 'Question Repository',
        icon: 'fas fa-file-circle-question',
        key: 'question-repository-management',
        menuItems: [
            {
                name: 'Questions',
                route: 'admin.questions.index',
                active: 'admin.questions.*',
                permission: [
                    Permission.QUESTION_LIST,
                    Permission.QUESTION_ADD,
                    Permission.QUESTION_EDIT,
                    Permission.QUESTION_VIEW,
                    Permission.QUESTION_DELETE,
                    Permission.QUESTION_DUPLICATE,
                ],
            },
            {
                name: 'Uploads',
                route: 'admin.uploads.index',
                active: 'admin.uploads.*',
                permission: [
                    Permission.QUESTION_UPLOAD_LIST,
                    Permission.QUESTION_UPLOAD_ADD,
                    Permission.QUESTION_UPLOAD_VIEW,
                    Permission.QUESTION_UPLOAD_DELETE,
                ],
            },
        ],
    },
    {
        name: 'Configuration',
        icon: 'fas fa-cog',
        key: 'configuration-management',
        menuItems: [
            {
                name: 'Assessment Classes',
                route: 'admin.assessment-classes.index',
                active: 'admin.assessment-classes.*',
                permission: [Permission.IGNORE],
            },
        ],
    },
    {
        name: 'Roles & Permissions',
        icon: 'fas fa-user-gear',
        key: 'sub-admin-management',
        menuItems: [
            {
                name: 'Sub Admins',
                route: 'admin.admins.index',
                active: 'admin.admins.*',
                permission: [
                    Permission.SUB_ADMIN_LIST,
                    Permission.SUB_ADMIN_ADD,
                    Permission.SUB_ADMIN_EDIT,
                    Permission.SUB_ADMIN_DELETE,
                ],
            },
            {
                name: 'Roles',
                route: 'admin.roles.index',
                active: 'admin.roles.*',
                permission: [
                    Permission.ROLE_LIST,
                    Permission.ROLE_ADD,
                    Permission.ROLE_EDIT,
                    Permission.ROLE_DELETE,
                ],
            },
            {
                name: 'Permissions',
                route: 'admin.permissions.index',
                active: 'admin.permissions.*',
                permission: [
                    Permission.PERMISSION_LIST,
                    Permission.PERMISSION_ADD,
                    Permission.PERMISSION_EDIT,
                    Permission.PERMISSION_DELETE,
                ],
            },
        ],
    },
    {
        name: 'Reports',
        icon: 'fas fa-file',
        route: 'admin.reports.index',
        active: 'admin.reports.*',
        permission: [Permission.REPORT_LIST],
    },
    {
        name: 'Help & Support',
        icon: 'fas fa-headset',
        route: 'admin.supports.index',
        active: 'admin.supports.*',
        permission: [
            Permission.SUPPORT_LIST,
            Permission.SUPPORT_ADD,
            Permission.SUPPORT_VIEW,
            Permission.SUPPORT_EDIT,
            Permission.SUPPORT_DELETE,
        ],
    },
    {
        name: 'FAQs',
        icon: 'fas fa-question',
        route: 'admin.faqs.index',
        active: 'admin.faqs.*',
        permission: [
            Permission.FAQ_LIST,
            Permission.FAQ_ADD,
            Permission.FAQ_VIEW,
            Permission.FAQ_EDIT,
            Permission.FAQ_DELETE,
        ],
    },
    {
        name: 'Content Pages',
        icon: 'fas fa-file-circle-plus',
        route: 'admin.content-pages.index',
        active: 'admin.content-pages.*',
        permission: [
            Permission.CMS_LIST,
            Permission.CMS_ADD,
            Permission.CMS_VIEW,
            Permission.CMS_EDIT,
            Permission.CMS_DELETE,
        ],
    },
    {
        name: 'Setting',
        isLabel: true,
        associatedMenus: ['app-settings'], // used to show/hide label based on permission
    },
    {
        name: 'App Settings',
        icon: 'fas fa-cogs',
        key: 'app-settings',
        menuItems: [
            {
                name: 'Site Settings',
                route: 'admin.site-settings.index',
                active: 'admin.site-settings.*',
                permission: [
                    Permission.SITE_SETTING_LIST,
                    Permission.SITE_SETTING_EDIT,
                ],
            },
            // {
            //     name: 'Smtp Configuration',
            //     route: 'admin.setting.smtp',
            //     active: 'admin.setting.smtp',
            //     permission: [
            //         Permission.SMTP_CONFIG_LIST,
            //         Permission.SMTP_CONFIG_EDIT,
            //     ],
            // },
            {
                name: 'Seeders Management',
                route: 'admin.setting.seeder',
                active: 'admin.setting.seeder',
                permission: [Permission.SEEDER_LIST, Permission.SEEDER_EXECUTE],
            },
        ],
    },
];
