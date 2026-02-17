import { Link } from '@inertiajs/react';
import 'swiper/css';
import 'swiper/css/pagination';
import { Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import UpcomingCard from '../../../Components/Frontend/home/UpcomingCard';

export default function ExamSlider({ user, exams }) {
    return (
        <div className="upcoming-exams-slider cmn-slider-design">
            <Swiper
                pagination={{ clickable: true }}
                modules={[Pagination]}
                className="mySwiper"
                breakpoints={{
                    1536: { slidesPerView: 4, spaceBetween: 24 }, // Large Desktop
                    1280: { slidesPerView: 3, spaceBetween: 24 }, // Small Desktop
                    1024: { slidesPerView: 3, spaceBetween: 20 }, // iPad Pro
                    768: { slidesPerView: 2, spaceBetween: 16 }, // Tablets
                    441: { slidesPerView: 2, spaceBetween: 12 }, // Small screens
                    0: { slidesPerView: 1, spaceBetween: 10 }, // Mobile
                }}
            >
                {exams.map((exam, index) => (
                    <SwiperSlide key={index}>
                        <Link
                            key={index}
                            href={route('exams.details', {
                                type: 'upcoming',
                                exam: exam.id,
                            })}
                            className="block"
                        >
                            <UpcomingCard {...exam} currentPageType={'home'} />
                        </Link>
                    </SwiperSlide>
                ))}
            </Swiper>
            <div className="text-center">
                <Link href={route('exams.index', { type: 'upcoming' })}>
                    <button
                        type="button"
                        className="mx-auto mt-4 flex items-center justify-center whitespace-nowrap rounded-sm bg-blue-400 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-blue-300 sm:px-3 sm:py-2.5 sm:text-lg md:mt-5 md:rounded-xl md:px-5 md:py-3 lg:mt-9 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                    >
                        View All Exams
                    </button>
                </Link>
            </div>
        </div>
    );
}
