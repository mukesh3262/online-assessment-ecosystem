<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enum\HelpAndSupportStatusEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\HelpAndSupportResource;
use App\Mail\EnquiryReplyMail;
use App\Models\Admin;
use App\Models\ContactUs;
use App\Pipelines\Admin\Common\SortPipeline;
use App\Pipelines\Admin\HelpAndSupport\FilterPipeline;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Throwable;

class HelpAndSupportController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('enquiry list');

        $supports = app(Pipeline::class)
            ->send(ContactUs::query()
                ->with(['assignedTo']))
            ->through([
                new FilterPipeline($request?->filters),
                new SortPipeline($request?->sort),
            ])
            ->thenReturn()
            ->paginate(config('utility.pagination.per_page'));

        return inertia('Admin/HelpAndSupport/List', [
            'supports' => HelpAndSupportResource::collection($supports),
            'pagination' => $supports->toArray(),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
        
    }


    public function show(ContactUs $contact): InertiaResponse
    {
        $this->authorize('enquiry view');
        return inertia('Admin/HelpAndSupport/Detail', [
            'contact' => new HelpAndSupportResource($contact),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function edit(ContactUs $contact): InertiaResponse
    {
        $this->authorize('enquiry edit');

        $users = Admin::excludeDefaultAdmins()
        ->where('is_active', 1)
        ->get(['id', 'name'])
        ->map(fn($user) => [
            'value' => $user->id,
            'label' => $user->name
        ])
        ->toArray();

        $assignedUser = $contact->assignedTo;
        
        $selectedAssignedUser = $assignedUser
            ? [
                'value' => $assignedUser->id,
                'label' => $assignedUser->name
            ]
            : null;

        return inertia('Admin/HelpAndSupport/AddEdit', [
            'contact' => $contact,
            'users' => $users,
            'selectedAssignedUser' => $selectedAssignedUser,
            'enquiryTypes' => HelpAndSupportStatusEnum::toArray(),
            'selectedAssignedStatus' => HelpAndSupportStatusEnum::getValue($contact->status),
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function update(Request $request, ContactUs $contact): RedirectResponse
    {
        $this->authorize('enquiry edit');

        try {
            $contact->update([
                'assigned_to' => $request->assigned_to,
                'notes' => $request->notes,
                'status' => $request->status,
            ]);

            if($contact->status == 'resolved') {
                Mail::to($contact->email)->send(new EnquiryReplyMail($contact));
            }

            return to_route('admin.supports.index')
                ->with([
                    'success' => [
                        'dialog_type' => 'info', // info | confirm
                        'message' => __('basecode/admin.updated', ['entity' => 'Enquiry']),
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

    public function markAsRead(Request $request): JsonResponse
    {
        $this->authorize('enquiry edit');
        try {
            $enquiryIds = $request->input('enquiry_ids');
            if (!$enquiryIds || !is_array($enquiryIds)) {
                return response()->json(['error' => 'No enquiries selected'], 400);
            }
            ContactUs::whereIn('uuid', $enquiryIds)->update(['status' => 'resolved']);
    
            $contacts = ContactUs::whereIn('uuid', $enquiryIds)->get();
        
            // Send Mail
            foreach ($contacts as $contact) {
                Mail::to($contact->email)->send(new EnquiryReplyMail($contact));
            }

            // Send Notifications ToDo
            
            return response()->json([
                'success' => [
                    'dialog_type' => 'info', // info | confirm
                    'message' => __('basecode/admin.changed', ['Entity' => 'Status']),
                ],
                'uuid' => Str::uuid(),
            ]);
        } catch (Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }

}
