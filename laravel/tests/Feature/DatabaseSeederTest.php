<?php

namespace Tests\Feature;

use App\Models\Cliente;
use App\Models\Contenitore;
use App\Models\Fattura;
use App\Models\Preventivo;
use App\Models\RegistrazioneOre;
use App\Models\Scadenza;
use App\Models\ScadenzaRiga;
use App\Models\Servizio;
use App\Models\Spesa;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_creates_test_user_and_sample_data(): void
    {
        $this->seed();

        $user = User::where('email', 'admin@example.com')->first();

        $this->assertNotNull($user);
        $this->assertTrue(Hash::check('12345', $user->password));
        $this->assertSame(3, Cliente::count());
        $this->assertSame(6, Contenitore::count());
        $this->assertSame(18, RegistrazioneOre::count());
        $this->assertSame(3, Preventivo::count());
        $this->assertSame(6, Fattura::count());
        $this->assertSame(2, Servizio::count());
        $this->assertSame(3, Scadenza::count());
        $this->assertSame(6, ScadenzaRiga::count());
        $this->assertSame(4, Spesa::count());
    }

    public function test_seeder_does_nothing_in_production(): void
    {
        $this->app['env'] = 'production';

        $this->seed();

        $this->assertSame(0, User::count());
        $this->assertSame(0, Cliente::count());
    }
}
