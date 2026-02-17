import Dropdown from '@/Components/Frontend/Dropdowns/Dropdown';
import DefaultFooter from '@/Components/Frontend/home/DefaultFooter';
import ExamOnGoingFooter from '@/Components/Frontend/home/ExamOnGoingFooter';
import HeaderNotification from '@/Components/Frontend/home/HeaderNotification';
import HeaderSearch from '@/Components/Frontend/home/HeaderSearch';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
// Logo now comes from site settings instead of hardcoded import
import noimage from '../../../images/user-profile.png';
import CallToAction from '../../Components/Frontend/home/CallToAction';

export default function AuthenticatedLayout({
    auth,
    header,
    children,
    showCallToAction = false,
    showExamOnGoingFooter = false,
}) {
    const { auth: pageAuth, siteSettings } = usePage().props;
    const user = pageAuth.user;
    const profilePhoto = user?.profile_photo
        ? user?.profile_photo_url
        : noimage;
    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    return (
        <div className="min-h-screen bg-white">
            <header className="front-header sticky top-0 z-[999] border-b border-gray-50 bg-white">
                <div className="custom-container">
                    <div className="md:gap:2 relative flex items-center justify-between gap-1 py-2.5 sm:gap-2 lg:py-4 xl:min-h-[77px] xl:gap-3">
                        <div className="logo w-full min-w-[120px] max-w-[150px] cursor-pointer lg:max-w-[177px]">
                            <Link href={route('home')}>
                                <img 
                                    src={siteSettings?.site_logo || '/images/logo.svg'} 
                                    className="w-full h-auto max-h-[50px] object-contain" 
                                    alt={siteSettings?.company_name || 'Logo'} 
                                    style={{ maxWidth: '177px' }}
                                />
                            </Link>
                        </div>
                        <div className="headermenu w-full lg:flex lg:w-6/12 lg:justify-center xl:w-6/12">
                            <div
                                className={
                                    (showingNavigationDropdown
                                        ? 'block'
                                        : 'hidden') + ' xl:block'
                                }
                            >
                                <ul className="absolute inset-x-0 top-full mt-1 flex w-full flex-col items-center rounded-lg bg-white shadow-custom2 xl:static xl:mt-0 xl:flex-row xl:space-x-1 xl:divide-y-0 xl:rounded-none xl:bg-transparent xl:shadow-none">
                                    <li className="flex w-full border-b border-gray-100 px-2.5 py-2.5 text-center last:border-b-0 xl:w-auto xl:border-none xl:px-0 xl:py-0">
                                        <Link
                                            href={route('home')}
                                            className={
                                                route().current('home')
                                                    ? 'px-1.5 text-sm font-semibold text-blue-400'
                                                    : 'font-regular px-1.5 text-sm text-gray-400 hover:text-blue-400 lg:px-1.5 xl:px-1.5 2xl:px-2'
                                            }
                                        >
                                            Home
                                        </Link>
                                    </li>
                                    <li className="flex w-full border-b border-gray-100 px-2.5 py-2.5 text-center last:border-b-0 xl:w-auto xl:border-none xl:px-0 xl:py-0">
                                        <Link
                                            href={route('exams.index', {
                                                type: 'upcoming',
                                            })}
                                            className={
                                                route().current('exams.index', {
                                                    type: 'upcoming',
                                                }) ||
                                                route().current(
                                                    'exams.details',
                                                    { type: 'upcoming' },
                                                )
                                                    ? 'px-1.5 text-sm font-semibold text-blue-400'
                                                    : 'font-regular px-1.5 text-sm text-gray-400 hover:text-blue-400 lg:px-1.5 xl:px-1.5 2xl:px-2'
                                            }
                                        >
                                            Upcoming Exams
                                        </Link>
                                    </li>
                                    <li className="flex w-full border-b border-gray-100 px-2.5 py-2.5 text-center last:border-b-0 xl:w-auto xl:border-none xl:px-0 xl:py-0">
                                        <Link
                                            href={route('exams.index', {
                                                type: 'ongoing',
                                            })}
                                            className={
                                                route().current('exams.index', {
                                                    type: 'ongoing',
                                                }) ||
                                                route().current(
                                                    'exams.details',
                                                    { type: 'ongoing' },
                                                ) ||
                                                route().current(
                                                    'exams.attempt',
                                                    { type: 'ongoing' },
                                                ) ||
                                                route().current(
                                                    'exams.submitted',
                                                    { type: 'ongoing' },
                                                )
                                                    ? 'px-1.5 text-sm font-semibold text-blue-400'
                                                    : 'font-regular px-1.5 text-sm text-gray-400 hover:text-blue-400 lg:px-1.5 xl:px-1.5 2xl:px-2'
                                            }
                                        >
                                            Ongoing Exams
                                        </Link>
                                    </li>
                                    <li className="flex w-full border-b border-gray-100 px-2.5 py-2.5 text-center last:border-b-0 xl:w-auto xl:border-none xl:px-0 xl:py-0">
                                        <Link
                                            href={route('exams.index', {
                                                type: 'past',
                                            })}
                                            className={
                                                route().current('exams.index', {
                                                    type: 'past',
                                                }) ||
                                                route().current(
                                                    'exams.details',
                                                    { type: 'past' },
                                                )
                                                    ? 'px-1.5 text-sm font-semibold text-blue-400'
                                                    : 'font-regular px-1.5 text-sm text-gray-400 hover:text-blue-400 lg:px-1.5 xl:px-1.5 2xl:px-2'
                                            }
                                        >
                                            Past Exams
                                        </Link>
                                    </li>
                                    <li className="flex w-full border-b border-gray-100 px-2.5 py-2.5 text-center last:border-b-0 xl:w-auto xl:border-none xl:px-0 xl:py-0">
                                        <Link
                                            href={route('result-and-rank')}
                                            className={
                                                route().current(
                                                    'result-and-rank',
                                                ) ||
                                                route().current(
                                                    'result-details',
                                                )
                                                    ? 'px-1.5 text-sm font-semibold text-blue-400'
                                                    : 'font-regular px-1.5 text-sm text-gray-400 hover:text-blue-400 lg:px-1.5 xl:px-1.5 2xl:px-2'
                                            }
                                        >
                                            Results and Ranks
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        {user ? (
                            <div className="right-menu after-login flex gap-[10px] sm:gap-[10px] md:gap-[10px]">
                                <div className="flex items-center gap-[15px] sm:gap-[10px] md:gap-[10px] lg:gap-[10px] xl:gap-[10px] 2xl:gap-[20px]">
                                    <HeaderSearch />

                                    <HeaderNotification />

                                    <Dropdown>
                                        <Dropdown.Trigger>
                                            <div className="flex cursor-pointer items-center gap-2">
                                                <img
                                                    src={profilePhoto}
                                                    alt=""
                                                    className="h-10 min-h-10 w-10 min-w-10 rounded-full"
                                                />
                                                <span className="icon-arrow-down-01 custom-icon text-base text-gray-300 sm:text-xl"></span>
                                            </div>
                                        </Dropdown.Trigger>

                                        <Dropdown.Content
                                            dropdownMain="rounded-lg sm:rounded-xl sm:min-w-[240px] bg-white shadow-custom5 border border-gray-50 overflow-hidden mt-4 sm:mt-5 md:mt-6"
                                            contentClasses="!ring-0 bg-white"
                                        >
                                            <div className="border-b border-gray-50 px-3 py-3 sm:px-4 sm:py-4">
                                                <div>
                                                    <p className="text-base font-semibold text-gray-500 md:text-lg">
                                                        {user.full_name}
                                                    </p>
                                                    <span className="font-regular break-words text-xs text-gray-300 sm:text-sm">
                                                        {user.email}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="h-full max-h-[250px] space-y-[2px] overflow-y-auto p-1">
                                                <Link
                                                    href={route('profile.edit')}
                                                    className="block px-4 py-1.5 text-xs font-normal text-gray-500 hover:cursor-pointer sm:py-2.5 sm:text-sm"
                                                >
                                                    <div className="flex items-center gap-[6px] sm:gap-[8px]">
                                                        <span className="icon-user custom-icon text-lg text-gray-500 sm:text-xl"></span>
                                                        <p className="text-sm font-normal text-gray-500">
                                                            My Account
                                                        </p>
                                                    </div>
                                                </Link>
                                                <Link
                                                    href={route('logout')}
                                                    method="post"
                                                    as="button"
                                                    className="block px-4 py-1.5 text-xs font-normal text-gray-500 hover:cursor-pointer sm:py-2.5 sm:text-sm"
                                                >
                                                    <div className="flex items-center gap-[6px] sm:gap-[8px]">
                                                        <span className="icon-logout-01 custom-icon text-lg text-gray-500 sm:text-xl"></span>
                                                        <p className="text-sm font-normal text-gray-500">
                                                            Logout
                                                        </p>
                                                    </div>
                                                </Link>
                                            </div>

                                            {/* <Dropdown.Link
                                                href={route('profile.edit')}
                                            >
                                                Profile
                                            </Dropdown.Link>
                                            <Dropdown.Link
                                                href={route('logout')}
                                                method="post"
                                                as="button"
                                            >
                                                Log Out
                                            </Dropdown.Link> */}
                                        </Dropdown.Content>
                                    </Dropdown>
                                </div>
                                <div className="flex items-center xl:hidden">
                                    <button
                                        onClick={() =>
                                            setShowingNavigationDropdown(
                                                (previousState) =>
                                                    !previousState,
                                            )
                                        }
                                        className="inline-flex items-center justify-center rounded-md px-0.5 py-0.5 text-gray-400 transition duration-150 ease-in-out hover:bg-gray-100 hover:text-gray-500 focus:bg-gray-100 focus:text-gray-500 focus:outline-none dark:text-gray-500 dark:hover:bg-gray-900 dark:hover:text-gray-400 dark:focus:bg-gray-900 dark:focus:text-gray-400 sm:px-2 sm:py-2"
                                    >
                                        <svg
                                            className="h-[18px] w-[18px] sm:h-6 sm:w-6"
                                            stroke="currentColor"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                className={
                                                    !showingNavigationDropdown
                                                        ? 'inline-flex'
                                                        : 'hidden'
                                                }
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M4 6h16M4 12h16M4 18h16"
                                            />
                                            <path
                                                className={
                                                    showingNavigationDropdown
                                                        ? 'inline-flex'
                                                        : 'hidden'
                                                }
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M6 18L18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="right-menu before-login flex gap-[4px] sm:gap-[7px] md:gap-[10px]">
                                <div className="flex items-center gap-[7px] sm:gap-[10px] md:gap-[10px] lg:gap-[10px] xl:gap-[10px] 2xl:gap-[20px]">
                                    <HeaderSearch />

                                    <Link
                                        href={route('login')}
                                        className="flex items-center justify-center whitespace-nowrap rounded-sm bg-transparent px-2 py-1.5 text-xs font-semibold text-blue-400 hover:bg-blue-100 sm:text-sm md:rounded-lg md:px-2.5 md:py-2 xl:px-[14px]"
                                    >
                                        Sign in
                                    </Link>
                                    <Link href={route('register')}>
                                        <button
                                            type="button"
                                            className="flex items-center justify-center whitespace-nowrap rounded-sm bg-blue-400 px-2 py-1.5 text-xs font-semibold text-white hover:bg-blue-300 sm:text-sm md:rounded-lg md:px-2.5 md:py-2 xl:px-[14px]"
                                        >
                                            Get Started
                                        </button>
                                    </Link>
                                </div>
                                <div className="flex items-center xl:hidden">
                                    <button
                                        onClick={() =>
                                            setShowingNavigationDropdown(
                                                (previousState) =>
                                                    !previousState,
                                            )
                                        }
                                        className="inline-flex items-center justify-center rounded-md px-0.5 py-0.5 text-gray-400 transition duration-150 ease-in-out hover:bg-gray-100 hover:text-gray-500 focus:bg-gray-100 focus:text-gray-500 focus:outline-none dark:text-gray-500 dark:hover:bg-gray-900 dark:hover:text-gray-400 dark:focus:bg-gray-900 dark:focus:text-gray-400 sm:px-2 sm:py-2"
                                    >
                                        <svg
                                            className="h-[18px] w-[18px] sm:h-6 sm:w-6"
                                            stroke="currentColor"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                className={
                                                    !showingNavigationDropdown
                                                        ? 'inline-flex'
                                                        : 'hidden'
                                                }
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M4 6h16M4 12h16M4 18h16"
                                            />
                                            <path
                                                className={
                                                    showingNavigationDropdown
                                                        ? 'inline-flex'
                                                        : 'hidden'
                                                }
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M6 18L18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="min-h-[calc(100vh_-_160px)]">{children}</main>

            <footer className="callaction-footer">
                {showCallToAction && <CallToAction user={user} />}
                {showExamOnGoingFooter ? (
                    <ExamOnGoingFooter />
                ) : (
                    <DefaultFooter />
                )}
            </footer>
        </div>
    );
}
