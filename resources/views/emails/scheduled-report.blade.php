@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => $reportName])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        Your {{ $frequency }} report from {{ $brandName }} is attached as <strong style="color: #18181b; font-weight: 600;">{{ $filename }}</strong>.
    </p>

    @include('emails.partials.rows-open')
        @include('emails.partials.row', ['label' => 'Report', 'value' => $reportName])
        @include('emails.partials.row', ['label' => 'Schedule', 'value' => ucfirst($frequency)])
        @include('emails.partials.row', ['label' => 'Generated', 'value' => $generatedAt])
    </table>

    @include('emails.partials.note', ['text' => 'This report was scheduled by a member of your organization. Ask them to change or stop the schedule if you no longer need it.'])
@endsection
