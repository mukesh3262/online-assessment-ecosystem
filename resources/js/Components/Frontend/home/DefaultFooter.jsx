import { Link, usePage } from '@inertiajs/react';
// Footer logo now comes from site settings instead of hardcoded import

export default function DefaultFooter() {
    const { siteSettings } = usePage().props;

    return (
        <div className="inner-footer bg-gray-500">
            <div className="custom-container">
                <div className="flex flex-wrap pb-[30px] sm:pb-[45px] lg:flex-nowrap lg:pb-[60px] xl:pb-[80px]">
                    <div className="w-full lg:w-4/12">
                        <div className="lg:pe-6 xl:pe-7 flex flex-col">
                            <div className="mb-4 sm:mb-5 md:mb-6">
                                <img
                                    src={siteSettings?.footer_logo || '/images/footerlogo.svg'}
                                    alt={siteSettings?.company_name || 'Footer Logo'}
                                    className="block max-w-[140px] sm:max-w-[177px] h-auto object-contain"
                                    style={{ maxHeight: '50px' }}
                                />
                            </div>
                            <p className="text-[15px] font-normal text-white sm:text-base lg:pr-10">
                                {siteSettings?.site_description ||
                                    'Dedicated to student success, offering access to over 5K+ assessments and practice tests. Helping students prepare for exams and track their progress.'}
                            </p>
                        </div>
                    </div>
                    <div className="mt-5 w-full sm:mt-6 lg:mt-0 lg:w-8/12">
                        <div className="sm:grid-col-2 grid grid-cols-1 gap-x-[20px] gap-y-[20px] md:grid-cols-2 md:gap-x-[24px] md:gap-y-[24px] lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3 mobile:gap-y-6">
                            <div className="">
                                <div className="mb-5 sm:mb-6 mobile:mb-2.5">
                                    <h6 className="relative pb-2 text-base font-semibold text-white after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-10 after:bg-green-500 after:content-[''] sm:text-lg">
                                        Quick Links
                                    </h6>
                                </div>
                                <div className="space-y-2 sm:space-y-3 mobile:space-y-1">
                                    <Link
                                        href={route('home')}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        Home
                                    </Link>
                                    <Link
                                        href={route('exams.index', {
                                            type: 'upcoming',
                                        })}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        Upcoming Exams
                                    </Link>
                                    <Link
                                        href={route('exams.index', {
                                            type: 'ongoing',
                                        })}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        Ongoing Exams
                                    </Link>
                                    <Link
                                        href={route('exams.index', {
                                            type: 'past',
                                        })}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        Past Exams
                                    </Link>
                                    <Link
                                        href={route('result-and-rank')}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        Results and Ranks
                                    </Link>
                                </div>
                            </div>
                            <div className="">
                                <div className="mb-5 sm:mb-6 mobile:mb-2.5">
                                    <h6 className="relative pb-2 text-base font-semibold text-white after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-10 after:bg-green-500 after:content-[''] sm:text-lg">
                                        Quick Links
                                    </h6>
                                </div>
                                <div className="space-y-2 sm:space-y-3 mobile:space-y-1">
                                    <Link
                                        href={route('faqs')}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        FAQs
                                    </Link>
                                    <Link
                                        href={route('privacy-policy')}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        Privacy Policy
                                    </Link>
                                    <Link
                                        href={route('terms-and-conditions')}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        Terms & Conditions
                                    </Link>
                                    <Link
                                        href={route('contact-us.index')}
                                        className="block text-[15px] font-normal text-gray-100 sm:text-base"
                                    >
                                        Contact Us
                                    </Link>
                                </div>
                            </div>
                            <div>
                                <div className="mb-5 sm:mb-6 mobile:mb-2.5">
                                    <h6 className="relative pb-2 text-base font-semibold text-white after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-10 after:bg-green-500 after:content-[''] sm:text-lg">
                                        Contact
                                    </h6>
                                </div>
                                <div className="space-y-2 sm:space-y-3 mobile:space-y-1">
                                    <div className="flex items-center gap-[8px]">
                                        <span className="icon-mail-01 custom-icon text-xl text-gray-100 md:text-2xl mobile:text-[16px]"></span>
                                        <a
                                            href={`mailto:${siteSettings?.contact_email || 'contact@xamnow.com'}`}
                                            className="text-base font-normal text-gray-100 mobile:text-[15px]"
                                        >
                                            {siteSettings?.contact_email ||
                                                'contact@xamnow.com'}
                                        </a>
                                    </div>
                                    <div className="flex items-center gap-[8px]">
                                        <span className="icon-call-02 custom-icon text-xl text-gray-100 md:text-2xl mobile:text-[16px]"></span>
                                        <a
                                            href={`tel:${siteSettings?.contact_phone?.replace(/[^\d+]/g, '') || '+1234567890'}`}
                                            className="text-base font-normal text-gray-100 mobile:text-[15px]"
                                        >
                                            {siteSettings?.contact_phone ||
                                                '+1-234-567-890'}
                                        </a>
                                    </div>
                                    <div className="flex items-center gap-[8px]">
                                        <span className="icon-location-01 custom-icon text-xl text-gray-100 md:text-2xl mobile:text-[16px]"></span>
                                        <a
                                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteSettings?.contact_address || '123 Main Street, City, Country')}`}
                                            className="text-base font-normal text-gray-100 mobile:text-[15px]"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {siteSettings?.contact_address ||
                                                '123 Main Street, City, Country'}
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="copyright-footer flex flex-wrap items-center gap-x-[10px] gap-y-[15px] border-t-[2px] border-white/10 py-4 sm:py-4 md:py-5 lg:flex-nowrap lg:justify-between lg:gap-y-[0px] lg:py-6">
                    <div className="w-full text-center text-sm font-normal text-gray-100 lg:w-auto lg:text-left">
                        {siteSettings?.copyright_text ||
                            '© 2025 Online Assessment Platform. All Rights Reserved'}
                    </div>
                    <div className="flex w-full items-center justify-center gap-[8px] lg:w-auto lg:justify-end lg:gap-[16px]">
                        {siteSettings?.facebook_url &&
                            siteSettings.facebook_url !== '#' && (
                                <a
                                    href={siteSettings.facebook_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 sm:h-8 sm:w-8"
                                >
                                    <span className="icon-facebook custom-icon text-sm text-white mobile:text-xs"></span>
                                </a>
                            )}
                        {siteSettings?.linkedin_url &&
                            siteSettings.linkedin_url !== '#' && (
                                <a
                                    href={siteSettings.linkedin_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 sm:h-8 sm:w-8"
                                >
                                    <span className="icon-linkedIn custom-icon text-sm text-white mobile:text-xs"></span>
                                </a>
                            )}
                        {siteSettings?.twitter_url &&
                            siteSettings.twitter_url !== '#' && (
                                <a
                                    href={siteSettings.twitter_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 sm:h-8 sm:w-8"
                                >
                                    <span className="icon-x custom-icon text-sm text-white mobile:text-xs"></span>
                                </a>
                            )}
                        {siteSettings?.instagram_url &&
                            siteSettings.instagram_url !== '#' && (
                                <a
                                    href={siteSettings.instagram_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 sm:h-8 sm:w-8"
                                >
                                    <span className="icon-instagram custom-icon text-sm text-white mobile:text-xs"></span>
                                </a>
                            )}
                    </div>
                </div>
            </div>
        </div>
    );
}
