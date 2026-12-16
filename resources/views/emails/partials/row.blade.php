@php($rowEnd = app()->getLocale() === 'ar' ? 'left' : 'right')
<tr>
    <td width="45%" valign="top" style="padding: 10px 0; border-bottom: 1px solid #e4e4e7; color: #71717a; font-size: 14px; line-height: 20px;">{{ $label }}</td>
    <td width="55%" valign="top" style="padding: 10px 0; border-bottom: 1px solid #e4e4e7; color: {{ $color ?? '#18181b' }}; font-size: 14px; line-height: 20px; font-weight: {{ ! empty($strong) ? '600' : '400' }}; text-align: {{ $rowEnd }}; font-variant-numeric: tabular-nums;">{{ $value }}</td>
</tr>
