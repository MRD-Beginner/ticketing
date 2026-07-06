<?php

use App\Http\Controllers\IncidentController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [IncidentController::class, 'index'])
    ->name('dashboard');

Route::get('/dashboard', [IncidentController::class, 'index'])
    ->name('dashboard');

Route::get('/tickets', function () {
    return Inertia::render('Ticket_Management');
})->name('tickets');

Route::get('/assets', function () {
    return Inertia::render('Asset_Management');
})->name('assets');

Route::get('/network', function () {
    return Inertia::render('Network');
})->name('network.index');

Route::get('/reports', function () {
    return Inertia::render('Reports');
})->name('reports.index');

Route::get('/settings', function () {
    return Inertia::render('Settings');
})->name('settings.index');

Route::get('/knowledge', function () {
    return Inertia::render('Knowledge');
})->name('knowledge.index');

Route::get('/support', function () {
    return Inertia::render('Support');
})->name('support.index');

function getAssets(): array
{
    return [
        [
            'id' => 'AS-4492', 'name' => 'SRV-DC4-L3-09', 'type' => 'Compute Node',
            'status' => 'Online', 'statusColor' => '#2563eb', 'pulse' => true,
            'gradient' => 'linear-gradient(135deg, rgba(37,99,235,0.35), rgba(2,6,23,0.9))',
            'metrics' => [
                ['label' => 'Power', 'value' => '742W'],
                ['label' => 'Temp', 'value' => '42°C'],
                ['label' => 'U-Pos', 'value' => '09-12'],
            ],
            'actionIcon' => 'restart_alt', 'actionLabel' => 'Restart', 'dim' => false,
        ],
        [
            'id' => 'AS-4493', 'name' => 'NET-CORE-SW02', 'type' => 'Network Switch',
            'status' => 'Alert', 'statusColor' => '#f97316', 'pulse' => true, 'pulseColor' => 'orange',
            'gradient' => 'linear-gradient(135deg, rgba(249,115,22,0.35), rgba(2,6,23,0.9))',
            'metrics' => [
                ['label' => 'Load', 'value' => '88%'],
                ['label' => 'Latency', 'value' => '0.4ms'],
                ['label' => 'U-Pos', 'value' => '42'],
            ],
            'actionIcon' => 'restart_alt', 'actionLabel' => 'Restart', 'dim' => true,
        ],
        [
            'id' => 'AS-4501', 'name' => 'STOR-SAN-01', 'type' => 'Storage Array',
            'status' => 'Online', 'statusColor' => '#22c55e', 'pulse' => true,
            'gradient' => 'linear-gradient(135deg, rgba(34,197,94,0.35), rgba(2,6,23,0.9))',
            'metrics' => [
                ['label' => 'Capacity', 'value' => '4.2 PB'],
                ['label' => 'Health', 'value' => '99%'],
                ['label' => 'U-Pos', 'value' => '15-18'],
            ],
            'actionIcon' => 'restart_alt', 'actionLabel' => 'Restart', 'dim' => false,
        ],
        [
            'id' => 'AS-4612', 'name' => 'BKUP-NODE-04', 'type' => 'Backup Node',
            'status' => 'Standby', 'statusColor' => '#64748b', 'pulse' => false,
            'gradient' => 'linear-gradient(135deg, rgba(100,116,139,0.35), rgba(2,6,23,0.9))',
            'metrics' => [
                ['label' => 'Power', 'value' => '12W'],
                ['label' => 'Last Sync', 'value' => '2m ago'],
                ['label' => 'U-Pos', 'value' => '02'],
            ],
            'actionIcon' => 'power_settings_new', 'actionLabel' => 'Power On', 'dim' => true,
        ],
        [
            'id' => 'AS-4770', 'name' => 'EDGE-GW-S01', 'type' => 'Edge Gateway',
            'status' => 'Online', 'statusColor' => '#2563eb', 'pulse' => true,
            'gradient' => 'linear-gradient(135deg, rgba(6,182,212,0.35), rgba(2,6,23,0.9))',
            'metrics' => [
                ['label' => 'Throughput', 'value' => '10 Gbps'],
                ['label' => 'Clients', 'value' => '1,240'],
                ['label' => 'U-Pos', 'value' => '40'],
            ],
            'actionIcon' => 'restart_alt', 'actionLabel' => 'Restart', 'dim' => false,
        ],
        [
            'id' => 'AS-5100', 'name' => 'GPU-NODE-H100', 'type' => 'AI Training Cluster',
            'status' => 'Processing', 'statusColor' => '#818cf8', 'pulse' => true,
            'gradient' => 'linear-gradient(135deg, rgba(99,102,241,0.35), rgba(2,6,23,0.9))',
            'metrics' => [
                ['label' => 'Power', 'value' => '1.8 kW'],
                ['label' => 'GPU Temp', 'value' => '72°C'],
                ['label' => 'U-Pos', 'value' => '22-26'],
            ],
            'actionIcon' => 'terminal', 'actionLabel' => 'Console', 'dim' => false,
        ],
        [
            'id' => 'AS-5210', 'name' => 'SHAFT-SERVO-01', 'type' => '3D CAD Model',
            'status' => 'Online', 'statusColor' => '#22c55e', 'pulse' => true,
            'modelUrl' => '/models/shaft-for-servo.glb',
            'metrics' => [
                ['label' => 'Material', 'value' => 'Steel'],
                ['label' => 'Format', 'value' => 'GLB'],
                ['label' => 'U-Pos', 'value' => '—'],
            ],
            // extra detail shown only on the Asset_Model_Detail page
            'specs' => [
                ['label' => 'Material', 'value' => 'Steel'],
                ['label' => 'Format', 'value' => 'GLB'],
                ['label' => 'File Size', 'value' => '68 KB'],
                ['label' => 'Source', 'value' => 'Blender 4.0'],
                ['label' => 'Last Sync', 'value' => 'Just now'],
                ['label' => 'U-Pos', 'value' => '—'],
            ],
            'actionIcon' => 'view_in_ar', 'actionLabel' => 'AR View', 'dim' => false,
        ],
    ];
}

Route::get('/assets/model/{id}', function (string $id) {
    $asset = collect(getAssets())->firstWhere('id', $id);

    abort_if(! $asset, 404, "Asset {$id} not found.");
    abort_if(! isset($asset['modelUrl']), 404, "Asset {$id} has no 3D model to display.");

    // Detail page expects a flat `specs` array; fall back to `metrics` if not set.
    $asset['specs'] = $asset['specs'] ?? $asset['metrics'];

    return Inertia::render('Asset_Model_Detail', [
        'asset' => $asset,
    ]);
})->name('assets.model.show');

require __DIR__.'/auth.php';