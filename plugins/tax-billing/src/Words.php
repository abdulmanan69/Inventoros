<?php

declare(strict_types=1);

namespace Inventoros\Plugins\TaxBilling;

/**
 * An amount written out the way Pakistani invoices state it: lakh and crore,
 * "Rupees ... Only".
 */
final class Words
{
    private const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven',
        'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

    private const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    public static function rupees(string $amount): string
    {
        [$whole, $paisa] = explode('.', bcadd($amount, '0', 2));
        $text = 'Rupees '.self::number((int) $whole);
        if ((int) $paisa > 0) {
            $text .= ' and Paisa '.self::belowThousand((int) $paisa);
        }

        return $text.' Only';
    }

    private static function number(int $value): string
    {
        if ($value === 0) {
            return 'Zero';
        }
        $parts = [];
        foreach ([[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand']] as [$size, $name]) {
            if ($value >= $size) {
                // Only crores can themselves run past 999.
                $parts[] = self::number(intdiv($value, $size)).' '.$name;
                $value %= $size;
            }
        }
        if ($value > 0) {
            $parts[] = self::belowThousand($value);
        }

        return implode(' ', $parts);
    }

    private static function belowThousand(int $value): string
    {
        $parts = [];
        if ($value >= 100) {
            $parts[] = self::ONES[intdiv($value, 100)].' Hundred';
            $value %= 100;
        }
        if ($value >= 20) {
            $parts[] = trim(self::TENS[intdiv($value, 10)].' '.self::ONES[$value % 10]);
        } elseif ($value > 0) {
            $parts[] = self::ONES[$value];
        }

        return implode(' ', $parts);
    }
}
