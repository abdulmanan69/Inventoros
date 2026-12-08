<?php

use App\Http\Middleware\EnsurePluginActive;
use Illuminate\Support\Facades\Route;
use Plugins\Accounts\AutoPost;
use Plugins\Accounts\Controller;

require_once __DIR__.'/src/Tables.php';
require_once __DIR__.'/src/Books.php';
require_once __DIR__.'/src/AutoPost.php';
require_once __DIR__.'/src/Reports.php';
require_once __DIR__.'/src/Registers.php';
require_once __DIR__.'/src/Controller.php';

return function (): void {
    register_permission('accounts.view', 'View accounts', 'Can open Accounts and read vouchers, ledgers and reports', 'Accounts');
    register_permission('accounts.post', 'Post vouchers', 'Can enter vouchers, expenses, salaries, assets and purchase returns', 'Accounts');
    register_permission('accounts.manage', 'Manage accounts', 'Can change the chart of accounts and settings, void vouchers and close periods', 'Accounts');

    $base = ['web', 'auth', EnsurePluginActive::class.':accounts', 'permission:accounts.view', 'throttle:600,1'];

    Route::middleware($base)->prefix('/p/accounts/data')->name('plg.accounts.data.')->group(function () {
        Route::get('/boot', [Controller::class, 'boot'])->name('boot');
        Route::get('/dashboard', [Controller::class, 'dashboard'])->name('dashboard');
        Route::get('/vouchers', [Controller::class, 'vouchers'])->name('vouchers');
        Route::get('/vouchers/{id}', [Controller::class, 'voucher'])->whereNumber('id')->name('voucher');
        Route::get('/parties', [Controller::class, 'parties'])->name('parties');
        Route::get('/report/{name}', [Controller::class, 'report'])->where('name', '[a-z-]+')->name('report');
        Route::get('/assets', [Controller::class, 'assets'])->name('assets');
        Route::get('/employees', [Controller::class, 'employees'])->name('employees');
        Route::get('/purchase-returns', [Controller::class, 'purchaseReturns'])->name('purchase-returns');
        Route::get('/products', [Controller::class, 'products'])->name('products');
    });

    Route::middleware($base)->prefix('/p/accounts/actions')->name('plg.accounts.')->group(function () {
        Route::middleware('permission:accounts.post')->group(function () {
            Route::post('/vouchers', [Controller::class, 'storeVoucher'])->name('vouchers.store');
            Route::post('/assets', [Controller::class, 'storeAsset'])->name('assets.store');
            Route::post('/assets/{id}/dispose', [Controller::class, 'disposeAsset'])->whereNumber('id')->name('assets.dispose');
            Route::post('/depreciation', [Controller::class, 'depreciate'])->name('depreciation');
            Route::post('/employees', [Controller::class, 'saveEmployee'])->name('employees.store');
            Route::post('/employees/{id}', [Controller::class, 'saveEmployee'])->whereNumber('id')->name('employees.update');
            Route::post('/salary', [Controller::class, 'paySalary'])->name('salary');
            Route::post('/purchase-returns', [Controller::class, 'storePurchaseReturn'])
                ->middleware('permission:manage_stock')->name('purchase-returns.store');
        });

        Route::middleware('permission:accounts.manage')->group(function () {
            Route::post('/vouchers/{id}/void', [Controller::class, 'voidVoucher'])->whereNumber('id')->name('vouchers.void');
            Route::post('/accounts', [Controller::class, 'saveAccount'])->name('accounts.store');
            Route::post('/accounts/{id}', [Controller::class, 'saveAccount'])->whereNumber('id')->name('accounts.update');
            Route::post('/accounts/{id}/delete', [Controller::class, 'deleteAccount'])->whereNumber('id')->name('accounts.delete');
            Route::post('/sync', [Controller::class, 'sync'])->name('sync');
            Route::post('/opening-stock', [Controller::class, 'openingStock'])->name('opening-stock');
            Route::post('/settings', [Controller::class, 'saveSettings'])->name('settings');
            Route::post('/purchase-returns/{id}/void', [Controller::class, 'voidPurchaseReturn'])
                ->whereNumber('id')->middleware('permission:manage_stock')->name('purchase-returns.void');
        });
    });

    register_page('plg.accounts.index', 'Plugin::accounts/Accounts', [
        'uri' => '/p/accounts',
        'title' => 'Accounts',
        'permission' => 'accounts.view',
        'middleware' => [EnsurePluginActive::class.':accounts'],
        'props' => fn ($request, $user) => [
            'dataUrl' => url('/p/accounts/data'),
            'actionUrl' => url('/p/accounts/actions'),
            'currency' => $user->organization?->currency ?: 'USD',
            'organization' => $user->organization?->name,
        ],
    ]);

    register_menu_item([
        'label' => 'Accounts',
        'label_key' => 'plugins.accounts.title',
        'route' => 'plg.accounts.index',
        'icon' => 'Calculator',
        'permission' => 'accounts.view',
        'position' => 20,
    ]);

    // Warehouse records post themselves. Each handler reads the record as it
    // is now and makes its voucher match, so a hook that fires twice is safe.
    $record = fn (string $kind) => function ($model) use ($kind): void {
        AutoPost::on($kind, $model->organization_id ?? null, $model->id ?? null);
    };

    foreach (['order_created', 'order_updated', 'order_status_changed', 'order_approved', 'order_rejected', 'order_deleted'] as $hook) {
        add_action($hook, $record('order'));
    }
    foreach (['payment_recorded', 'payment_voided'] as $hook) {
        add_action($hook, $record('payment'));
    }
    foreach (['purchase_order_receipt_recorded', 'purchase_order_received', 'purchase_order_updated', 'purchase_order_cancelled', 'purchase_order_deleted'] as $hook) {
        add_action($hook, $record('purchase_order'));
    }
    add_action('return_received', $record('return'));
    add_action('stock_adjusted', $record('adjustment'));
};
