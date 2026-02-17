import InputLabel from '@/Components/Admin/Form/InputLabel';
import EqnEditor from '@/Components/Admin/TinyMCE6/Index';

export default function OptionInput({
    option: { label, value, marks, is_file, file_url },
    onChange,
    checked,
    onCheck,
}) {
    // Handle file input change
    const handleOptionValueChange = (e) => {
        if (e.target.files?.length > 0) {
            onChange(e.target.files[0]); // Send selected file to parent component
        } else {
            onChange(e.target.value);
        }
    };

    return (
        <div className="grid grid-cols-2 items-center gap-4">
            <div className="flex">
                <div className="w-full max-w-[250px] md:max-w-[300px] lg:max-w-[800px]">
                    <InputLabel value={`Option ${label}`} />
                    <EqnEditor
                        value={value}
                        onEditorChange={(value) =>
                            handleOptionValueChange({ target: { value } })
                        }
                        height="200px"
                        placeholder={`Enter Option ${label}`}
                    />
                </div>
            </div>
            <div className="flex justify-center">
                <input
                    type="checkbox"
                    name="correctChoice"
                    checked={!!checked} // ✅ ensures it's true/false
                    onChange={onCheck}
                    className="h-5 w-5"
                />
            </div>
        </div>
    );
}
