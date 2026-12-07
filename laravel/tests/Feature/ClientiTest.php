<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ClientiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get(route('clienti'))->assertRedirect(route('login'));
    }

    public function test_index_lists_and_searches_clienti(): void
    {
        Cliente::factory()->create(['nome' => 'Model Planet', 'codice' => 'MODELPLANET']);
        Cliente::factory()->create(['nome' => 'Verlata', 'codice' => 'VERLATA']);

        $this->actingAs(User::factory()->create())
            ->get(route('clienti', ['search' => 'planet']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Clienti/Index')
                ->has('clienti.data', 1)
                ->where('clienti.data.0.codice', 'MODELPLANET'));
    }

    public function test_index_ignores_unknown_sort_columns(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('clienti', ['sort' => 'password', 'dir' => 'desc']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('filters.sort', 'nome'));
    }

    public function test_store_creates_cliente_with_uppercase_code(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('clienti.store'), ['nome' => 'Gustarti', 'codice' => 'gustarti'])
            ->assertRedirect(route('clienti'));

        $this->assertDatabaseHas('clienti', ['nome' => 'Gustarti', 'codice' => 'GUSTARTI']);
    }

    public function test_store_rejects_duplicate_code(): void
    {
        Cliente::factory()->create(['codice' => 'VERLATA']);

        $this->actingAs(User::factory()->create())
            ->post(route('clienti.store'), ['nome' => 'Altro', 'codice' => 'verlata'])
            ->assertSessionHasErrors('codice');
    }

    public function test_update_keeps_own_code(): void
    {
        $cliente = Cliente::factory()->create(['codice' => 'VERLATA']);

        $this->actingAs(User::factory()->create())
            ->put(route('clienti.update', $cliente), ['nome' => 'Verlata srl', 'codice' => 'VERLATA'])
            ->assertSessionHasNoErrors();

        $this->assertSame('Verlata srl', $cliente->fresh()->nome);
    }

    public function test_cliente_with_contenitori_cannot_be_deleted(): void
    {
        $contenitore = Contenitore::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('clienti.destroy', $contenitore->cliente_id))
            ->assertSessionHasErrors('delete');

        $this->assertDatabaseHas('clienti', ['id' => $contenitore->cliente_id]);
    }

    public function test_empty_cliente_can_be_deleted(): void
    {
        $cliente = Cliente::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('clienti.destroy', $cliente))
            ->assertRedirect(route('clienti'));

        $this->assertDatabaseMissing('clienti', ['id' => $cliente->id]);
    }
}
