import { errorAlert, successAlert } from '@/helpers/sweet-alert';
import { useEffect } from 'react';
import authimg from '../../../images/authleft.png';

export default function GuestLayout({ success, error, uuid, children }) {
    useEffect(() => {
        if (success) {
            successAlert(success);
        }
        if (error) {
            errorAlert(error);
        }
    }, [success, error, uuid]);

    return (
        <>
            <div className="flex min-h-screen dark:text-gray-200">
                <div className="hidden min-h-screen w-1/2 flex-col items-center justify-center bg-gradient-to-t from-[#ff1361bf] to-[#44107A] p-4 text-white dark:text-black lg:flex">
                    <div className="mx-auto mb-5 w-full">
                        <img
                            src={authimg}
                            alt="authimg"
                            className="mx-auto lg:max-w-[370px] xl:max-w-[500px]"
                        />
                    </div>
                    <h3 className="mb-4 text-center text-3xl font-bold dark:text-gray-200">
                        Impulse Educational Institutions
                    </h3>
                </div>

                {children}
            </div>
        </>
    );
}
