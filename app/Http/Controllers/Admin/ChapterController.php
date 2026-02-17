<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Chapter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response as InertiaResponse;
use Illuminate\Support\Str;

class ChapterController extends Controller
{
    public function index(): InertiaResponse
    {
        return inertia();
    }

    public function create(): InertiaResponse
    {
        return inertia();
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        Chapter::create(['name' => $request->name]);

        if ($request->type === 'modal') {
            return redirect()->back();
        }

        return to_route('admin.chapters.index')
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

    public function edit(string $id): InertiaResponse
    {
        return inertia();
    }

    public function update(Request $request, string $id): RedirectResponse
    {
        return to_route('/');
    }

    public function destroy(string $id): RedirectResponse
    {
        return to_route('/');
    }
}
