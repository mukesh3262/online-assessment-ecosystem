import { Link, usePage } from '@inertiajs/react';
import authimg from '../../../images/authleft.png';
// Logo now comes from site settings instead of hardcoded import

export default function GuestLayout({ children }) {
    const { siteSettings } = usePage().props;

    return (
        <div className="flex min-h-screen flex-wrap items-stretch bg-white pt-0 dark:bg-gray-900 sm:justify-stretch lg:flex-nowrap">
            <div className="flex w-full items-center justify-center bg-FBFAFF lg:w-7/12">
                <div className="p-4 md:p-5">
                    <img
                        src={authimg}
                        alt="authimg"
                        className="m-auto w-full md:max-w-[600px]"
                    />
                </div>
            </div>

            <div className="flex w-full items-center justify-center lg:w-5/12">
                <div className="w-full space-y-5 px-4 py-6 md:space-y-10 md:px-[36px] lg:px-[42px] lg:py-[36px] xl:px-[72px]">
                    <Link href={route('home')}>
                        <img
                            src={siteSettings?.site_logo || '/images/logo.svg'}
                            alt={siteSettings?.company_name || 'Logo'}
                            className="m-auto w-full max-w-[145px] sm:max-w-[193px] h-auto object-contain"
                            style={{ maxHeight: '60px' }}
                        />
                    </Link>
                    {children}
                </div>
            </div>
        </div>
    );
}
