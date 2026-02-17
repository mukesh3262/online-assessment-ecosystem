import { Link } from '@inertiajs/react';
import whyusbg from '../../../../images/whyusbg.jpg';
export default function CallToAction({ user }) {
    return (
        <section className="call-to-action mb-[-40px] sm:mb-[-40px] md:mb-[-60px] lg:mb-[-80px]">
            <div className="custom-container">
                <div className="relative overflow-hidden rounded-2xl shadow-custom4 sm:rounded-3xl md:rounded-[26px] xl:rounded-[30px] 2xl:rounded-[32px]">
                    <img
                        src={whyusbg}
                        alt="whyusbg"
                        className="z-1 absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="relative z-[2] px-3.5 py-5 text-center sm:px-5 sm:py-7 md:py-8 lg:py-10">
                        <h3 className="mb-2 text-xl font-bold text-white sm:mb-3 sm:text-2xl md:text-3xl lg:text-4xl">
                            Ready To Ace Your Exams?
                        </h3>
                        <p className="text-base font-normal text-gray-50">
                            Join thousands of students who are improving their
                            scores and achieving their academic goals with our
                            platform.
                        </p>
                        <Link
                            href={
                                user
                                    ? route('exams.index', { type: 'upcoming' })
                                    : route('register')
                            }
                        >
                            <button
                                type="button"
                                className="mx-auto mt-4 flex items-center justify-center whitespace-nowrap rounded-sm bg-white px-3.5 py-2.5 text-xs font-semibold text-blue-400 hover:bg-green-300 sm:px-3 sm:py-2.5 sm:text-lg md:mt-5 md:rounded-xl md:px-5 md:py-3 lg:mt-9 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                            >
                                {user ? 'Take a Mock Test' : 'Get Started'}
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
