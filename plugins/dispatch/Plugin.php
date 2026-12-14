<?php

use App\Http\Middleware\EnsurePluginActive;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use Plugins\Dispatch\Controller;
use Plugins\Dispatch\RefusedGoods;
use Plugins\Dispatch\Roles;
use Plugins\Dispatch\Tables;

require_once __DIR__.'/src/Tables.php';
require_once __DIR__.'/src/Roles.php';
require_once __DIR__.'/src/Notify.php';
require_once __DIR__.'/src/RefusedGoods.php';
require_once __DIR__.'/src/Controller.php';

return function (): void {
    // After an update in place the new files are live without the plugin
    // being activated again, so bring the tables and the default roles up
    // to date here, once per version.
    try {
        if (Cache::get('dispatch.setup') !== Tables::VERSION) {
            Tables::create();
            Roles::ensureAll();
            Cache::forever('dispatch.setup', Tables::VERSION);
        }
    } catch (\Throwable $e) {
        report($e);
    }

    // A new organization gets the dispatch roles straight away.
    add_action('organization_created', function ($organization): void {
        try {
            Roles::ensureFor((int) $organization->id);
        } catch (\Throwable $e) {
            report($e);
        }
    });

    // Goods not taken at the door come off what the customer owes as soon
    // as the return is received, at settling or under Returns.
    add_action('return_received', function ($return, $user = null): void {
        try {
            RefusedGoods::credit($return, $user);
        } catch (\Throwable $e) {
            report($e);
        }
    });

    register_permission('dispatch.view', 'Open dispatch', 'Can open Dispatch. Without "Manage dispatch" only the runs assigned to the user as a rider are shown', 'Dispatch');
    register_permission('dispatch.deliver', 'Deliver own runs', 'Can mark the stops on their own runs delivered, failed or returned and record the cash collected', 'Dispatch');
    register_permission('dispatch.manage', 'Manage dispatch', 'Can add riders and vehicles, build and send out runs, mark any stop and settle the cash', 'Dispatch');

    $base = ['web', 'auth', EnsurePluginActive::class.':dispatch', 'permission:dispatch.view', 'throttle:600,1'];

    Route::middleware($base)->prefix('/p/dispatch/data')->name('plg.dispatch.data.')->group(function () {
        Route::get('/boot', [Controller::class, 'boot'])->name('boot');
        Route::get('/runs', [Controller::class, 'runs'])->name('runs');
        Route::get('/runs/{id}', [Controller::class, 'run'])->whereNumber('id')->name('run');
        Route::get('/stops/{id}/signature', [Controller::class, 'signature'])->whereNumber('id')->name('stops.signature');
        Route::get('/riders/{id}/entries', [Controller::class, 'riderEntries'])->whereNumber('id')->middleware('permission:dispatch.manage')->name('riders.entries');
        Route::get('/orders', [Controller::class, 'available'])->middleware('permission:dispatch.manage')->name('orders');
    });

    Route::middleware($base)->prefix('/p/dispatch/actions')->name('plg.dispatch.')->group(function () {
        // A rider marks their own stops; the controller checks the run is theirs.
        Route::post('/stops/{id}/result', [Controller::class, 'result'])->whereNumber('id')->name('stops.result');
        // What to know about delivering to a customer, kept for next time.
        Route::post('/customers/{id}/note', [Controller::class, 'customerNote'])->whereNumber('id')->name('customers.note');
        // The rider puts the stops in the order they will drive them.
        Route::post('/stops/{id}/move', [Controller::class, 'moveStop'])->whereNumber('id')->name('stops.move');

        Route::middleware('permission:dispatch.manage')->group(function () {
            Route::post('/riders', [Controller::class, 'saveRider'])->name('riders.store');
            Route::post('/riders/{id}', [Controller::class, 'saveRider'])->whereNumber('id')->name('riders.update');
            Route::post('/vehicles', [Controller::class, 'saveVehicle'])->name('vehicles.store');
            Route::post('/vehicles/{id}', [Controller::class, 'saveVehicle'])->whereNumber('id')->name('vehicles.update');
            Route::post('/runs', [Controller::class, 'storeRun'])->name('runs.store');
            Route::post('/runs/{id}/orders', [Controller::class, 'addOrders'])->whereNumber('id')->name('runs.orders');
            Route::post('/runs/{id}/dispatch', [Controller::class, 'dispatch'])->whereNumber('id')->name('runs.dispatch');
            Route::post('/runs/{id}/cancel', [Controller::class, 'cancelRun'])->whereNumber('id')->name('runs.cancel');
            Route::post('/runs/{id}/recall', [Controller::class, 'recall'])->whereNumber('id')->name('runs.recall');
            Route::post('/runs/{id}/handover', [Controller::class, 'handover'])->whereNumber('id')->name('runs.handover');
            Route::post('/runs/{id}/settle', [Controller::class, 'settle'])->whereNumber('id')->name('runs.settle');
            Route::post('/stops/{id}/remove', [Controller::class, 'removeStop'])->whereNumber('id')->name('stops.remove');
            Route::post('/riders/{id}/payment', [Controller::class, 'riderPayment'])->whereNumber('id')->name('riders.payment');
            Route::post('/stops/{id}/correct', [Controller::class, 'correctStop'])->whereNumber('id')->name('stops.correct');
            Route::post('/stops/{id}/reopen', [Controller::class, 'reopenStop'])->whereNumber('id')->name('stops.reopen');
        });
    });

    register_page('plg.dispatch.index', 'Plugin::dispatch/Dispatch', [
        'uri' => '/p/dispatch',
        'title' => 'Dispatch',
        'permission' => 'dispatch.view',
        'middleware' => [EnsurePluginActive::class.':dispatch'],
        'props' => fn ($request, $user) => [
            'dataUrl' => url('/p/dispatch/data'),
            'actionUrl' => url('/p/dispatch/actions'),
            'currency' => $user->organization?->currency ?: 'USD',
            'organization' => $user->organization?->name,
        ],
    ]);

    register_menu_item([
        'label' => 'Dispatch',
        'label_key' => 'plugins.dispatch.title',
        'route' => 'plg.dispatch.index',
        'icon' => 'Truck',
        'permission' => 'dispatch.view',
        'position' => 15,
    ]);
};
