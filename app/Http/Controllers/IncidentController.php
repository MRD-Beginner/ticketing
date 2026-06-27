<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class IncidentController extends Controller
{
    public function index()
    {
        // Fetch lebih banyak data agar setelah di-sort masih ada 5 item
        $response = Http::get('https://dummyjson.com/todos?limit=30');

        // Jika request gagal, fallback ke array kosong
        if ($response->failed()) {
            $incidents = [];
        } else {
            $todos = $response->json()['todos'] ?? [];

            $severities = [
                [
                    'label'  => 'Critical',
                    'color'  => '#ef4444',
                    'bg'     => 'rgba(68,16,16,0.4)',
                    'border' => 'rgba(239,68,68,0.2)',
                    'order'  => 1,
                ],
                [
                    'label'  => 'High',
                    'color'  => '#f97316',
                    'bg'     => 'rgba(188,72,0,0.3)',
                    'border' => 'rgba(249,115,22,0.2)',
                    'order'  => 2,
                ],
                [
                    'label'  => 'Medium',
                    'color'  => '#eab308',
                    'bg'     => 'rgba(113,63,18,0.3)',
                    'border' => 'rgba(234,179,8,0.2)',
                    'order'  => 3,
                ],
            ];

            $incidents = collect($todos)
                ->map(function ($todo, $index) use ($severities) {
                    $severity = $severities[$index % count($severities)];

                    return [
                        'id'             => '#INC-' . str_pad($todo['id'], 4, '0', STR_PAD_LEFT),
                        'severity'       => $severity['label'],
                        'severityOrder'  => $severity['order'],  // untuk sorting
                        'severityColor'  => $severity['color'],
                        'severityBg'     => $severity['bg'],
                        'severityBorder' => $severity['border'],
                        'title'          => $todo['todo'],
                        'desc'           => 'Assigned to user #' . $todo['userId'],
                        'time'           => $todo['completed'] ? 'Resolved' : 'Pending',
                    ];
                })
                // Urutkan: Critical → High → Medium
                ->sortBy('severityOrder')
                // Ambil hanya 5 teratas
                ->take(5)
                ->values()
                ->all();
        }

        return Inertia::render('Dashboard', [
            'incidents' => $incidents,
        ]);
    }
}
