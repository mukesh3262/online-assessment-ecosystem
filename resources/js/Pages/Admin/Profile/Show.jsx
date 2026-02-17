import Breadcrumb from '@/Components/Admin/Breadcrumb';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import userProfilePlaceholder from '../../../../images/user-profile.png';

export default function Edit({ auth, success, error, uuid }) {
    const user = auth.user;
    const [profileImageSrc, setProfileImageSrc] = useState(
        user?.profile_photo_url || userProfilePlaceholder,
    );

    const handleImageError = () => {
        setProfileImageSrc(userProfilePlaceholder);
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Profile" />

            <Breadcrumb breadcrumbs={[{ to: '#', label: 'My Profile' }]} />

            <div className="pt-5">
                <div className="panel">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Profile Information
                        </h5>

                        <div className="flex items-center gap-2">
                            <Link
                                href={route('admin.profile.edit')}
                                className="btn btn-primary"
                            >
                                <FontAwesomeIcon
                                    icon="fas fa-pencil"
                                    className="text-md mr-2 text-white"
                                />
                                Edit
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-col items-center space-y-6 md:flex-row md:space-x-6 md:space-y-0">
                        <img
                            src={profileImageSrc}
                            alt="Profile"
                            className="h-20 w-20 rounded-full border object-cover"
                            onError={handleImageError}
                        />
                        <div className="grid w-full grid-cols-1 gap-4 text-center md:grid-cols-3 md:text-left">
                            <div>
                                <p>Full Name</p>
                                <strong className="text-lg">{user.name}</strong>
                            </div>
                            <div>
                                <p>Email Id</p>
                                <strong className="text-lg">
                                    {user.email}
                                </strong>
                            </div>
                            {user.mobile && (
                                <div>
                                    <p>Phone Number</p>
                                    <strong className="text-lg">
                                        {user.mobile}
                                    </strong>
                                </div>
                            )}
                            {user.roles?.[0] && (
                                <div>
                                    <p>Role</p>
                                    <strong className="text-lg">
                                        {user.roles[0]?.name}
                                    </strong>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
