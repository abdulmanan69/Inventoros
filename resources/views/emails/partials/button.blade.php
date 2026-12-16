{{-- One action per email. Built as a table cell so Outlook draws it too; the plain address follows for mail apps that block buttons. --}}
<table cellpadding="0" cellspacing="0" role="presentation" style="margin: 24px 0 0 0;">
    <tr>
        <td bgcolor="#16306b" style="background-color: #16306b; border-radius: 6px;">
            <a href="{{ $url }}" style="display: inline-block; padding: 12px 20px; color: #ffffff; font-size: 15px; line-height: 20px; font-weight: 600; text-decoration: none;">{{ $label }}</a>
        </td>
    </tr>
</table>
@if(! empty($showUrl))
    <p style="margin: 12px 0 0 0; color: #71717a; font-size: 12px; line-height: 18px; word-break: break-all;">{{ $url }}</p>
@endif
