import mongoose from 'mongoose';

const connectionCache: Record<string, mongoose.Connection> = {};

export const getTenantConnection = async (tenantId: string): Promise<mongoose.Connection> => {
  if (connectionCache[tenantId]) {
    return connectionCache[tenantId];
  }

  const baseUri = process.env.MONGODB_URI as string;
  let tenantUri = baseUri;

  if (baseUri.includes('?')) {
    const [uriWithoutParams, params] = baseUri.split('?');
    const uriParts = uriWithoutParams.split('/');
    const dbName = uriParts.pop();
    const newDbName = `${dbName}_${tenantId}`;
    tenantUri = `${uriParts.join('/')}/${newDbName}?${params}`;
  } else {
    const uriParts = baseUri.split('/');
    const dbName = uriParts.pop();
    const newDbName = `${dbName}_${tenantId}`;
    tenantUri = `${uriParts.join('/')}/${newDbName}`;
  }

  try {
    const conn = mongoose.createConnection(tenantUri);
    connectionCache[tenantId] = conn;
    
    conn.on('connected', () => {
      console.log(`Connected to isolated DB: ${tenantUri.split('/').pop()}`);
    });

    conn.on('error', (err) => {
      console.error(`Error connecting to tenant DB: ${err.message}`);
    });

    return conn;
  } catch (error) {
    console.error('Failed to create tenant connection', error);
    throw error;
  }
};