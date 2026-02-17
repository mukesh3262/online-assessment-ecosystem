import InputError from '@/Components/Admin/Form/InputError';
import AddStudentsTable from '../AddStudentsTable';

export default function Step4({
    data,
    errors,
    fieldRefs,
    onStudentSelect,
    onSelectAllStudents,
}) {
    return (
        <>
            {/* Students */}
            <div ref={(el) => (fieldRefs.current['exam_students'] = el)}>
                <AddStudentsTable
                    selectedStudents={data.exam_students}
                    onStudentSelect={onStudentSelect}
                    onSelectAllStudents={onSelectAllStudents}
                />
                <InputError message={errors.exam_students} className="mt-2" />
            </div>
        </>
    );
}
