<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\FaqRequest;
use App\Http\Resources\Admin\FaqResource;
use App\Models\Faq;
use App\Pipelines\Admin\Common\SortPipeline;
use App\Pipelines\Admin\Faq\FilterPipeline;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Throwable;

class FaqController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('faq list');

        $faqs = app(Pipeline::class)
            ->send(Faq::query())
            ->through([
                new FilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        return inertia('Admin/Faq/List', [
            'faqs' => FaqResource::collection($faqs),
            'pagination' => $faqs->toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function create(): InertiaResponse
    {
        $this->authorize('faq add');

        return inertia('Admin/Faq/AddEdit', [
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function store(FaqRequest $request): RedirectResponse
    {
        $this->authorize('faq add');

        try {
            Faq::create($request->validated());

            return to_route('admin.faqs.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.created', ['entity' => 'FAQ']),
                        'uuid' => Str::uuid(),
                    ],
                ]);
        } catch (Throwable $th) {
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function show(Faq $faq): InertiaResponse
    {
        $this->authorize('faq view');

        return inertia('Admin/Faq/Detail', [
            'faq' => new FaqResource($faq),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function edit(Faq $faq): InertiaResponse
    {
        $this->authorize('faq edit');

        return inertia('Admin/Faq/AddEdit', [
            'faq' => new FaqResource($faq),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function update(FaqRequest $request, Faq $faq): RedirectResponse
    {
        $this->authorize('faq edit');

        try {
            $faq->update($request->validated());

            return to_route('admin.faqs.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.updated', ['entity' => 'FAQ']),
                    ],
                    'uuid' => Str::uuid(),
                ]);
        } catch (Throwable $th) {
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function destroy(Faq $faq): RedirectResponse
    {
        $this->authorize('faq delete');

        try {
            $faq->delete();

            return to_route('admin.faqs.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'confirm', // info | confirm
                        'message' => __('basecode/admin.deleted', ['entity' => 'FAQ']),
                    ],
                    'uuid' => Str::uuid(),
                ]);
        } catch (Throwable $th) {
            return back()->with([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

    public function changeStatus(Faq $faq): RedirectResponse
    {
        $this->authorize('faq edit');

        $faq->update(['is_active' => ! $faq->is_active]);

        return back()
            ->with([
                'success' => [
                    'dialog_type' => 'confirm', // info | confirm
                    'message' => __('basecode/admin.updated', ['entity' => 'Status']),
                ],
                'uuid' => Str::uuid(),
            ]);
    }
}
