@extends('emails.layout')

@section('content')
    @include('emails.partials.heading', ['text' => 'Low stock alert'])

    <p style="margin: 0 0 16px 0; color: #3f3f46; font-size: 15px; line-height: 24px;">
        This product is running low on stock and needs your attention.
    </p>

    <!-- Product -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin: 24px 0;">
        <tr>
            <td bgcolor="#fafafa" style="padding: 16px 20px; background-color: #fafafa; border: 1px solid #e4e4e7; border-radius: 6px;">
                <strong style="display: block; color: #18181b; font-size: 15px; line-height: 22px; font-weight: 600;">{{ $product->name ?? 'Unknown Product' }}</strong>
                <span style="display: block; color: #71717a; font-size: 13px; line-height: 20px;">SKU: {{ $product->sku ?? 'N/A' }}</span>
                <table cellpadding="0" cellspacing="0" role="presentation" style="margin-top: 16px;">
                    <tr>
                        <td valign="top" style="padding: 0 48px 0 0;">
                            <span style="display: block; color: #71717a; font-size: 13px; line-height: 20px;">Current stock</span>
                            <strong style="display: block; color: #b91c1c; font-size: 24px; line-height: 32px; font-weight: 600; font-variant-numeric: tabular-nums;">{{ $product->total_stock ?? 0 }}</strong>
                        </td>
                        <td valign="top">
                            <span style="display: block; color: #71717a; font-size: 13px; line-height: 20px;">Minimum stock</span>
                            <strong style="display: block; color: #18181b; font-size: 24px; line-height: 32px; font-weight: 600; font-variant-numeric: tabular-nums;">{{ $product->min_stock ?? 0 }}</strong>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    {{-- HOOK: Additional actions --}}
    {!! apply_filters('email_additional_actions', '', 'low_stock', $product) !!}

    @include('emails.partials.button', ['url' => $notification_url ?? '#', 'label' => 'View product'])

    @include('emails.partials.note', ['text' => 'Consider creating a purchase order to restock this product.'])
@endsection
