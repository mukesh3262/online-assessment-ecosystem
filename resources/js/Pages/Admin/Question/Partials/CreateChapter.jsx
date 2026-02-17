import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import { useForm } from '@inertiajs/react';

export default function CreateChapter({ setShowChapterModal }) {
    const { data, setData, post, errors, processing } = useForm({
        name: '',
        type: 'modal',
    });

    const handleCreateChapter = (e) => {
        e.preventDefault();
        post(route('admin.chapters.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setShowChapterModal(false);
            },
        });
    };

    return (
        <div className="p-6">
            <div className="mx-auto rounded-lg bg-white dark:bg-gray-800">
                {/* Header */}
                <div className="border-b px-6 py-4">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Add Chapter
                    </h2>
                </div>

                {/* Form Body */}
                <form
                    onSubmit={handleCreateChapter}
                    className="space-y-5 px-6 py-5"
                >
                    <div>
                        <InputLabel
                            value="Chapter Name"
                            className="mb-1 block text-sm font-medium text-gray-700"
                        />
                        <TextInput
                            type="text"
                            id="name"
                            name="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Enter chapter name"
                            className="block w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                        />

                        <InputError message={errors.name} className="mt-2" />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            Create
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
