<?php

namespace Tests\Feature;

use App\Models\Spesa;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SpeseTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_filters_unpaid_expenses(): void
    {
        Spesa::factory()->create(['fornitore' => 'Da pagare srl']);
        Spesa::factory()->create(['fornitore' => 'Pagata srl', 'pagata_il' => today()->toDateString()]);

        $this->actingAs(User::factory()->create())
            ->get(route('spese', ['stato' => 'da_pagare']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Spese/Index')
                ->has('spese.data', 1)
                ->where('spese.data.0.fornitore', 'Da pagare srl'));
    }

    public function test_store_creates_and_validates_spesa(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('spese.store'), [
                'fornitore' => 'Hosting srl',
                'categoria' => 'servizi',
                'importo' => 99.9,
                'scadenza' => '2027-01-15',
            ])
            ->assertRedirect(route('spese'));

        $this->assertDatabaseHas('spese', ['fornitore' => 'Hosting srl', 'categoria' => 'servizi']);

        $this->actingAs($user)
            ->post(route('spese.store'), ['fornitore' => '', 'categoria' => 'boh', 'importo' => -1])
            ->assertSessionHasErrors(['fornitore', 'categoria', 'importo', 'scadenza']);
    }

    public function test_update_marks_spesa_as_paid(): void
    {
        $spesa = Spesa::factory()->create();

        $this->actingAs(User::factory()->create())
            ->put(route('spese.update', $spesa), [
                'fornitore' => $spesa->fornitore,
                'categoria' => $spesa->categoria,
                'importo' => 120,
                'scadenza' => '2027-01-15',
                'pagata_il' => '2027-01-10',
            ])
            ->assertRedirect(route('spese'));

        $this->assertSame('2027-01-10', $spesa->fresh()->pagata_il->toDateString());
    }

    public function test_destroy_deletes_spesa(): void
    {
        $spesa = Spesa::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('spese.destroy', $spesa))
            ->assertRedirect(route('spese'));

        $this->assertModelMissing($spesa);
    }
}
