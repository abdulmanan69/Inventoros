<?php

/*
 * The line printed at the foot of receipts, invoices and other documents,
 * naming the software and how to reach its supplier. It is on for every
 * organization unless the installation's administrator switches it off for
 * that organization (Organizations page).
 */
return [
    'phone' => env('BRANDING_PHONE', '+92 326 2634855'),

    // Left empty, the address this installation is served from is used.
    'website' => env('BRANDING_WEBSITE', ''),
];
