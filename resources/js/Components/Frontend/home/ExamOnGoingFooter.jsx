export default function ExamOnGoingFooter() {
    return (
        <div className="inner-footer bg-gray-500 !pt-0">
            <div className="custom-container">
                <div className="copyright-footer flex flex-wrap items-center gap-x-[10px] gap-y-[15px] border-t-[2px] border-white/10 py-4 sm:py-4 md:py-5 lg:flex-nowrap lg:justify-between lg:gap-y-[0px] lg:py-6">
                    <div className="w-full text-center text-sm font-normal text-gray-100 lg:w-auto lg:text-left">
                        © 2025 Online Assessment Platform. All Rights Reserved
                    </div>
                    <div className="flex w-full items-center justify-center gap-[8px] lg:w-auto lg:justify-end lg:gap-[16px]">
                        <a
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 sm:h-8 sm:w-8"
                            href=""
                        >
                            <span className="icon-facebook custom-icon text-sm text-white mobile:text-xs"></span>
                        </a>
                        <a
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 sm:h-8 sm:w-8"
                            href=""
                        >
                            <span className="icon-linkedIn custom-icon text-sm text-white mobile:text-xs"></span>
                        </a>
                        <a
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 sm:h-8 sm:w-8"
                            href=""
                        >
                            <span className="icon-x custom-icon text-sm text-white mobile:text-xs"></span>
                        </a>
                        <a
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 sm:h-8 sm:w-8"
                            href=""
                        >
                            <span className="icon-instagram custom-icon text-sm text-white mobile:text-xs"></span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
