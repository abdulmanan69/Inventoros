<?php

use App\Http\Middleware\EnsurePluginActive;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use Plugins\ScanStation\Controller;
use Plugins\ScanStation\Roles;

require_once __DIR__.'/src/Controller.php';
require_once __DIR__.'/src/Roles.php';

return function (): void {
    // After an update in place the new files are live without the plugin
    // being activated again, so set up the default grant here, once per
    // version.
    try {
        if (Cache::get('scan-station.setup') !== Roles::VERSION) {
            Roles::createTable();
            Roles::ensureAll();
            Cache::forever('scan-station.setup', Roles::VERSION);
        }
    } catch (\Throwable $e) {
        report($e);
    }

    // A new organization's Warehouse staff role gets the station straight away.
    add_action('organization_created', function ($organization): void {
        try {
            Roles::ensureFor((int) $organization->id);
        } catch (\Throwable $e) {
            report($e);
        }
    });

    register_permission('scan-station.use', 'Use the scan station', 'Can open the scan station and scan products and locations', 'Scan Station');

    // Each action also needs the permission its own screen asks for, so the
    // station never lets someone do by scan what they may not do by hand.
    $actions = [
        // name => [uri, method, core permissions]
        'lookup' => ['lookup', 'lookup', []],
        'move' => ['move', 'move', ['transfer_stock']],
        'adjust' => ['adjust', 'adjust', ['manage_stock']],
        'po' => ['purchase-order', 'purchaseOrder', ['receive_purchase_orders']],
        'receive' => ['receive', 'receive', ['receive_purchase_orders']],
        'audits' => ['audits', 'audits', ['manage_stock_audits']],
        'count-find' => ['count-find', 'countFind', ['manage_stock_audits']],
        'count' => ['count', 'count', ['manage_stock_audits']],
        'order' => ['order', 'order', ['view_orders']],
        'order-done' => ['order-done', 'orderDone', ['view_orders']],
        'history' => ['history', 'history', []],
    ];

    Route::middleware(['web', 'auth', EnsurePluginActive::class.':scan-station', 'permission:scan-station.use', 'throttle:600,1'])->group(function () use ($actions) {
        foreach ($actions as $name => [$uri, $method, $permissions]) {
            Route::post('/p/scan-station/actions/'.$uri, [Controller::class, $method])
                ->name('plg.scan-station.'.$name)
                ->middleware(array_map(fn (string $permission) => 'permission:'.$permission, $permissions));
        }

        Route::get('/p/scan-station/actions/commands', [Controller::class, 'commands'])->name('plg.scan-station.commands');
    });

    register_page('plg.scan-station.index', 'Plugin::scan-station/Station', [
        'uri' => '/p/scan-station',
        'title' => 'Scan station',
        'permission' => 'scan-station.use',
        'middleware' => [EnsurePluginActive::class.':scan-station'],
        'props' => fn ($request, $user) => [
            'lookupUrl' => route('plg.scan-station.lookup'),
            'urls' => collect(array_keys($actions))
                ->mapWithKeys(fn (string $name) => [$name => route('plg.scan-station.'.$name)])
                ->put('commands', route('plg.scan-station.commands'))
                ->all(),
            'can' => [
                'move' => $user->hasPermission('transfer_stock'),
                'adjust' => $user->hasPermission('manage_stock'),
                'receive' => $user->hasPermission('receive_purchase_orders'),
                'blindReceive' => $user->hasPermission('manage_stock'),
                'count' => $user->hasPermission('manage_stock_audits'),
                'pick' => $user->hasPermission('view_orders'),
            ],
            'adjustmentTypes' => Controller::ADJUSTMENT_TYPES,
        ],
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
