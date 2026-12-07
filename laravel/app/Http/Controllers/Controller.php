<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;

abstract class Controller
{
    use AuthorizesRequests;

    /**
     * Ordinamento delle liste da query string (?sort=&dir=), limitato alle
     * colonne ammesse: niente nomi di colonna arbitrari nella query SQL.
     *
     * @param  array<string, string>  $sortable
     * @return array{0: string, 1: string}
     */
    protected function sorting(Request $request, array $sortable, string $default, string $defaultDir): array
    {
        $sort = (string) $request->query('sort', $default);
        $sort = array_key_exists($sort, $sortable) ? $sort : $default;
        $dir = $request->query('dir') === 'desc' ? 'desc' : ($request->query('dir') === 'asc' ? 'asc' : $defaultDir);

        return [$sort, $dir];
    }
}
