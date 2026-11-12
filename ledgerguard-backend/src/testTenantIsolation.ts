
import dotenv from 'dotenv';
import { randomUUID } from 'crypto';

import {
  getTenantConnection,
  closeAllTenantConnections,
} from './config/dynamicDb';

import invoiceSchema from './models/Invoice';

dotenv.config();

const testIsolation = async (): Promise<void> => {
  // Generate short unique tenant IDs.
  const suffix = randomUUID().replace(/-/g, '').slice(0, 6);

  const tenantA = `a${suffix}`;
  const tenantB = `b${suffix}`;

  const keyA = `isolation_A_${suffix}`;
  const keyB = `isolation_B_${suffix}`;

  let dbA: Awaited<ReturnType<typeof getTenantConnection>> | undefined;
  let dbB: Awaited<ReturnType<typeof getTenantConnection>> | undefined;

  let testPassed = false;

  try {
    console.log('\n--- Tenant Data Isolation Test ---\n');

    // Connect to separate tenant databases.
    dbA = await getTenantConnection(tenantA);
    dbB = await getTenantConnection(tenantB);

    console.log('Company A database:', dbA.name);
    console.log('Company B database:', dbB.name);

    // Register tenant-specific invoice models.
    const InvoiceA =
      dbA.models.Invoice ||
      dbA.model('Invoice', invoiceSchema);

    const InvoiceB =
      dbB.models.Invoice ||
      dbB.model('Invoice', invoiceSchema);

    // Create test invoices.
    await InvoiceA.create({
      clientName: 'Test Company A',
      amount: 100,
      status: 'pending',
      idempotencyKey: keyA,
    });

    await InvoiceB.create({
      clientName: 'Test Company B',
      amount: 200,
      status: 'pending',
      idempotencyKey: keyB,
    });

    // Verify own tenant data.
    const ownA = await InvoiceA.findOne({
      idempotencyKey: keyA,
    });

    const ownB = await InvoiceB.findOne({
      idempotencyKey: keyB,
    });

    // Verify cross-tenant isolation.
    const crossA = await InvoiceA.findOne({
      idempotencyKey: keyB,
    });

    const crossB = await InvoiceB.findOne({
      idempotencyKey: keyA,
    });

    console.log('\n--- Test Results ---\n');

    console.log('Company A accesses own invoice:', !!ownA);
    console.log('Company B accesses own invoice:', !!ownB);
    console.log('Company A accesses B invoice:', !!crossA);
    console.log('Company B accesses A invoice:', !!crossB);

    testPassed =
      !!ownA &&
      !!ownB &&
      !crossA &&
      !crossB &&
      dbA.name !== dbB.name;

    if (!testPassed) {
      throw new Error('Tenant data isolation verification failed.');
    }

    console.log('\nPASS: Tenant data isolation verified.');

  } catch (error) {
    console.error('\nFAIL: Tenant isolation test failed.');

    console.error(
      error instanceof Error ? error.message : 'Unknown error'
    );

    process.exitCode = 1;

  } finally {
    console.log('\n--- Test Cleanup ---');

    try {
      // Delete only the temporary test records.
      if (dbA) {
        await dbA.models.Invoice?.deleteMany({
          idempotencyKey: { $in: [keyA, keyB] },
        });
      }

      if (dbB) {
        await dbB.models.Invoice?.deleteMany({
          idempotencyKey: { $in: [keyA, keyB] },
        });
      }

      console.log('Test records cleaned up.');

    } catch (cleanupError) {
      console.error('Cleanup failed:', cleanupError);
      process.exitCode = 1;
    }

    try {
      await closeAllTenantConnections();
      console.log('Tenant database connections closed.');

    } catch (closeError) {
      console.error('Connection cleanup failed:', closeError);
      process.exitCode = 1;
    }
  }

  if (testPassed && process.exitCode !== 1) {
    console.log('\nFINAL RESULT: ALL ISOLATION TESTS PASSED.');
  }
};

void testIsolation();
