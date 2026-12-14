{{-- The supplier's line at the foot of a printed document. Pass brandingOrg (an organization or its id); without it the signed-in user's organization is used. --}}
@php($brandingLine = \App\Support\PrintBranding::for($brandingOrg ?? auth()->user()?->organization_id))
@if($brandingLine)
    <p style="margin-top: 6px; font-size: 8px; color: #6b7280; text-align: center;">{{ $brandingLine }}</p>
@endif
