<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response as InertiaResponse;
use Illuminate\Support\Str;

class SubjectController extends Controller
{
    public function index(): InertiaResponse
    {
        $subjects = Subject::orderBy('name')->paginate(config('utility.pagination.per_page'));
        
        return inertia('Admin/Subject/List', [
            'subjects' => $subjects,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function create(): InertiaResponse
    {
        return inertia();
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        Subject::create($request->only('name'));
        if ($request->type === 'modal') {
            return redirect()->back();
        }
        return to_route('admin.subjects.index')
            ->with([
                'success' => [
                    'dialog_type' => 'info', // info | confirm
                    'message' => __('basecode/admin.created', ['entity' => 'Subject']),
                    'uuid' => Str::uuid(),
                ],
            ]);
    }

    public function show(string $id): InertiaResponse
    {
        return inertia();
    }

    public function edit(Subject $subject): InertiaResponse
    {
        return inertia('Admin/Subject/AddEdit', [
            'subject' => $subject,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function update(Request $request, string $id): RedirectResponse
    {
        return to_route('/');
    }

    public function destroy(Subject $subject): RedirectResponse
    {
        $subject->delete();
        
        return to_route('admin.subjects.index')
            ->with([
                'success' => [
                    'dialog_type' => 'info',
                    'message' => __('basecode/admin.deleted', ['entity' => 'Subject']),
                    'uuid' => Str::uuid(),
                ],
            ]);
    }
}
