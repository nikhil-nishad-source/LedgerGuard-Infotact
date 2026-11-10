
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import {
  getTenantConnection,
  closeAllTenantConnections,
} from './config/dynamicDb';

dotenv.config();

const testConnections = async (): Promise<void> => {
  try {
    console.log('\n--- Tenant Connection Test Started ---\n');

    const companyA = await getTenantConnection('companyA');
    const companyB = await getTenantConnection('companyB');

    const companyAAgain =
      await getTenantConnection('companyA');

    console.log('Company A database:', companyA.name);
    console.log('Company B database:', companyB.name);

    console.log(
      'Same tenant connection reused:',
      companyA === companyAAgain
    );

    console.log(
      'Different tenant connections:',
      companyA !== companyB
    );

    console.log('Company A ready state:', companyA.readyState);
    console.log('Company B ready state:', companyB.readyState);

    console.log('\n--- Tenant Connection Test Completed ---');
  } catch (error) {
    console.error('Tenant connection test failed:', error);
  } finally {
    await closeAllTenantConnections();
    await mongoose.disconnect();
  }
};

void testConnections();
