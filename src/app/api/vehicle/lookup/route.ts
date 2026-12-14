import { NextRequest, NextResponse } from 'next/server';
import { lookupRdwVehicle, normalizeKenteken } from '@/lib/rdw';
import { createClient } from '@/lib/supabase/server';
import { resolveVehicle } from '@/lib/plan-parts';

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let supabase;
  try {
    supabase = createClient();
  } catch (err) {
    console.error('Supabase client creation failed:', err);
  }

  try {
    const body = await request.json();
    const plate = typeof body.licensePlate === 'string' ? body.licensePlate : '';
    const normalized = normalizeKenteken(plate);

    if (normalized.length < 4) {
      return NextResponse.json(
        { error: 'Voer een geldig kenteken in (minimaal 4 tekens).' },
        { status: 400 }
      );
    }

    // Rate limit check per IP
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const ipHash = await hashIp(ip);

    if (supabase) {
      const { data: recentQueries } = await supabase
        .from('vehicle_queries')
        .select('id, created_at')
        .eq('ip_hash', ipHash)
        .gte('created_at', new Date(Date.now() - 60_000).toISOString())
        .order('created_at', { ascending: false })
        .limit(10);

      if (recentQueries && recentQueries.length >= 10) {
        return NextResponse.json(
          { error: 'Te veel zoekopdrachten. Probeer het over een minuut opnieuw.' },
          { status: 429 }
        );
      }
    }

    // Check cache
    let vehicle = null;
    let cached = false;
    if (supabase) {
      const { data: cachedVehicle } = await supabase
        .from('vehicles')
        .select('*')
        .eq('license_plate', normalized)
        .single();

      if (cachedVehicle && isCacheFresh(cachedVehicle.last_synced_at)) {
        vehicle = cachedVehicle;
        cached = true;
      }
    }

    // Fetch from RDW if not cached
    if (!vehicle) {
      vehicle = await lookupRdwVehicle(normalized);
      if (vehicle && supabase) {
        await supabase.from('vehicles').upsert(
          {
            license_plate: vehicle.licensePlate,
            brand: vehicle.brand,
            model: vehicle.model,
            vehicle_type: vehicle.vehicleType,
            type: vehicle.type,
            variant: vehicle.variant,
            uitvoering: vehicle.uitvoering,
            year: vehicle.year,
            first_registration_date: vehicle.firstRegistrationDate || null,
            fuel_type: vehicle.fuelType,
            engine_capacity: vehicle.engineCapacity,
            engine_power_kw: vehicle.enginePowerKw,
            cylinders: vehicle.cylinders,
            mass_ready: vehicle.massReady,
            doors: vehicle.doors,
            source_data: vehicle,
            last_synced_at: new Date().toISOString(),
          },
          { onConflict: 'license_plate' }
        );
      }
    }

    // Resolve K-Type via plan.parts
    let ktype: string | null = null;
    let planPartsSource = false;
    try {
      const resolved = await resolveVehicle(
        vehicle?.brand || '',
        vehicle?.model || '',
        vehicle?.year,
        vehicle?.enginePowerKw,
        vehicle?.engineCapacity,
        vehicle?.fuelType
      );
      if (resolved.ktype) {
        ktype = resolved.ktype;
        planPartsSource = true;
        if (vehicle && supabase) {
          await supabase
            .from('vehicles')
            .update({ k_type: ktype, updated_at: new Date().toISOString() })
            .eq('license_plate', normalized);
        }
      }
    } catch (err) {
      console.error('plan.parts resolve error:', err);
    }

    const responseTime = Date.now() - startTime;

    // Log query
    if (supabase) {
      await supabase.from('vehicle_queries').insert({
        license_plate: normalized,
        ip_hash: ipHash,
        user_agent: request.headers.get('user-agent') || null,
        source: cached ? 'cache' : 'rdw',
        success: !!vehicle,
        response_time_ms: responseTime,
      });
    }

    if (!vehicle) {
      return NextResponse.json(
        { error: 'Geen voertuig gevonden voor dit kenteken.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      source: cached ? 'cache' : 'rdw',
      ktype,
      planPartsResolved: planPartsSource,
      vehicle: {
        licensePlate: vehicle.licensePlate,
        brand: vehicle.brand,
        model: vehicle.model,
        vehicleType: vehicle.vehicleType,
        type: vehicle.type,
        variant: vehicle.variant,
        uitvoering: vehicle.uitvoering,
        year: vehicle.year,
        firstRegistrationDate: vehicle.firstRegistrationDate,
        fuelType: vehicle.fuelType,
        engineCapacity: vehicle.engineCapacity,
        enginePowerKw: vehicle.enginePowerKw,
        cylinders: vehicle.cylinders,
        massReady: vehicle.massReady,
        doors: vehicle.doors,
      },
    });
  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.error('Vehicle lookup error:', error);

    if (supabase) {
      try {
        const body = await request.clone().json();
        await supabase.from('vehicle_queries').insert({
          license_plate: normalizeKenteken(body.licensePlate || ''),
          user_agent: request.headers.get('user-agent') || null,
          source: 'rdw',
          success: false,
          error_message: error instanceof Error ? error.message : 'Unknown error',
          response_time_ms: responseTime,
        });
      } catch {}
    }

    return NextResponse.json(
      { error: 'Kenteken lookup mislukt. Probeer het later opnieuw.' },
      { status: 500 }
    );
  }
}

function isCacheFresh(lastSync: string | null): boolean {
  if (!lastSync) return false;
  const syncDate = new Date(lastSync);
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
  return Date.now() - syncDate.getTime() < maxAge;
}

async function hashIp(ip: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(ip);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}
