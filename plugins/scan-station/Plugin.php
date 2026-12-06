<?php

use App\Http\Middleware\EnsurePluginActive;
use Illuminate\Support\Facades\Route;
use Plugins\ScanStation\Controller;

require_once __DIR__.'/src/Controller.php';

return function (): void {
    register_permission('scan-station.use', 'Use the scan station', 'Can open the scan station and scan products and locations', 'Scan Station');

    Route::middleware(['web', 'auth', EnsurePluginActive::class.':scan-station', 'permission:scan-station.use', 'throttle:600,1'])->group(function () {
        Route::post('/p/scan-station/actions/lookup', [Controller::class, 'lookup'])->name('plg.scan-station.lookup');
    });

    register_page('plg.scan-station.index', 'Plugin::scan-station/Station', [
        'uri' => '/p/scan-station',
        'title' => 'Scan station',
        'permission' => 'scan-station.use',
        'middleware' => [EnsurePluginActive::class.':scan-station'],
        'props' => fn ($request, $user) => ['lookupUrl' => route('plg.scan-station.lookup')],
    ]);

    register_menu_item([
        'label' => 'Scan station',
        'label_key' => 'plugins.scan-station.title',
        'route' => 'plg.scan-station.index',
        'icon' => 'ScanLine',
        'permission' => 'scan-station.use',
        'position' => 10,
    ]);
};
