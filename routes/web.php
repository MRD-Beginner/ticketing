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
    return Inertia::render('Assets');
})->name('assets.index');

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

require __DIR__.'/auth.php';