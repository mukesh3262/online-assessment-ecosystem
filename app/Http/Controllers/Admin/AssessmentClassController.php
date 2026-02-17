<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\AssessmentClassResource;
use App\Models\AssessmentClass;
use App\Pipelines\Admin\Common\SortPipeline;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;

class AssessmentClassController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('assessment class list');

        $classes = app(Pipeline::class)
            ->send(AssessmentClass::query())
            ->through([
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        return inertia('Admin/AssessmentClass/List', [
            'classes' => AssessmentClassResource::collection($classes),
            'pagination' => $classes->toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): InertiaResponse
    {
        $this->authorize('assessment class add');

        return inertia('Admin/AssessmentClass/AddEdit', [
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorize('assessment class add');

        $validated = $request->validate([
            'name' => 'required|string|max:50|unique:assessment_classes,name',
            'display_name' => 'required|string|max:100',
            'description' => 'nullable|string|max:500',
            'sort_order' => 'required|integer|min:0',
            'is_active' => 'boolean',
        ]);

        // Ensure is_active is set even if checkbox is unchecked
        $validated['is_active'] = $request->input('is_active', false);

        AssessmentClass::create($validated);

        return to_route('admin.assessment-classes.index')
            ->with([
                'success' => [
                    'dialog_type' => 'info',
                    'message' => __('basecode/admin.created', ['entity' => 'Assessment Class']),
                    'uuid' => Str::uuid(),
                ],
            ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(AssessmentClass $assessmentClass): InertiaResponse
    {
        $this->authorize('assessment class edit');

        return inertia('Admin/AssessmentClass/AddEdit', [
            'assessmentClass' => $assessmentClass,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, AssessmentClass $assessmentClass): RedirectResponse
    {
        $this->authorize('assessment class edit');

        $validated = $request->validate([
            'name' => 'required|string|max:50|unique:assessment_classes,name,' . $assessmentClass->id,
            'display_name' => 'required|string|max:100',
            'description' => 'nullable|string|max:500',
            'sort_order' => 'required|integer|min:0',
            'is_active' => 'boolean',
        ]);

        // Ensure is_active is set even if checkbox is unchecked
        $validated['is_active'] = $request->input('is_active', false);

        $assessmentClass->update($validated);

        return to_route('admin.assessment-classes.index')
            ->with([
                'success' => [
                    'dialog_type' => 'info',
                    'message' => __('basecode/admin.updated', ['entity' => 'Assessment Class']),
                    'uuid' => Str::uuid(),
                ],
            ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AssessmentClass $assessmentClass): RedirectResponse
    {
        $this->authorize('assessment class delete');

        $assessmentClass->delete();

        return to_route('admin.assessment-classes.index')
            ->with([
                'success' => [
                    'dialog_type' => 'confirm',
                    'message' => __('basecode/admin.deleted', ['entity' => 'Assessment Class']),
                    'uuid' => Str::uuid(),
                ],
            ]);
    }

    /**
     * Change the status of the specified resource.
     */
    public function changeStatus(AssessmentClass $assessmentClass): RedirectResponse
    {
        $this->authorize('assessment class edit');

        $assessmentClass->update(['is_active' => ! $assessmentClass->is_active]);

        return back()
            ->with([
                'success' => [
                    'dialog_type' => 'confirm',
                    'message' => __('basecode/admin.updated', ['entity' => 'Status']),
                    'uuid' => Str::uuid(),
                ],
            ]);
    }
}
