import ExamSlider from '@/Components/Frontend/home/ExamSlider';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import bannerbg from '../../images/bannerbg.png';
import bannerimg from '../../images/bannerimg.png';
import bannerleftpattern from '../../images/bannerleftpattern.png';
import bannerrightpattern from '../../images/bannerrightpattern.png';

export default function Welcome({ auth, exams, siteTitle }) {
    return (
        <>
            <Head title={`Welcome - ${siteTitle || 'XamNow'}`} />
            <div className="main-site">
                <AuthenticatedLayout showCallToAction={true}>
                    <div>
                        <section className="banner">
                            <div className="relative pb-6 pt-8 md:pb-8 md:pt-10 lg:pb-10 lg:pt-16 xl:pb-10 xl:pt-[74px]">
                                <img
                                    src={bannerbg}
                                    alt="banner-bg"
                                    className="z-1 absolute inset-0 h-full w-full object-cover"
                                />
                                <div className="custom-container">
                                    <div className="relative z-[2] flex flex-wrap items-start pt-4 md:pt-5 lg:flex-nowrap lg:gap-[24px] lg:pt-6 xl:pt-[35px] 2xl:pt-[46px]">
                                        <img
                                            src={bannerleftpattern}
                                            alt="bannerleftpattern"
                                            className="z-1 absolute right-[calc(100%_-_90px)] top-0 w-full max-w-[150px] md:right-[calc(100%_-_120px)] md:max-w-[200px] lg:right-[calc(100%_-_145px)] lg:max-w-[260px] xl:right-[calc(100%_-_150px)] xl:max-w-[280px] 2xl:right-[calc(100%_-_210px)] 2xl:max-w-[372px]"
                                        />
                                        <div className="relative z-[2px] w-full lg:w-1/2">
                                            <div className="banner-content">
                                                <h1 className="text-2xl font-bold capitalize text-[#141B34] sm:text-3xl md:text-4xl lg:text-5xl xl:text-[64px] xl:leading-[82px]">
                                                    <span className="text-green-900">
                                                        Transform
                                                    </span>{' '}
                                                    your assessments to{' '}
                                                    <span className="text-green-900">
                                                        achieve More
                                                    </span>
                                                </h1>
                                                <p className="mt-1 text-gray-400 md:mt-2">
                                                    Simplify your exam process
                                                    with our intuitive, secure,
                                                    and student-friendly
                                                    platform. Stay focused on
                                                    your success while we handle
                                                    the rest.
                                                </p>

                                                <Link
                                                    href={
                                                        auth.user
                                                            ? route(
                                                                  'exams.index',
                                                                  {
                                                                      type: 'upcoming',
                                                                  },
                                                              )
                                                            : route('register')
                                                    }
                                                >
                                                    <button
                                                        type="button"
                                                        className="mt-4 flex items-center justify-center whitespace-nowrap rounded-sm bg-blue-400 px-2 py-1.5 text-xs font-semibold text-white hover:bg-blue-300 sm:text-lg md:mt-5 md:rounded-xl md:px-5 md:py-3 lg:mt-9 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                                                    >
                                                        {auth.user
                                                            ? 'View Exams'
                                                            : 'Get Started'}
                                                    </button>
                                                </Link>
                                            </div>
                                        </div>
                                        <div className="w-full lg:w-1/2 lg:pl-4">
                                            <img
                                                src={bannerimg}
                                                alt="banner-img"
                                                className="mx-auto w-11/12 sm:mx-0 sm:w-full"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 md:mt-8 lg:mt-10">
                                <div className="custom-container relative z-[1] bg-white">
                                    <img
                                        src={bannerrightpattern}
                                        alt="bannerrightpattern"
                                        className="z-1 absolute bottom-[calc(100%_-_0px)] left-[calc(100%_-_150px)] w-full max-w-[150px] md:left-[calc(100%_-_200px)] md:max-w-[240px] lg:left-[calc(100%_-_250px)] lg:max-w-[280px] xl:bottom-[calc(100%_-_0px)] xl:left-[calc(100%_-_250px)] xl:max-w-[300px] 2xl:bottom-[calc(100%_-_40px)] 2xl:left-[calc(100%_-_250px)] 2xl:max-w-[370px]"
                                    />
                                    <div className="relative z-[2] rounded-md bg-white px-6 py-4 shadow-custom1 md:rounded-lg md:px-10 md:py-5 lg:rounded-xl lg:px-16 lg:py-6 xl:rounded-2xl xl:px-[90] xl:py-10 2xl:px-[120px]">
                                        <div className="flex flex-wrap items-center justify-start gap-x-5 gap-y-3 sm:justify-center md:gap-x-10 lg:justify-between lg:gap-x-10 xl:gap-x-14 2xl:gap-x-28">
                                            <div className="flex w-full items-center sm:w-auto">
                                                <span className="icon-security-check custom-icon text-2xl text-purple-700 md:text-2xl lg:text-3xl xl:text-[40px] 2xl:text-[40px]"></span>
                                                <p className="ps-2 text-[15px] font-semibold text-gray-500 sm:ps-3 sm:text-base md:text-[17px] lg:text-lg">
                                                    Secure & Reliable
                                                </p>
                                            </div>
                                            <div className="flex w-full items-center sm:w-auto">
                                                <span className="icon-clock-05 custom-icon text-2xl text-yellow-500 md:text-2xl lg:text-3xl xl:text-[40px] 2xl:text-[40px]"></span>
                                                <p className="ps-2 text-[15px] font-semibold text-gray-500 sm:ps-3 sm:text-base md:text-[17px] lg:text-lg">
                                                    Real-Time Tracking
                                                </p>
                                            </div>
                                            <div className="flex w-full items-center sm:w-auto">
                                                <span className="icon-laptop-phone-sync custom-icon text-2xl text-green-300 md:text-2xl lg:text-3xl xl:text-[40px] 2xl:text-[40px]"></span>
                                                <p className="ps-2 text-[15px] font-semibold text-gray-500 sm:ps-3 sm:text-base md:text-[17px] lg:text-lg">
                                                    Accessible Anywhere
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                        <section className="how-works">
                            <div className="custom-container">
                                <div className="relative z-[2] mt-8 flex flex-wrap-reverse items-center gap-[20px] pb-8 md:mt-10 md:pb-16 lg:mt-10 lg:flex-nowrap lg:gap-[24px] lg:pb-10 xl:mt-[80px] xl:pb-[80px] 2xl:mt-[120px]">
                                    <div className="w-full lg:w-1/2">
                                        <div className="px-3 py-5 md:px-4 md:py-4 lg:py-10">
                                            <div className="relative">
                                                <div className="circle-shape z-1 absolute inset-0 my-auto ms-auto h-[280px] w-[280px] rounded-full bg-purple-100 sm:h-[310px] sm:w-[310px] md:h-[400px] md:w-[400px] lg:h-[320px] lg:w-[320px] xl:h-[365px] xl:w-[365px]"></div>
                                                <div className="relative z-[2] space-y-4 md:space-y-5 lg:space-y-6 xl:space-y-8">
                                                    <div className="flex w-[calc(100%_-_45px)] items-center gap-2 rounded-lg bg-white px-4 py-3 shadow-custom2 even:ms-[40px] sm:w-[calc(100%_-_133px)] even:sm:ms-[80px] md:gap-3 xl:rounded-xl">
                                                        <span className="flex h-[30px] min-w-[30px] items-center justify-center rounded-[100px] bg-purple-600 text-base font-bold text-white md:h-[40px] md:min-w-[40px] md:text-lg lg:h-[48px] lg:min-w-[48px] lg:text-xl xl:text-2xl">
                                                            1
                                                        </span>
                                                        <div>
                                                            <h6 className="mb-0.5 text-[15px] font-semibold text-gray-500 sm:mb-1 sm:text-base md:text-lg xl:text-xl">
                                                                Create Your
                                                                Account
                                                            </h6>
                                                            <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                                Create your
                                                                account in
                                                                minutes an begin
                                                                your journey to
                                                                exam success.
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex w-[calc(100%_-_45px)] items-center gap-2 rounded-lg bg-white px-4 py-3 shadow-custom2 even:ms-[40px] sm:w-[calc(100%_-_133px)] even:sm:ms-[80px] md:gap-3 xl:rounded-xl">
                                                        <span className="flex h-[30px] min-w-[30px] items-center justify-center rounded-[100px] bg-yellow-500 text-base font-bold text-white md:h-[40px] md:min-w-[40px] md:text-lg lg:h-[48px] lg:min-w-[48px] lg:text-xl xl:text-2xl">
                                                            2
                                                        </span>
                                                        <div>
                                                            <h6 className="mb-0.5 text-[15px] font-semibold text-gray-500 sm:mb-1 sm:text-base md:text-lg xl:text-xl">
                                                                Explore
                                                                Assessment
                                                            </h6>
                                                            <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                                Choose from a
                                                                wide range of
                                                                assessments and
                                                                practice tests.
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex w-[calc(100%_-_45px)] items-center gap-2 rounded-lg bg-white px-4 py-3 shadow-custom2 even:ms-[40px] sm:w-[calc(100%_-_133px)] even:sm:ms-[80px] md:gap-3 xl:rounded-xl">
                                                        <span className="flex h-[30px] min-w-[30px] items-center justify-center rounded-[100px] bg-green-300 text-base font-bold text-white md:h-[40px] md:min-w-[40px] md:text-lg lg:h-[48px] lg:min-w-[48px] lg:text-xl xl:text-2xl">
                                                            3
                                                        </span>
                                                        <div>
                                                            <h6 className="mb-0.5 text-[15px] font-semibold text-gray-500 sm:mb-1 sm:text-base md:text-lg xl:text-xl">
                                                                Analyze Your
                                                                Results
                                                            </h6>
                                                            <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                                Track your
                                                                progress and
                                                                identify areas
                                                                for improvement.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="w-full lg:w-1/2">
                                        <div className="cmn-heading">
                                            <span className="mb-1 block text-base font-semibold text-green-900 sm:mb-3">
                                                How It Works
                                            </span>
                                            <h2 className="mb-1.5 text-lg font-bold sm:mb-4 sm:text-2xl md:mb-5 md:text-3xl lg:text-4xl lg:leading-[42px] xl:mb-6">
                                                3 Simple Steps To Unlock Your
                                                Potential
                                            </h2>
                                            <p className="mb-5 text-[15px] font-normal leading-[26px] text-gray-400 sm:text-base md:mb-7 lg:mb-8 xl:mb-10">
                                                Experience efficient and
                                                effective assessments with our
                                                platform. We've combined an
                                                intuitive interface and a
                                                comprehensive question bank to
                                                empower your learning. Focus on
                                                your goals, we'll handle the
                                                rest.
                                            </p>
                                            <Link
                                                href={
                                                    auth.user
                                                        ? route('exams.index', {
                                                              type: 'upcoming',
                                                          })
                                                        : route('login')
                                                }
                                            >
                                                <button
                                                    type="button"
                                                    className="mt-4 flex items-center justify-center whitespace-nowrap rounded-sm bg-blue-400 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-blue-300 sm:px-3 sm:py-2.5 sm:text-lg md:mt-5 md:rounded-xl md:px-5 md:py-3 lg:mt-9 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                                                >
                                                    Explore Now
                                                </button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {exams.data.length > 0 && (
                            <section className="bg-FBFAFF py-7 sm:py-10">
                                <div className="custom-container">
                                    <div className="cmn-heading text-center">
                                        <span className="mb-1 block text-base font-semibold text-green-900 sm:mb-3">
                                            Upcoming Exams
                                        </span>
                                        <h2 className="mb-1.5 text-lg font-bold sm:mb-4 sm:text-2xl md:mb-5 md:text-3xl lg:text-4xl lg:leading-[42px] xl:mb-8 2xl:mb-10 mobile:mb-5">
                                            Stay Ahead with Scheduled Exams
                                        </h2>
                                    </div>
                                    <div>
                                        <ExamSlider
                                            user={auth.user}
                                            exams={exams.data}
                                        />
                                    </div>
                                </div>
                            </section>
                        )}

                        <section className="whychoose-us py-10 md:py-14 lg:py-16 xl:py-20">
                            <div className="custom-container">
                                <div className="cmn-heading text-center">
                                    <span className="mb-1 block text-base font-semibold text-green-900 sm:mb-3">
                                        Why Choose Us?
                                    </span>
                                    <h2 className="mb-1.5 text-lg font-bold sm:mb-4 sm:text-2xl md:mb-5 md:text-3xl lg:text-4xl lg:leading-[42px] xl:mb-8 2xl:mb-10 mobile:mb-5">
                                        Why Students and Institutions Trust Us
                                    </h2>
                                </div>
                                <div className="grid grid-cols-2 gap-5 sm:grid-cols-2 sm:gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-4 mobile:grid-cols-1">
                                    <div className="whychoose-card group rounded-sm border-gray-50 bg-white p-4 text-center shadow-custom3 transition-all duration-300 hover:cursor-pointer hover:bg-blue-400 sm:rounded-md sm:p-5 md:rounded-lg lg:rounded-xl lg:p-6">
                                        <span className="icon-security-check custom-icon mb-2 block text-2xl text-blue-400 group-hover:text-green-500 sm:text-2xl md:text-4xl lg:mb-4 lg:text-4xl xl:text-[56px] xl:leading-[56px] mobile:text-3xl"></span>
                                        <h6 className="mb-2 text-lg font-semibold text-gray-500 group-hover:text-white sm:text-lg lg:text-xl mobile:text-base">
                                            Secure & Fair <br />
                                            Exams
                                        </h6>
                                        <p className="text-[15px] font-normal text-gray-400 group-hover:text-gray-25 sm:text-base sm:leading-[26px]">
                                            Advanced proctoring & security to
                                            ensure integrity
                                        </p>
                                    </div>
                                    <div className="whychoose-card group rounded-sm border-gray-50 bg-white p-4 text-center shadow-custom3 transition-all duration-300 hover:cursor-pointer hover:bg-blue-400 sm:rounded-md sm:p-5 md:rounded-lg lg:rounded-xl lg:p-6">
                                        <span className="icon-task-daily-01 custom-icon mb-2 block text-2xl text-blue-400 group-hover:text-green-500 sm:text-2xl md:text-4xl lg:mb-4 lg:text-4xl xl:text-[56px] xl:leading-[56px] mobile:text-3xl"></span>
                                        <h6 className="mb-2 text-lg font-semibold text-gray-500 group-hover:text-white sm:text-lg lg:text-xl mobile:text-base">
                                            Engaging <br />
                                            Assessments
                                        </h6>
                                        <p className="text-[15px] font-normal text-gray-400 group-hover:text-gray-25 sm:text-base sm:leading-[26px]">
                                            Advanced proctoring & security to
                                            ensure integrity
                                        </p>
                                    </div>
                                    <div className="whychoose-card group rounded-sm border-gray-50 bg-white p-4 text-center shadow-custom3 transition-all duration-300 hover:cursor-pointer hover:bg-blue-400 sm:rounded-md sm:p-5 md:rounded-lg lg:rounded-xl lg:p-6">
                                        <span className="icon-analytics-up custom-icon mb-2 block text-2xl text-blue-400 group-hover:text-green-500 sm:text-2xl md:text-4xl lg:mb-4 lg:text-4xl xl:text-[56px] xl:leading-[56px] mobile:text-3xl"></span>
                                        <h6 className="mb-2 text-lg font-semibold text-gray-500 group-hover:text-white sm:text-lg lg:text-xl mobile:text-base">
                                            Progress at Your <br />
                                            Fingertips
                                        </h6>
                                        <p className="text-[15px] font-normal text-gray-400 group-hover:text-gray-25 sm:text-base sm:leading-[26px]">
                                            Advanced proctoring & security to
                                            ensure integrity
                                        </p>
                                    </div>
                                    <div className="whychoose-card group rounded-sm border-gray-50 bg-white p-4 text-center shadow-custom3 transition-all duration-300 hover:cursor-pointer hover:bg-blue-400 sm:rounded-md sm:p-5 md:rounded-lg lg:rounded-xl lg:p-6">
                                        <span className="icon-computer-video-call custom-icon mb-2 block text-2xl text-blue-400 group-hover:text-green-500 sm:text-2xl md:text-4xl lg:mb-4 lg:text-4xl xl:text-[56px] xl:leading-[56px] mobile:text-3xl"></span>
                                        <h6 className="mb-2 text-lg font-semibold text-gray-500 group-hover:text-white sm:text-lg lg:text-xl mobile:text-base">
                                            User-Friendly <br />
                                            Experience
                                        </h6>
                                        <p className="text-[15px] font-normal text-gray-400 group-hover:text-gray-25 sm:text-base sm:leading-[26px]">
                                            Simple, intuitive platform for
                                            smooth navigation.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </AuthenticatedLayout>
            </div>
        </>
    );
}
