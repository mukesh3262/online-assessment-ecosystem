const Ziggy = {
    url: 'http:\/\/localhost\/projects\/online-assessment-ecosystem\/public',
    port: null,
    defaults: {},
    routes: {
        'debugbar.openhandler': {
            uri: '_debugbar\/open',
            methods: ['GET', 'HEAD'],
        },
        'debugbar.clockwork': {
            uri: '_debugbar\/clockwork\/{id}',
            methods: ['GET', 'HEAD'],
            parameters: ['id'],
        },
        'debugbar.assets.css': {
            uri: '_debugbar\/assets\/stylesheets',
            methods: ['GET', 'HEAD'],
        },
        'debugbar.assets.js': {
            uri: '_debugbar\/assets\/javascript',
            methods: ['GET', 'HEAD'],
        },
        'debugbar.cache.delete': {
            uri: '_debugbar\/cache\/{key}\/{tags?}',
            methods: ['DELETE'],
            parameters: ['key', 'tags'],
        },
        'debugbar.queries.explain': {
            uri: '_debugbar\/queries\/explain',
            methods: ['POST'],
        },
        'sanctum.csrf-cookie': {
            uri: 'sanctum\/csrf-cookie',
            methods: ['GET', 'HEAD'],
        },
        register: { uri: 'register', methods: ['GET', 'HEAD'] },
        login: { uri: 'login', methods: ['GET', 'HEAD'] },
        'password.request': {
            uri: 'forgot-password',
            methods: ['GET', 'HEAD'],
        },
        'password.email': { uri: 'forgot-password', methods: ['POST'] },
        'password.reset': {
            uri: 'reset-password\/{token}',
            methods: ['GET', 'HEAD'],
            parameters: ['token'],
        },
        'password.store': { uri: 'reset-password', methods: ['POST'] },
        dashboard: { uri: 'dashboard', methods: ['GET', 'HEAD'] },
        'profile.edit': { uri: 'profile', methods: ['GET', 'HEAD'] },
        'profile.update': { uri: 'profile', methods: ['PATCH'] },
        'profile.destroy': { uri: 'profile', methods: ['DELETE'] },
        'verification.notice': {
            uri: 'verify-email',
            methods: ['GET', 'HEAD'],
        },
        'verification.verify': {
            uri: 'verify-email\/{id}\/{hash}',
            methods: ['GET', 'HEAD'],
            parameters: ['id', 'hash'],
        },
        'verification.send': {
            uri: 'email\/verification-notification',
            methods: ['POST'],
        },
        'password.confirm': {
            uri: 'confirm-password',
            methods: ['GET', 'HEAD'],
        },
        'password.update': { uri: 'password', methods: ['PUT'] },
        logout: { uri: 'logout', methods: ['POST'] },
        'upcoming-exams': { uri: 'upcoming-exams', methods: ['GET', 'HEAD'] },
        'admin.register': { uri: 'admin\/register', methods: ['GET', 'HEAD'] },
        'admin.': { uri: 'admin\/confirm-password', methods: ['POST'] },
        'admin.login': { uri: 'admin\/login', methods: ['GET', 'HEAD'] },
        'admin.password.request': {
            uri: 'admin\/forgot-password',
            methods: ['GET', 'HEAD'],
        },
        'admin.password.email': {
            uri: 'admin\/forgot-password',
            methods: ['POST'],
        },
        'admin.password.reset': {
            uri: 'admin\/reset-password\/{token}',
            methods: ['GET', 'HEAD'],
            parameters: ['token'],
        },
        'admin.password.store': {
            uri: 'admin\/reset-password',
            methods: ['POST'],
        },
        'admin.dashboard': {
            uri: 'admin\/dashboard',
            methods: ['GET', 'HEAD'],
        },
        'admin.users.index': {
            uri: 'admin\/users',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.users.create': {
            uri: 'admin\/users\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.users.store': { uri: 'admin\/users\/store', methods: ['POST'] },
        'admin.users.show': {
            uri: 'admin\/users\/{user}',
            methods: ['GET', 'HEAD'],
            parameters: ['user'],
            bindings: { user: 'uuid' },
        },
        'admin.users.edit': {
            uri: 'admin\/users\/{user}\/edit',
            methods: ['GET', 'HEAD'],
            parameters: ['user'],
            bindings: { user: 'uuid' },
        },
        'admin.users.update': {
            uri: 'admin\/users\/{user}',
            methods: ['POST'],
            parameters: ['user'],
            bindings: { user: 'uuid' },
        },
        'admin.users.destroy': {
            uri: 'admin\/users\/{user}',
            methods: ['DELETE'],
            parameters: ['user'],
        },
        'admin.users.change-status': {
            uri: 'admin\/users\/status\/{user}',
            methods: ['PUT'],
            parameters: ['user'],
            bindings: { user: 'uuid' },
        },
        'admin.exams.index': {
            uri: 'admin\/exams',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.exams.questions.list': {
            uri: 'admin\/exams\/questions',
            methods: ['GET', 'HEAD'],
        },
        'admin.exams.create': {
            uri: 'admin\/exams\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.questions.index': {
            uri: 'admin\/questions',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.questions.export': {
            uri: 'admin\/questions\/export',
            methods: ['POST'],
        },
        'admin.questions.change-status': {
            uri: 'admin\/questions\/status\/{question}',
            methods: ['PUT'],
            parameters: ['question'],
            bindings: { question: 'uuid' },
        },
        'admin.questions.change-verification-status': {
            uri: 'admin\/questions\/verification\/{question}',
            methods: ['POST'],
            parameters: ['question'],
            bindings: { question: 'uuid' },
        },
        'admin.questions.create': {
            uri: 'admin\/questions\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.questions.store': {
            uri: 'admin\/questions\/store',
            methods: ['POST'],
        },
        'admin.questions.show': {
            uri: 'admin\/questions\/{question}',
            methods: ['GET', 'HEAD'],
            parameters: ['question'],
            bindings: { question: 'uuid' },
        },
        'admin.questions.edit': {
            uri: 'admin\/questions\/{question}\/edit',
            methods: ['GET', 'HEAD'],
            parameters: ['question'],
            bindings: { question: 'uuid' },
        },
        'admin.questions.update': {
            uri: 'admin\/questions\/{question}',
            methods: ['POST'],
            parameters: ['question'],
            bindings: { question: 'uuid' },
        },
        'admin.questions.destroy': {
            uri: 'admin\/questions\/{question}',
            methods: ['DELETE'],
            parameters: ['question'],
            bindings: { question: 'uuid' },
        },
        'admin.uploads.index': {
            uri: 'admin\/uploads',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.uploads.create': {
            uri: 'admin\/uploads\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.uploads.store': {
            uri: 'admin\/uploads\/store',
            methods: ['POST'],
        },
        'admin.uploads.download': {
            uri: 'admin\/uploads\/download-sample-csv',
            methods: ['GET', 'HEAD'],
        },
        'admin.uploads.show': {
            uri: 'admin\/uploads\/{upload}',
            methods: ['GET', 'HEAD'],
            parameters: ['upload'],
            bindings: { upload: 'uuid' },
        },
        'admin.uploads.destroy': {
            uri: 'admin\/uploads\/{upload}',
            methods: ['DELETE'],
            parameters: ['upload'],
            bindings: { upload: 'uuid' },
        },
        'admin.content-pages.index': {
            uri: 'admin\/content-pages',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.content-pages.change-status': {
            uri: 'admin\/content-pages\/status\/{content_page}',
            methods: ['PUT'],
            parameters: ['content_page'],
        },
        'admin.content-pages.create': {
            uri: 'admin\/content-pages\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.content-pages.store': {
            uri: 'admin\/content-pages\/store',
            methods: ['POST'],
        },
        'admin.content-pages.show': {
            uri: 'admin\/content-pages\/{content_page}',
            methods: ['GET', 'HEAD'],
            parameters: ['content_page'],
            bindings: { content_page: 'uuid' },
        },
        'admin.content-pages.edit': {
            uri: 'admin\/content-pages\/{content_page}\/edit',
            methods: ['GET', 'HEAD'],
            parameters: ['content_page'],
            bindings: { content_page: 'uuid' },
        },
        'admin.content-pages.update': {
            uri: 'admin\/content-pages\/{content_page}',
            methods: ['PATCH'],
            parameters: ['content_page'],
            bindings: { content_page: 'uuid' },
        },
        'admin.content-pages.destroy': {
            uri: 'admin\/content-pages\/{content_page}',
            methods: ['DELETE'],
            parameters: ['content_page'],
        },
        'admin.faqs.index': {
            uri: 'admin\/faqs',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.faqs.change-status': {
            uri: 'admin\/faqs\/status\/{faq}',
            methods: ['PUT'],
            parameters: ['faq'],
            bindings: { faq: 'uuid' },
        },
        'admin.faqs.create': {
            uri: 'admin\/faqs\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.faqs.store': { uri: 'admin\/faqs\/store', methods: ['POST'] },
        'admin.faqs.show': {
            uri: 'admin\/faqs\/{faq}',
            methods: ['GET', 'HEAD'],
            parameters: ['faq'],
            bindings: { faq: 'uuid' },
        },
        'admin.faqs.edit': {
            uri: 'admin\/faqs\/{faq}\/edit',
            methods: ['GET', 'HEAD'],
            parameters: ['faq'],
            bindings: { faq: 'uuid' },
        },
        'admin.faqs.update': {
            uri: 'admin\/faqs\/{faq}',
            methods: ['PATCH'],
            parameters: ['faq'],
            bindings: { faq: 'uuid' },
        },
        'admin.faqs.destroy': {
            uri: 'admin\/faqs\/{faq}',
            methods: ['DELETE'],
            parameters: ['faq'],
            bindings: { faq: 'uuid' },
        },
        'admin.banners.index': {
            uri: 'admin\/banners',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.banners.change-status': {
            uri: 'admin\/banners\/status\/{banner}',
            methods: ['PUT'],
            parameters: ['banner'],
            bindings: { banner: 'uuid' },
        },
        'admin.banners.create': {
            uri: 'admin\/banners\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.banners.store': {
            uri: 'admin\/banners\/store',
            methods: ['POST'],
        },
        'admin.banners.show': {
            uri: 'admin\/banners\/{banner}',
            methods: ['GET', 'HEAD'],
            parameters: ['banner'],
            bindings: { banner: 'uuid' },
        },
        'admin.banners.edit': {
            uri: 'admin\/banners\/{banner}\/edit',
            methods: ['GET', 'HEAD'],
            parameters: ['banner'],
            bindings: { banner: 'uuid' },
        },
        'admin.banners.update': {
            uri: 'admin\/banners\/{banner}',
            methods: ['POST'],
            parameters: ['banner'],
            bindings: { banner: 'uuid' },
        },
        'admin.banners.destroy': {
            uri: 'admin\/banners\/{banner}',
            methods: ['DELETE'],
            parameters: ['banner'],
            bindings: { banner: 'uuid' },
        },
        'admin.permissions.index': {
            uri: 'admin\/permissions',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.permissions.create': {
            uri: 'admin\/permissions\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.permissions.store': {
            uri: 'admin\/permissions\/store',
            methods: ['POST'],
        },
        'admin.permissions.edit': {
            uri: 'admin\/permissions\/{permission}\/edit',
            methods: ['GET', 'HEAD'],
            parameters: ['permission'],
            bindings: { permission: 'id' },
        },
        'admin.permissions.update': {
            uri: 'admin\/permissions\/{permission}',
            methods: ['PATCH'],
            parameters: ['permission'],
            bindings: { permission: 'id' },
        },
        'admin.permissions.destroy': {
            uri: 'admin\/permissions\/{permission}',
            methods: ['DELETE'],
            parameters: ['permission'],
            bindings: { permission: 'id' },
        },
        'admin.roles.index': {
            uri: 'admin\/roles',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.roles.change-status': {
            uri: 'admin\/roles\/status\/{role}',
            methods: ['PUT'],
            parameters: ['role'],
            bindings: { role: 'uuid' },
        },
        'admin.roles.create': {
            uri: 'admin\/roles\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.roles.store': { uri: 'admin\/roles\/store', methods: ['POST'] },
        'admin.roles.edit': {
            uri: 'admin\/roles\/{role}\/edit',
            methods: ['GET', 'HEAD'],
            parameters: ['role'],
            bindings: { role: 'uuid' },
        },
        'admin.roles.update': {
            uri: 'admin\/roles\/{role}',
            methods: ['PATCH'],
            parameters: ['role'],
            bindings: { role: 'uuid' },
        },
        'admin.roles.destroy': {
            uri: 'admin\/roles\/{role}',
            methods: ['DELETE'],
            parameters: ['role'],
            bindings: { role: 'uuid' },
        },
        'admin.admins.index': {
            uri: 'admin\/admins',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.admins.change-status': {
            uri: 'admin\/admins\/status\/{admin}',
            methods: ['PUT'],
            parameters: ['admin'],
            bindings: { admin: 'uuid' },
        },
        'admin.admins.create': {
            uri: 'admin\/admins\/create',
            methods: ['GET', 'HEAD'],
        },
        'admin.admins.store': {
            uri: 'admin\/admins\/store',
            methods: ['POST'],
        },
        'admin.admins.show': {
            uri: 'admin\/admins\/{admin}',
            methods: ['GET', 'HEAD'],
            parameters: ['admin'],
            bindings: { admin: 'uuid' },
        },
        'admin.admins.edit': {
            uri: 'admin\/admins\/{admin}\/edit',
            methods: ['GET', 'HEAD'],
            parameters: ['admin'],
            bindings: { admin: 'uuid' },
        },
        'admin.admins.update': {
            uri: 'admin\/admins\/{admin}',
            methods: ['PATCH'],
            parameters: ['admin'],
            bindings: { admin: 'uuid' },
        },
        'admin.admins.destroy': {
            uri: 'admin\/admins\/{admin}',
            methods: ['DELETE'],
            parameters: ['admin'],
            bindings: { admin: 'uuid' },
        },
        'admin.setting.smtp': {
            uri: 'admin\/setting\/smtp',
            methods: ['GET', 'HEAD'],
        },
        'admin.setting.smtp.update': {
            uri: 'admin\/setting\/smtp\/update',
            methods: ['PATCH'],
        },
        'admin.setting.seeder': {
            uri: 'admin\/setting\/seeder',
            methods: ['GET', 'POST', 'HEAD'],
        },
        'admin.setting.seeder.execute': {
            uri: 'admin\/setting\/seeder\/execute',
            methods: ['POST'],
        },
        'admin.profile.show': {
            uri: 'admin\/profile',
            methods: ['GET', 'HEAD'],
        },
        'admin.profile.edit': {
            uri: 'admin\/profile\/edit',
            methods: ['GET', 'HEAD'],
        },
        'admin.profile.update': { uri: 'admin\/profile', methods: ['POST'] },
        'admin.profile.destroy': { uri: 'admin\/profile', methods: ['DELETE'] },
        'admin.password.show': {
            uri: 'admin\/password',
            methods: ['GET', 'HEAD'],
        },
        'admin.password.update': { uri: 'admin\/password', methods: ['PUT'] },
        'admin.verification.notice': {
            uri: 'admin\/verify-email',
            methods: ['GET', 'HEAD'],
        },
        'admin.verification.verify': {
            uri: 'admin\/verify-email\/{id}\/{hash}',
            methods: ['GET', 'HEAD'],
            parameters: ['id', 'hash'],
        },
        'admin.verification.send': {
            uri: 'admin\/email\/verification-notification',
            methods: ['POST'],
        },
        'admin.password.confirm': {
            uri: 'admin\/confirm-password',
            methods: ['GET', 'HEAD'],
        },
        'admin.logout': { uri: 'admin\/logout', methods: ['POST'] },
        'storage.local': {
            uri: 'storage\/{path}',
            methods: ['GET', 'HEAD'],
            wheres: { path: '.*' },
            parameters: ['path'],
        },
    },
};
if (typeof window !== 'undefined' && typeof window.Ziggy !== 'undefined') {
    Object.assign(Ziggy.routes, window.Ziggy.routes);
}
export { Ziggy };
