import Breadcrumb from '@/Components/Admin/Breadcrumb';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import ImageUploader from '@/Components/Admin/Form/ImageUploader';
import WorkingCropper from '@/Components/Admin/Form/WorkingCropper';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { errorAlert, successAlert } from '@/helpers/sweet-alert';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function SiteSettingIndex({
    auth,
    generalSettings,
    contactSettings,
    emailSettings,
    examSettings,
    success,
    error,
    uuid,
}) {
    const [activeTab, setActiveTab] = useState('general');

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm({
            // General Settings
            site_title: generalSettings?.site_title?.value || '',
            site_description: generalSettings?.site_description?.value || '',
            site_keywords: generalSettings?.site_keywords?.value || '',
            site_logo: null,
            favicon: null,
            footer_logo: null,
            copyright_text: generalSettings?.copyright_text?.value || '',

            // Contact Settings
            company_name: contactSettings?.company_name?.value || '',
            contact_email: contactSettings?.contact_email?.value || '',
            support_email: contactSettings?.support_email?.value || '',
            contact_phone: contactSettings?.contact_phone?.value || '',
            contact_address: contactSettings?.contact_address?.value || '',
            support_hours: contactSettings?.support_hours?.value || '',
            facebook_url: contactSettings?.facebook_url?.value || '',
            twitter_url: contactSettings?.twitter_url?.value || '',
            linkedin_url: contactSettings?.linkedin_url?.value || '',
            instagram_url: contactSettings?.instagram_url?.value || '',

            // Email Settings
            from_name: emailSettings?.from_name?.value || '',
            from_email: emailSettings?.from_email?.value || '',

            // Exam Settings
            exam_remind_notification_time: examSettings?.exam_remind_notification_time?.value || '30',
        });

    const handleSubmit = (e) => {
        e.preventDefault();
        
        console.log('Site settings form submitted!');
        console.log('Form data:', data);
        console.log('Route URL:', route('admin.site-settings.update'));

        // Check if any files are being uploaded
        const hasFiles = data.site_logo || data.favicon || data.footer_logo;
        console.log('Has files to upload:', hasFiles);

        // Use different submission method based on whether files are present
        if (hasFiles) {
            // For file uploads, construct FormData manually to ensure proper CSRF handling
            const formData = new FormData();
            
            // Add CSRF token explicitly
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            if (csrfToken) {
                formData.append('_token', csrfToken);
            }
            
            // Add all form data
            Object.keys(data).forEach((key) => {
                if (data[key] !== null && data[key] !== '') {
                    formData.append(key, data[key]);
                }
            });
            
            // Use router.post with manual FormData
            router.post(route('admin.site-settings.update'), formData, {
                preserveScroll: true,
                forceFormData: true,
                onStart: () => console.log('File upload request started...'),
                onSuccess: (response) => {
                    console.log('Site settings with files updated successfully!', response);
                    // Reset file inputs
                    setData((prev) => ({
                        ...prev,
                        site_logo: null,
                        favicon: null,
                        footer_logo: null,
                    }));
                },
                onError: (errors) => {
                    console.error('Site settings with files update failed:', errors);
                },
                onFinish: () => console.log('File upload request finished'),
            });
        } else {
            // For text-only updates, use standard Inertia post
            post(route('admin.site-settings.update'), {
                preserveScroll: true,
                onStart: () => console.log('Text-only request started...'),
                onSuccess: (response) => {
                    console.log('Site settings updated successfully!', response);
                },
                onError: (errors) => {
                    console.error('Site settings update failed:', errors);
                },
                onFinish: () => console.log('Text-only request finished'),
            });
        }
    };

    useEffect(() => {
        if (success) {
            successAlert(success, true);
        }
    }, [success, uuid]);

    useEffect(() => {
        if (error) {
            errorAlert(error, true);
        }
    }, [error, uuid]);

    return (
        <AuthenticatedLayout
            auth={auth}
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Site Settings
                </h2>
            }
        >
            <Head title="Site Settings" />

            <Breadcrumb
                breadcrumbs={[
                    { to: '#', label: 'Site Settings' },
                    { label: 'Manage' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Site Settings Management
                        </h5>
                    </div>

                    {/* Tab Navigation */}
                    <div className="mb-6">
                        <div className="border-b border-gray-200 dark:border-gray-700">
                            <nav className="-mb-px flex space-x-8">
                                <button
                                    onClick={() => setActiveTab('general')}
                                    className={`border-b-2 px-1 py-2 text-sm font-medium ${
                                        activeTab === 'general'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                    }`}
                                >
                                    General Settings
                                </button>
                                <button
                                    onClick={() => setActiveTab('contact')}
                                    className={`border-b-2 px-1 py-2 text-sm font-medium ${
                                        activeTab === 'contact'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                    }`}
                                >
                                    Contact Information
                                </button>
                                <button
                                    onClick={() => setActiveTab('email')}
                                    className={`border-b-2 px-1 py-2 text-sm font-medium ${
                                        activeTab === 'email'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                    }`}
                                >
                                    Email Settings
                                </button>
                                <button
                                    onClick={() => setActiveTab('exam')}
                                    className={`border-b-2 px-1 py-2 text-sm font-medium ${
                                        activeTab === 'exam'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                    }`}
                                >
                                    Exam Settings
                                </button>
                            </nav>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* General Settings Tab */}
                        {activeTab === 'general' && (
                            <div className="space-y-6">
                                <h6 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    General Settings
                                </h6>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <InputLabel
                                            htmlFor="site_title"
                                            value="Site Title *"
                                        />
                                        <TextInput
                                            id="site_title"
                                            value={data.site_title}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'site_title',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter site title"
                                        />
                                        <InputError
                                            message={errors.site_title}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="copyright_text"
                                            value="Copyright Text *"
                                        />
                                        <TextInput
                                            id="copyright_text"
                                            value={data.copyright_text}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'copyright_text',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter copyright text"
                                        />
                                        <InputError
                                            message={errors.copyright_text}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="site_description"
                                        value="Site Description *"
                                    />
                                    <textarea
                                        id="site_description"
                                        value={data.site_description}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600"
                                        rows={3}
                                        onChange={(e) =>
                                            setData(
                                                'site_description',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Enter site description for SEO"
                                    />
                                    <InputError
                                        message={errors.site_description}
                                        className="mt-2"
                                    />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="site_keywords"
                                        value="SEO Keywords *"
                                    />
                                    <TextInput
                                        id="site_keywords"
                                        value={data.site_keywords}
                                        className="mt-1 block w-full"
                                        onChange={(e) =>
                                            setData(
                                                'site_keywords',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Enter keywords separated by commas"
                                    />
                                    <InputError
                                        message={errors.site_keywords}
                                        className="mt-2"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                    <div>
                                        <InputLabel value="Site Logo" />
                                        <p className="text-sm text-gray-500 mb-2">
                                            Upload and crop your logo to your preferred size
                                        </p>
                                        <WorkingCropper
                                            onImageChange={(file) =>
                                                setData('site_logo', file)
                                            }
                                            currentImage={
                                                generalSettings?.site_logo
                                                    ?.value
                                            }
                                            accept="image/*"
                                            cropTitle="Crop Site Logo"
                                        />
                                        <InputError
                                            message={errors.site_logo}
                                            className="mt-2"
                                        />
                                        <div className="mt-2 text-xs text-gray-400">
                                            Crop to any size you prefer - will be optimized for web display
                                        </div>
                                    </div>

                                    <div>
                                        <InputLabel value="Favicon" />
                                        <ImageUploader
                                            onImageChange={(file) =>
                                                setData('favicon', file)
                                            }
                                            currentImage={
                                                generalSettings?.favicon?.value
                                            }
                                            accept=".ico,image/png"
                                        />
                                        <InputError
                                            message={errors.favicon}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel value="Footer Logo" />
                                        <p className="text-sm text-gray-500 mb-2">
                                            Upload and crop your footer logo to your preferred size
                                        </p>
                                        <WorkingCropper
                                            onImageChange={(file) =>
                                                setData('footer_logo', file)
                                            }
                                            currentImage={
                                                generalSettings?.footer_logo
                                                    ?.value
                                            }
                                            accept="image/*"
                                            cropTitle="Crop Footer Logo"
                                        />
                                        <InputError
                                            message={errors.footer_logo}
                                            className="mt-2"
                                        />
                                        <div className="mt-2 text-xs text-gray-400">
                                            Crop to any dimensions you prefer for footer display
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Contact Information Tab */}
                        {activeTab === 'contact' && (
                            <div className="space-y-6">
                                <h6 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Contact Information
                                </h6>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <InputLabel
                                            htmlFor="company_name"
                                            value="Company Name *"
                                        />
                                        <TextInput
                                            id="company_name"
                                            value={data.company_name}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'company_name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter company name"
                                        />
                                        <InputError
                                            message={errors.company_name}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="contact_phone"
                                            value="Contact Phone"
                                        />
                                        <TextInput
                                            id="contact_phone"
                                            value={data.contact_phone}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'contact_phone',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter contact phone number"
                                        />
                                        <InputError
                                            message={errors.contact_phone}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <InputLabel
                                            htmlFor="contact_email"
                                            value="Contact Email *"
                                        />
                                        <TextInput
                                            id="contact_email"
                                            type="email"
                                            value={data.contact_email}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'contact_email',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter contact email"
                                        />
                                        <InputError
                                            message={errors.contact_email}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="support_email"
                                            value="Support Email *"
                                        />
                                        <TextInput
                                            id="support_email"
                                            type="email"
                                            value={data.support_email}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'support_email',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter support email"
                                        />
                                        <InputError
                                            message={errors.support_email}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="contact_address"
                                        value="Address"
                                    />
                                    <textarea
                                        id="contact_address"
                                        value={data.contact_address}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600"
                                        rows={3}
                                        onChange={(e) =>
                                            setData(
                                                'contact_address',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Enter company address"
                                    />
                                    <InputError
                                        message={errors.contact_address}
                                        className="mt-2"
                                    />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="support_hours"
                                        value="Support Hours"
                                    />
                                    <TextInput
                                        id="support_hours"
                                        type="text"
                                        value={data.support_hours}
                                        className="mt-1 block w-full"
                                        onChange={(e) =>
                                            setData(
                                                'support_hours',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g., Monday – Saturday, 9:00 AM – 7:00 PM"
                                    />
                                    <InputError
                                        message={errors.support_hours}
                                        className="mt-2"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <h6 className="text-md font-semibold text-gray-800 dark:text-gray-200">
                                        Social Media Links
                                    </h6>
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <div>
                                            <InputLabel
                                                htmlFor="facebook_url"
                                                value="Facebook URL"
                                            />
                                            <TextInput
                                                id="facebook_url"
                                                type="url"
                                                value={data.facebook_url}
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        'facebook_url',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="https://facebook.com/yourpage"
                                            />
                                            <InputError
                                                message={errors.facebook_url}
                                                className="mt-2"
                                            />
                                        </div>

                                        <div>
                                            <InputLabel
                                                htmlFor="twitter_url"
                                                value="Twitter URL"
                                            />
                                            <TextInput
                                                id="twitter_url"
                                                type="url"
                                                value={data.twitter_url}
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        'twitter_url',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="https://twitter.com/yourhandle"
                                            />
                                            <InputError
                                                message={errors.twitter_url}
                                                className="mt-2"
                                            />
                                        </div>

                                        <div>
                                            <InputLabel
                                                htmlFor="linkedin_url"
                                                value="LinkedIn URL"
                                            />
                                            <TextInput
                                                id="linkedin_url"
                                                type="url"
                                                value={data.linkedin_url}
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        'linkedin_url',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="https://linkedin.com/company/yourcompany"
                                            />
                                            <InputError
                                                message={errors.linkedin_url}
                                                className="mt-2"
                                            />
                                        </div>

                                        <div>
                                            <InputLabel
                                                htmlFor="instagram_url"
                                                value="Instagram URL"
                                            />
                                            <TextInput
                                                id="instagram_url"
                                                type="url"
                                                value={data.instagram_url}
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        'instagram_url',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="https://instagram.com/yourhandle"
                                            />
                                            <InputError
                                                message={errors.instagram_url}
                                                className="mt-2"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Email Settings Tab */}
                        {activeTab === 'email' && (
                            <div className="space-y-6">
                                <h6 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Email Settings
                                </h6>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Configure email settings for SendGrid
                                    integration
                                </p>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <InputLabel
                                            htmlFor="from_name"
                                            value="From Name *"
                                        />
                                        <TextInput
                                            id="from_name"
                                            value={data.from_name}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'from_name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter sender name"
                                        />
                                        <InputError
                                            message={errors.from_name}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="from_email"
                                            value="From Email *"
                                        />
                                        <TextInput
                                            id="from_email"
                                            type="email"
                                            value={data.from_email}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'from_email',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter sender email"
                                        />
                                        <InputError
                                            message={errors.from_email}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Exam Settings Tab */}
                        {activeTab === 'exam' && (
                            <div className="space-y-6">
                                <h6 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Exam Settings
                                </h6>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Configure exam-related settings and notifications
                                </p>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <InputLabel
                                            htmlFor="exam_remind_notification_time"
                                            value="Exam Reminder Time (Minutes) *"
                                        />
                                        <TextInput
                                            id="exam_remind_notification_time"
                                            type="number"
                                            min="5"
                                            max="120"
                                            value={data.exam_remind_notification_time}
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    'exam_remind_notification_time',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Enter minutes (e.g., 30)"
                                        />
                                        <InputError
                                            message={errors.exam_remind_notification_time}
                                            className="mt-2"
                                        />
                                        <p className="mt-1 text-xs text-gray-500">
                                            How many minutes before the exam start time should students receive reminder notifications?
                                            Range: 5-120 minutes. Default: 30 minutes.
                                        </p>
                                    </div>

                                    <div>
                                        <div className="rounded-lg bg-blue-50 p-4">
                                            <h4 className="text-sm font-medium text-blue-900 mb-2">
                                                How Exam Reminders Work
                                            </h4>
                                            <ul className="text-xs text-blue-800 space-y-1">
                                                <li>• Students enrolled in approved exams receive automatic notifications</li>
                                                <li>• Reminders are sent exactly {data.exam_remind_notification_time} minutes before exam starts</li>
                                                <li>• Only scheduled (upcoming) exams trigger reminders</li>
                                                <li>• Helps reduce no-shows and improves attendance</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <CheckAbility
                            auth={auth}
                            permission={Permission.SITE_SETTING_EDIT}
                        >
                            <div className="flex items-center gap-4">
                                <PrimaryButton
                                    type="submit"
                                    disabled={processing}
                                    className="btn btn-primary"
                                >
                                    {processing
                                        ? 'Updating...'
                                        : 'Update Settings'}
                                </PrimaryButton>
                            </div>
                        </CheckAbility>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
